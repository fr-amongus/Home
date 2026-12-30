import { and, asc, desc, eq, lte, or } from "drizzle-orm";
import { db } from "@db";
import {
  appPublications, installedApps, type AppPublicationSnapshot, type InstalledApp,
} from "@shared/schema";

type PendingStatus = "draft" | "scheduled";

function snapshotOf(app: InstalledApp): AppPublicationSnapshot {
  return {
    slug: app.slug, name: app.name, description: app.description,
    iconUrl: app.iconUrl, launchUrl: app.launchUrl, entryPath: app.entryPath,
    fileManifest: app.fileManifest, configurationNotes: app.configurationNotes,
  };
}

export async function createAppPublication(
  snapshot: AppPublicationSnapshot, status: PendingStatus = "draft", scheduledAt: Date | null = null,
) {
  const [current] = await db.select().from(installedApps).where(eq(installedApps.slug, snapshot.slug)).limit(1);
  const [last] = await db.select({ version: appPublications.version }).from(appPublications)
    .where(and(eq(appPublications.slug, snapshot.slug), eq(appPublications.status, "published")))
    .orderBy(desc(appPublications.version)).limit(1);
  const [publication] = await db.insert(appPublications).values({
    slug: snapshot.slug, version: Math.max(current?.version || 0, last?.version || 0) + 1,
    status, snapshot, scheduledAt,
  }).returning();
  return publication;
}

export async function getAppPublication(id: number) {
  const [publication] = await db.select().from(appPublications).where(eq(appPublications.id, id)).limit(1);
  return publication;
}

export async function updateAppPublicationDraft(id: number, snapshot: AppPublicationSnapshot) {
  const [updated] = await db.update(appPublications).set({ snapshot })
    .where(and(eq(appPublications.id, id), eq(appPublications.slug, snapshot.slug),
      eq(appPublications.status, "draft"))).returning();
  if (!updated) throw new Error("Ce brouillon n’est plus modifiable.");
  return updated;
}

export async function listAppPublications(slug?: string, offset = 0) {
  const query = db.select().from(appPublications);
  return slug
    ? query.where(eq(appPublications.slug, slug)).orderBy(desc(appPublications.id)).limit(100).offset(offset)
    : query.orderBy(desc(appPublications.id)).limit(100).offset(offset);
}

export async function cancelAppSchedule(id: number) {
  const [updated] = await db.update(appPublications).set({ status: "draft", scheduledAt: null })
    .where(and(eq(appPublications.id, id), eq(appPublications.status, "scheduled"))).returning();
  return updated;
}

export async function scheduleAppPublication(id: number, scheduledAt: Date) {
  const [updated] = await db.update(appPublications).set({ status: "scheduled", scheduledAt })
    .where(and(eq(appPublications.id, id),
      or(eq(appPublications.status, "draft"), eq(appPublications.status, "scheduled")))).returning();
  return updated;
}

// Lock the revision and the active application in the same transaction so
// scheduled and manual publication cannot apply the same revision twice.
export async function publishAppPublication(id: number, dueOnly = false) {
  return db.transaction(async (tx) => {
    const [publication] = await tx.select().from(appPublications)
      .where(eq(appPublications.id, id)).for("update");
    if (!publication || !["draft", "scheduled"].includes(publication.status)) {
      throw new Error("Cette version ne peut plus être publiée.");
    }
    if (dueOnly && (publication.status !== "scheduled" || !publication.scheduledAt
      || publication.scheduledAt.getTime() > Date.now())) {
      throw new Error("Cette publication n’est pas encore prévue.");
    }
    const [current] = await tx.select().from(installedApps)
      .where(eq(installedApps.slug, publication.slug)).for("update");
    if (current) {
      const [baseline] = await tx.select({ id: appPublications.id }).from(appPublications)
        .where(and(eq(appPublications.slug, current.slug), eq(appPublications.version, current.version),
          eq(appPublications.status, "published"))).limit(1);
      if (!baseline) {
        await tx.insert(appPublications).values({
          slug: current.slug, version: current.version, status: "published",
          snapshot: snapshotOf(current), publishedAt: current.updatedAt,
        });
      }
    }
    const [last] = await tx.select({ version: appPublications.version }).from(appPublications)
      .where(and(eq(appPublications.slug, publication.slug), eq(appPublications.status, "published")))
      .orderBy(desc(appPublications.version)).limit(1);
    const version = Math.max(current?.version || 0, last?.version || 0) + 1;
    const values = { ...publication.snapshot, version, updatedAt: new Date() };
    const [active] = current
      ? await tx.update(installedApps).set(values).where(eq(installedApps.id, current.id)).returning()
      : await tx.insert(installedApps).values(values).onConflictDoNothing().returning();
    if (!active) throw new Error("Une autre publication utilise déjà cette adresse. Réessaie.");
    await tx.update(appPublications).set({ status: "published", version, publishedAt: new Date() })
      .where(eq(appPublications.id, id));
    return active;
  });
}

export async function removeActiveApp(slug: string) {
  return db.transaction(async (tx) => {
    const [current] = await tx.select().from(installedApps).where(eq(installedApps.slug, slug)).for("update");
    if (!current) throw new Error("Application introuvable.");
    const [scheduled] = await tx.select({ id: appPublications.id }).from(appPublications)
      .where(and(eq(appPublications.slug, slug), eq(appPublications.status, "scheduled"))).limit(1);
    if (scheduled) throw new Error("Annule les publications programmées avant de supprimer l’application.");
    const [baseline] = await tx.select({ id: appPublications.id }).from(appPublications)
      .where(and(eq(appPublications.slug, slug), eq(appPublications.version, current.version),
        eq(appPublications.status, "published"))).limit(1);
    if (!baseline) {
      await tx.insert(appPublications).values({
        slug, version: current.version, status: "published",
        snapshot: snapshotOf(current), publishedAt: current.updatedAt,
      });
    }
    await tx.delete(installedApps).where(eq(installedApps.id, current.id));
  });
}

export async function restoreAppPublication(id: number) {
  const previous = await getAppPublication(id);
  if (!previous || previous.status !== "published") throw new Error("Version publiée introuvable.");
  const draft = await createAppPublication(previous.snapshot);
  return publishAppPublication(draft.id);
}

export function startAppPublicationScheduler() {
  let running = false;
  const run = async () => {
    if (running) return;
    running = true;
    try {
      const due = await db.select({ id: appPublications.id }).from(appPublications)
        .where(and(eq(appPublications.status, "scheduled"), lte(appPublications.scheduledAt, new Date())))
        .orderBy(asc(appPublications.scheduledAt), asc(appPublications.id)).limit(50);
      for (const item of due) {
        try { await publishAppPublication(item.id, true); }
        catch (error) { console.warn("Publication programmée différée", item.id, error); }
      }
    } catch (error) {
      console.warn("Publications programmées indisponibles", error);
    } finally {
      running = false;
    }
  };
  void run();
  const timer = setInterval(() => void run(), 30_000);
  timer.unref();
}
