import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { z } from "zod";
import { insertPostSchema, insertCommentSchema } from "@shared/schema";
import { ModBot } from "./modbot";
import OpenAI from "openai";
import { XMLParser } from "fast-xml-parser";
import multer from "multer";
import { Client as ObjectStorageClient } from "@replit/object-storage";
import { randomUUID } from "crypto";
import { WebSocketServer, WebSocket } from "ws";
import type { InstalledAppFile } from "@shared/schema";
import { getConnectedDiscordIdentity } from "./discord";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
const appUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 501 },
});
const objectStorage = new ObjectStorageClient();

function requireAdmin(req: any, res: any): boolean {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  if (req.user?.role !== "admin") {
    res.status(403).json({ error: "Réservé aux administrateurs" });
    return false;
  }
  return true;
}

function toAppSlug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

function safeAppPath(value: string): string | null {
  const normalized = value.replace(/\\/g, "/").replace(/^\/+/, "");
  const parts = normalized.split("/").filter(Boolean);
  if (!parts.length || parts.some((part) => part === "." || part === ".." || part.includes("\0"))) {
    return null;
  }
  return parts.join("/");
}

function contentTypeForPath(filePath: string): string {
  const extension = filePath.split(".").pop()?.toLowerCase();
  const types: Record<string, string> = {
    html: "text/html; charset=utf-8",
    css: "text/css; charset=utf-8",
    js: "text/javascript; charset=utf-8",
    mjs: "text/javascript; charset=utf-8",
    json: "application/json; charset=utf-8",
    svg: "image/svg+xml",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    webp: "image/webp",
    ico: "image/x-icon",
    woff: "font/woff",
    woff2: "font/woff2",
    ttf: "font/ttf",
    wasm: "application/wasm",
    txt: "text/plain; charset=utf-8",
  };
  return types[extension || ""] || "application/octet-stream";
}

const HOME_VERSION = process.env.HOME_VERSION || "1.1.0.0";
const APP_ENTRY_CANDIDATES = [
  "index.html",
  "dist/index.html",
  "build/index.html",
  "client/dist/index.html",
  "client/build/index.html",
];

function installedAppUpdateManifest() {
  return {
    product: "Home Windows",
    version: process.env.HOME_WINDOWS_VERSION || HOME_VERSION,
    downloadUrl: process.env.HOME_WINDOWS_DOWNLOAD_URL || null,
    sha256: process.env.HOME_WINDOWS_SHA256 || null,
    releaseNotes: process.env.HOME_WINDOWS_RELEASE_NOTES || "Mise à jour de Home Windows.",
    releaseDate: process.env.HOME_WINDOWS_RELEASE_DATE || new Date().toISOString(),
    mandatory: process.env.HOME_WINDOWS_MANDATORY === "true",
  };
}

function normalizeUploadedAppFiles(files: Express.Multer.File[]) {
  const safeFiles = files.map((file) => ({
    file,
    path: safeAppPath(file.originalname),
  }));
  if (safeFiles.some((item) => !item.path)) return safeFiles;

  const paths = safeFiles.map((item) => item.path as string);
  if (APP_ENTRY_CANDIDATES.some((candidate) => paths.includes(candidate))) return safeFiles;

  // Browsers add the selected folder name to webkitRelativePath. Remove only
  // one shared top-level folder so a compiled export can be opened reliably.
  const firstSegments = paths.map((path) => path.split("/")[0]);
  if (firstSegments.length > 0 && firstSegments.every((segment) => segment === firstSegments[0])) {
    return safeFiles.map((item) => ({
      ...item,
      path: (item.path as string).split("/").slice(1).join("/") || null,
    }));
  }
  return safeFiles;
}

function publicInstalledApp(app: any) {
  return {
    id: app.id,
    slug: app.slug,
    name: app.name,
    description: app.description,
    iconUrl: app.iconUrl,
    version: app.version,
    updatedAt: app.updatedAt,
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  setupAuth(app);

  // Create ModBot instance
  const modbot = new ModBot(storage);

  // API routes
  const apiPrefix = "/api";

  // Public product version used by the web update screen and the Windows
  // client. Keep this response cache-free so a newly published release is
  // visible immediately.
  app.get(`${apiPrefix}/version`, (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.json({
      product: "Home",
      version: HOME_VERSION,
      platform: "web",
      releaseNotes: "Home 1.1.0.0 : applications intégrées, communautés séparées et vérification des mises à jour.",
      updateManifestUrl: "/desktop/update.json",
    });
  });

  app.get("/desktop/update.json", (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.json(installedAppUpdateManifest());
  });

  app.get(`${apiPrefix}/discord/identity`, async (req: any, res) => {
    if (!requireAdmin(req, res)) return;

    try {
      res.json(await getConnectedDiscordIdentity());
    } catch (error) {
      console.error("Discord identity lookup error:", error);
      res.status(502).json({ error: "Impossible de vérifier l'identité Discord connectée." });
    }
  });

  // User routes
  app.get(`${apiPrefix}/users/:id`, async (req, res) => {
    const userId = parseInt(req.params.id);
    if (isNaN(userId)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }
    
    try {
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      // Remove sensitive data
      const { password, ...userData } = user;
      res.json(userData);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  // Activity feed
  app.get(`${apiPrefix}/activities`, async (req, res) => {
    try {
      const activities = await storage.getActivities();
      res.json(activities);
    } catch (error) {
      console.error("Error fetching activities:", error);
      res.status(500).json({ error: "Failed to fetch activities" });
    }
  });

  // File upload endpoint (App Storage)
  app.post(`${apiPrefix}/upload`, upload.single("file"), async (req: any, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ error: "Unauthorized" });
    if (!req.file) return res.status(400).json({ error: "No file provided" });

    const allowed = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!allowed.includes(req.file.mimetype)) {
      return res.status(400).json({ error: "Type de fichier non supporté. JPEG, PNG, GIF ou WebP uniquement." });
    }

    const ext = req.file.originalname.split(".").pop() || "jpg";
    const key = `posts/${randomUUID()}.${ext}`;

    const result = await objectStorage.uploadFromBytes(key, req.file.buffer, {
      contentType: req.file.mimetype,
    });

    if (!result.ok) {
      console.error("Object storage upload error:", result.error);
      return res.status(500).json({ error: "Échec de l'upload" });
    }

    res.json({ url: `/api/images/${encodeURIComponent(key)}` });
  });

  // Image serving from App Storage
  app.get(`${apiPrefix}/images/*`, async (req: any, res) => {
    const key = decodeURIComponent(req.params[0]);
    const result = await objectStorage.downloadAsBytes(key);
    if (!result.ok || !result.value) {
      return res.status(404).json({ error: "Image non trouvée" });
    }
    const ext = (key.split(".").pop() || "jpg").toLowerCase();
    const mimeMap: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", gif: "image/gif", webp: "image/webp" };
    // downloadAsBytes returns [Buffer] — extract and send raw bytes via res.end()
    // to avoid Express mangling binary content via res.send()
    const raw = Array.isArray(result.value) ? result.value[0] : result.value;
    const buf = Buffer.isBuffer(raw) ? raw : Buffer.from(raw);
    res.setHeader("Content-Type", mimeMap[ext] || "image/jpeg");
    res.setHeader("Cache-Control", "public, max-age=31536000");
    res.setHeader("Content-Length", buf.length);
    res.end(buf);
  });

  // Public catalog for applications installed by administrators.
  app.get(`${apiPrefix}/apps`, async (_req, res) => {
    try {
      const apps = await storage.getInstalledApps();
      res.json(apps.map(publicInstalledApp));
    } catch (error) {
      console.error("Installed apps catalog error:", error);
      res.status(500).json({ error: "Impossible de charger les applications" });
    }
  });

  // Admin-only application management API. Uploaded files are static browser assets;
  // arbitrary imported servers are intentionally never executed by this process.
  app.get(`${apiPrefix}/admin/apps`, async (req: any, res) => {
    if (!requireAdmin(req, res)) return;
    try {
      const apps = await storage.getInstalledApps();
      res.json(apps.map((installedApp) => ({
        ...publicInstalledApp(installedApp),
        entryPath: installedApp.entryPath,
        fileCount: installedApp.fileManifest.length,
      })));
    } catch (error) {
      console.error("Admin installed apps error:", error);
      res.status(500).json({ error: "Impossible de charger les applications" });
    }
  });

  app.post(`${apiPrefix}/admin/apps`, appUpload.fields([
    { name: "files", maxCount: 500 },
    { name: "icon", maxCount: 1 },
  ]), async (req: any, res) => {
    if (!requireAdmin(req, res)) return;

    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const description = typeof req.body.description === "string" ? req.body.description.trim() : "";
    const requestedSlug = typeof req.body.slug === "string" ? req.body.slug.trim() : "";
    if (!name || name.length > 120) {
      return res.status(400).json({ error: "Le nom de l'application est requis (120 caractères maximum)." });
    }

    const slug = toAppSlug(requestedSlug || name);
    if (!slug) return res.status(400).json({ error: "Le nom ne permet pas de créer une adresse valide." });

    const filesByField = req.files as Record<string, Express.Multer.File[]> | undefined;
    const files = filesByField?.files || [];
    const icon = filesByField?.icon?.[0];
    if (icon && !["image/jpeg", "image/png", "image/gif", "image/webp"].includes(icon.mimetype)) {
      return res.status(400).json({ error: "L'icône doit être au format JPEG, PNG, GIF ou WebP." });
    }
    const totalBytes = files.reduce((total, file) => total + file.size, 0);
    if (totalBytes > 50 * 1024 * 1024) {
      return res.status(413).json({ error: "Le dossier dépasse la limite totale de 50 Mo." });
    }

    const current = await storage.getInstalledAppBySlug(slug);
    if (!current && files.length === 0) {
      return res.status(400).json({ error: "Sélectionnez le dossier de l'application à importer." });
    }

    const safeFiles = normalizeUploadedAppFiles(files);
    if (safeFiles.some((item) => !item.path)) {
      return res.status(400).json({ error: "Le dossier contient un chemin de fichier invalide." });
    }
    const paths = safeFiles.map((item) => item.path as string);
    if (new Set(paths).size !== paths.length) {
      return res.status(400).json({ error: "Le dossier contient des fichiers en double." });
    }

    let entryPath = current?.entryPath || "";
    if (files.length > 0) {
      const availablePaths = new Set(paths);
      entryPath = APP_ENTRY_CANDIDATES.find((candidate) => availablePaths.has(candidate)) || "";
      if (!entryPath) {
        return res.status(400).json({
          error: "Le dossier doit contenir un index.html à la racine ou dans dist/build (y compris client/dist ou client/build).",
        });
      }
    }

    try {
      const nextVersion = (current?.version || 0) + (files.length > 0 ? 1 : 0);
      let fileManifest: InstalledAppFile[] | undefined;
      if (files.length > 0) {
        fileManifest = [];
        for (const item of safeFiles) {
          const path = item.path as string;
          const key = `apps/${slug}/v${nextVersion}/${path}`;
          const result = await objectStorage.uploadFromBytes(key, item.file.buffer, {
          });
          if (!result.ok) {
            console.error("Installed app file upload error:", result.error);
            return res.status(500).json({ error: "Un fichier de l'application n'a pas pu être stocké." });
          }
          const contentType = item.file.mimetype && item.file.mimetype !== "application/octet-stream"
            ? item.file.mimetype
            : contentTypeForPath(path);
          fileManifest.push({
            path,
            storageKey: key,
            contentType,
            size: item.file.size,
          });
        }
      }

      let iconUrl = current?.iconUrl || null;
      if (icon) {
        const iconExtension = icon.originalname.split(".").pop()?.toLowerCase() || "png";
        const iconKey = `apps/${slug}/icon-${randomUUID()}.${iconExtension}`;
        const iconResult = await objectStorage.uploadFromBytes(iconKey, icon.buffer, {
        });
        if (!iconResult.ok) {
          console.error("Installed app icon upload error:", iconResult.error);
          return res.status(500).json({ error: "L'icône n'a pas pu être stockée." });
        }
        iconUrl = `/api/images/${encodeURIComponent(iconKey)}`;
      }

      const installedApp = await storage.saveInstalledApp({
        slug,
        name,
        description: description || null,
        iconUrl,
        entryPath,
        fileManifest,
      });
      await storage.logAdminAction(
        req.user.id,
        current ? (files.length > 0 ? "app.update" : "app.edit") : "app.install",
        "app",
        slug,
        JSON.stringify({ name: installedApp.name, version: installedApp.version }),
      );
      res.status(current ? 200 : 201).json(publicInstalledApp(installedApp));
    } catch (error: any) {
      console.error("Installed app save error:", error);
      if (error?.code === "23505") {
        return res.status(409).json({ error: "Une application avec ce nom existe déjà." });
      }
      res.status(500).json({ error: "Impossible d'enregistrer l'application." });
    }
  });

  app.delete(`${apiPrefix}/admin/apps/:slug`, async (req: any, res) => {
    if (!requireAdmin(req, res)) return;
    const slug = toAppSlug(req.params.slug || "");
    const installedApp = await storage.getInstalledAppBySlug(slug);
    if (!installedApp) return res.status(404).json({ error: "Application introuvable" });
    try {
      await storage.deleteInstalledApp(slug);
      await storage.logAdminAction(
        req.user.id,
        "app.delete",
        "app",
        slug,
        JSON.stringify({ name: installedApp.name }),
      );
      res.status(204).send();
    } catch (error) {
      console.error("Installed app delete error:", error);
      res.status(500).json({ error: "Impossible de supprimer l'application." });
    }
  });

  // Administrators can inspect the immutable manifest of an installed app
  // without exposing the storage provider or requiring server execution.
  app.get(`${apiPrefix}/admin/apps/:slug/files`, async (req: any, res) => {
    if (!requireAdmin(req, res)) return;
    const slug = toAppSlug(req.params.slug || "");
    const installedApp = await storage.getInstalledAppBySlug(slug);
    if (!installedApp) return res.status(404).json({ error: "Application introuvable" });
    res.json({
      app: publicInstalledApp(installedApp),
      entryPath: installedApp.entryPath,
      files: (installedApp.fileManifest as InstalledAppFile[]).map((file) => ({
        path: file.path,
        contentType: file.contentType,
        size: file.size,
        previewable: /^text\/|application\/(json|javascript)/.test(file.contentType),
      })),
    });
  });

  app.get(`${apiPrefix}/admin/apps/:slug/file/*`, async (req: any, res: any) => {
    if (!requireAdmin(req, res)) return;
    const slug = toAppSlug(req.params.slug || "");
    const installedApp = await storage.getInstalledAppBySlug(slug);
    if (!installedApp) return res.status(404).send("Application introuvable");
    const path = safeAppPath(decodeURIComponent(req.params[0] || ""));
    const file = path
      ? (installedApp.fileManifest as InstalledAppFile[]).find((item) => item.path === path)
      : undefined;
    if (!file) return res.status(404).send("Fichier introuvable");
    const download = String(req.query.download || "") === "1";
    if (download) {
      res.setHeader("Content-Disposition", `attachment; filename="${file.path.split("/").pop()}"`);
    }
    return serveInstalledAppFile(file, installedApp, req, res);
  });

  async function serveInstalledApp(req: any, res: any) {
    const slug = toAppSlug(req.params.slug || "");
    const installedApp = await storage.getInstalledAppBySlug(slug);
    if (!installedApp) return res.status(404).send("Application introuvable");

    const requestedPath = req.params[0] ? safeAppPath(decodeURIComponent(req.params[0])) : null;
    const path = requestedPath || installedApp.entryPath;
    const file = (installedApp.fileManifest as InstalledAppFile[]).find((item) => item.path === path);
    if (!file) {
      const acceptsHtml = String(req.headers.accept || "").includes("text/html");
      if (acceptsHtml && !path.includes(".")) {
        const entryFile = (installedApp.fileManifest as InstalledAppFile[]).find((item) => item.path === installedApp.entryPath);
        if (entryFile) return serveInstalledAppFile(entryFile, installedApp, req, res);
      }
      return res.status(404).send("Fichier de l'application introuvable");
    }
    return serveInstalledAppFile(file, installedApp, req, res);
  }

  async function serveInstalledAppFile(file: InstalledAppFile, installedApp: any, _req: any, res: any) {
    const result = await objectStorage.downloadAsBytes(file.storageKey);
    if (!result.ok || !result.value) return res.status(404).send("Fichier de l'application introuvable");
    const raw = Array.isArray(result.value) ? result.value[0] : result.value;
    const buffer = Buffer.isBuffer(raw) ? raw : Buffer.from(raw);
    res.setHeader("Content-Type", file.contentType || contentTypeForPath(file.path));
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.setHeader("Content-Security-Policy", "sandbox allow-scripts; default-src 'self' data: blob: https:; style-src 'self' 'unsafe-inline' https:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https:; img-src 'self' data: blob: https:; font-src 'self' data: https:; connect-src 'self' https: wss:;");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Length", buffer.length);
    res.end(buffer);
  }

  app.get("/apps/:slug", serveInstalledApp);
  app.get("/apps/:slug/*", serveInstalledApp);

  // Communities
  app.get(`${apiPrefix}/communities`, async (req, res) => {
    try {
      const list = await storage.getCommunities();
      res.json(list);
    } catch (e) {
      res.status(500).json({ error: "Erreur serveur" });
    }
  });

  app.post(`${apiPrefix}/communities`, async (req: any, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ error: "Unauthorized" });
    if (req.user.role !== "admin") return res.status(403).json({ error: "Réservé aux administrateurs" });

    const { name, description, imageUrl } = req.body;
    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ error: "Le nom est requis" });
    }
    try {
      const community = await storage.createCommunity(name.trim(), description || null, imageUrl || null);
      await storage.logAdminAction(
        req.user.id,
        "community.create",
        "community",
        String(community.id),
        JSON.stringify({ name: community.name }),
      );
      res.status(201).json(community);
    } catch (e: any) {
      if (e?.message?.includes("unique")) {
        return res.status(409).json({ error: "Une communauté avec ce nom existe déjà" });
      }
      console.error("Community create error:", e);
      res.status(500).json({ error: "Erreur serveur" });
    }
  });

  app.patch(`${apiPrefix}/communities/:id`, async (req: any, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ error: "Unauthorized" });
    if (req.user.role !== "admin") return res.status(403).json({ error: "Réservé aux administrateurs" });
    const id = Number(req.params.id);
    const { name, description, imageUrl } = req.body;
    if (!Number.isInteger(id) || !name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ error: "Données invalides" });
    }
    try {
      const community = await storage.updateCommunity(
        id,
        name.trim(),
        typeof description === "string" && description.trim() ? description.trim() : null,
        typeof imageUrl === "string" && imageUrl ? imageUrl : null,
      );
      if (!community) return res.status(404).json({ error: "Communauté introuvable" });
      await storage.logAdminAction(
        req.user.id,
        "community.update",
        "community",
        String(community.id),
        JSON.stringify({ name: community.name }),
      );
      res.json(community);
    } catch (e: any) {
      if (e?.message?.includes("unique")) {
        return res.status(409).json({ error: "Une communauté avec ce nom existe déjà" });
      }
      console.error("Community update error:", e);
      res.status(500).json({ error: "Erreur serveur" });
    }
  });

  app.delete(`${apiPrefix}/communities/:id`, async (req: any, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ error: "Unauthorized" });
    if (req.user.role !== "admin") return res.status(403).json({ error: "Réservé aux administrateurs" });
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Identifiant invalide" });
    try {
      const community = await storage.getCommunities();
      const target = community.find((item: any) => item.id === id);
      if (!target) {
        return res.status(404).json({ error: "Communauté introuvable" });
      }
      await storage.deleteCommunity(id);
      await storage.logAdminAction(
        req.user.id,
        "community.delete",
        "community",
        String(id),
        JSON.stringify({ name: target.name }),
      );
      res.status(204).send();
    } catch (e) {
      console.error("Community delete error:", e);
      res.status(500).json({ error: "Erreur serveur" });
    }
  });

  // Site settings — theme (public read, admin write)
  app.get(`${apiPrefix}/settings/theme`, async (req, res) => {
    try {
      const value = await storage.getSiteSetting("theme");
      res.json({ theme: value ?? "default" });
    } catch (e) {
      res.json({ theme: "default" });
    }
  });

  app.post(`${apiPrefix}/settings/theme`, async (req: any, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ error: "Unauthorized" });
    if (req.user.role !== "admin") return res.status(403).json({ error: "Réservé aux administrateurs" });
    const { theme } = req.body;
    if (!theme || typeof theme !== "string") return res.status(400).json({ error: "Thème invalide" });
    try {
      await storage.setSiteSetting("theme", theme);
      await storage.logAdminAction(
        req.user.id,
        "theme.change",
        "site",
        "theme",
        JSON.stringify({ theme }),
      );
      broadcastTheme(theme);
      res.json({ theme });
    } catch (e) {
      console.error("Theme set error:", e);
      res.status(500).json({ error: "Erreur serveur" });
    }
  });

  // Admin dashboard
  app.get(`${apiPrefix}/admin/dashboard`, async (req: any, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ error: "Unauthorized" });
    if (req.user.role !== "admin") return res.status(403).json({ error: "Réservé aux administrateurs" });
    try {
      res.json(await storage.getAdminDashboard());
    } catch (error) {
      console.error("Admin dashboard error:", error);
      res.status(500).json({ error: "Impossible de charger le tableau de bord" });
    }
  });

  app.patch(`${apiPrefix}/admin/users/:id/ban`, async (req: any, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ error: "Unauthorized" });
    if (req.user.role !== "admin") return res.status(403).json({ error: "Réservé aux administrateurs" });
    const userId = Number(req.params.id);
    const { isBanned } = req.body;
    if (!Number.isInteger(userId) || typeof isBanned !== "boolean") {
      return res.status(400).json({ error: "Données invalides" });
    }
    if (userId === req.user.id && isBanned) {
      return res.status(400).json({ error: "Vous ne pouvez pas bannir votre propre compte" });
    }
    try {
      const target = await storage.getUser(userId);
      if (!target) return res.status(404).json({ error: "Utilisateur introuvable" });
      await storage.setUserBanned(userId, isBanned);
      await storage.logAdminAction(
        req.user.id,
        isBanned ? "user.ban" : "user.unban",
        "user",
        String(userId),
        JSON.stringify({ username: target.username }),
      );
      res.json({ id: userId, isBanned });
    } catch (error) {
      console.error("Admin ban update error:", error);
      res.status(500).json({ error: "Impossible de modifier le statut de l'utilisateur" });
    }
  });

  // Riiverse posts
  app.get(`${apiPrefix}/posts`, async (req, res) => {
    try {
      const tab = req.query.tab as string || 'all';
      const community = typeof req.query.community === "string" ? req.query.community.trim() : "";
      const userId = (req.user as any)?.id as number | undefined;
      const posts = await storage.getPosts(tab, userId, community || undefined);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching posts:", error);
      res.status(500).json({ error: "Failed to fetch posts" });
    }
  });

  app.post(`${apiPrefix}/posts`, async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const postData = insertPostSchema.parse(req.body);
      
      // Check content with ModBot before posting
      const { approved, reason } = await modbot.checkContent(postData.content);
      
      if (!approved) {
        // Handle warning if content is inappropriate
        await modbot.issueWarning(req.user!.id, postData.content, "post", null);
        return res.status(400).json({ error: reason });
      }
      
      // Create post
      const post = await storage.createPost({
        ...postData,
        userId: req.user!.id,
      });
      
      // Create activity for new post
      await storage.createActivity({
        userId: req.user!.id,
        type: "post",
        content: postData.content.substring(0, 100) + (postData.content.length > 100 ? "..." : ""),
        targetName: postData.community || "Riiverse",
      });
      
      res.status(201).json(post);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      console.error("Error creating post:", error);
      res.status(500).json({ error: "Failed to create post" });
    }
  });

  // Comments
  app.get(`${apiPrefix}/posts/:postId/comments`, async (req, res) => {
    const postId = parseInt(req.params.postId);
    if (isNaN(postId)) {
      return res.status(400).json({ error: "Invalid post ID" });
    }
    
    try {
      const comments = await storage.getCommentsByPostId(postId);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ error: "Failed to fetch comments" });
    }
  });

  app.post(`${apiPrefix}/posts/:postId/comments`, async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const postId = parseInt(req.params.postId);
    if (isNaN(postId)) {
      return res.status(400).json({ error: "Invalid post ID" });
    }

    try {
      const commentData = insertCommentSchema.parse({ 
        ...req.body,
        postId
      });
      
      // Check content with ModBot before posting comment
      const { approved, reason } = await modbot.checkContent(commentData.content);
      
      if (!approved) {
        // Handle warning if content is inappropriate
        await modbot.issueWarning(req.user!.id, commentData.content, "comment", postId);
        return res.status(400).json({ error: reason });
      }
      
      // Create comment
      const comment = await storage.createComment({
        ...commentData,
        userId: req.user!.id,
      });
      
      res.status(201).json(comment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      console.error("Error creating comment:", error);
      res.status(500).json({ error: "Failed to create comment" });
    }
  });

  // ModBot warnings for a post
  app.get(`${apiPrefix}/posts/:postId/modbot`, async (req, res) => {
    const postId = parseInt(req.params.postId);
    if (isNaN(postId)) {
      return res.status(400).json({ error: "Invalid post ID" });
    }
    
    try {
      const warnings = await storage.getWarningsByPostId(postId);
      
      // Format warnings for frontend display
      const formattedWarnings = await Promise.all(
        warnings.map(async (warning) => {
          const user = await storage.getUser(warning.userId);
          return {
            targetUsername: user?.username || "Unknown user",
            content: warning.reason,
            warningNumber: warning.warningNumber,
            isBan: warning.warningNumber >= 20,
          };
        })
      );
      
      res.json(formattedWarnings);
    } catch (error) {
      console.error("Error fetching modbot warnings:", error);
      res.status(500).json({ error: "Failed to fetch modbot warnings" });
    }
  });

  // TVii+ routes
  app.get(`${apiPrefix}/tvii/featured`, async (req, res) => {
    try {
      const featuredShow = await storage.getFeaturedShow();
      if (!featuredShow) {
        return res.status(404).json({ error: "No featured show found" });
      }
      res.json(featuredShow);
    } catch (error) {
      console.error("Error fetching featured show:", error);
      res.status(500).json({ error: "Failed to fetch featured show" });
    }
  });

  app.get(`${apiPrefix}/tvii/recommended`, async (req, res) => {
    try {
      const recommendedShows = await storage.getRecommendedShows();
      res.json(recommendedShows);
    } catch (error) {
      console.error("Error fetching recommended shows:", error);
      res.status(500).json({ error: "Failed to fetch recommended shows" });
    }
  });

  app.get(`${apiPrefix}/tvii/continue-watching`, async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const watchingItems = await storage.getContinueWatching(req.user!.id);
      res.json(watchingItems);
    } catch (error) {
      console.error("Error fetching continue watching:", error);
      res.status(500).json({ error: "Failed to fetch continue watching data" });
    }
  });

  type ManagedTrailer = {
    id: string;
    youtubeId: string;
    title: string;
    publisher: string;
    platform: string;
    year: string;
    duration: string;
    tag?: string;
    source?: "manual" | "automatic";
  };

  function readManagedTrailers(value: string | null): ManagedTrailer[] {
    if (!value) return [];
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  app.get(`${apiPrefix}/tvii/trailers`, async (_req, res) => {
    try {
      res.json(readManagedTrailers(await storage.getSiteSetting("tvii_trailers")));
    } catch (error) {
      console.error("TVii trailer catalog error:", error);
      res.status(500).json({ error: "Impossible de charger les trailers" });
    }
  });

  app.post(`${apiPrefix}/admin/tvii/trailers`, async (req: any, res) => {
    if (!requireAdmin(req, res)) return;
    const { title, youtubeId, publisher, platform, year, duration, tag } = req.body || {};
    const videoId = String(youtubeId || "").match(/[A-Za-z0-9_-]{6,20}/)?.[0];
    if (!title || !videoId || !publisher || !platform || !year || !duration) {
      return res.status(400).json({ error: "Titre, ID YouTube, éditeur, plateforme, année et durée sont requis." });
    }
    const trailer: ManagedTrailer = {
      id: `manual-${randomUUID()}`,
      youtubeId: videoId,
      title: String(title).trim().slice(0, 160),
      publisher: String(publisher).trim().slice(0, 100),
      platform: String(platform).trim().slice(0, 100),
      year: String(year).trim().slice(0, 20),
      duration: String(duration).trim().slice(0, 20),
      tag: typeof tag === "string" && tag.trim() ? tag.trim().slice(0, 40) : undefined,
      source: "manual",
    };
    const current = readManagedTrailers(await storage.getSiteSetting("tvii_trailers"));
    current.unshift(trailer);
    await storage.setSiteSetting("tvii_trailers", JSON.stringify(current.slice(0, 200)));
    await storage.logAdminAction(req.user.id, "trailer.create", "tvii_trailer", trailer.id, JSON.stringify({ title: trailer.title }));
    res.status(201).json(trailer);
  });

  app.delete(`${apiPrefix}/admin/tvii/trailers/:id`, async (req: any, res) => {
    if (!requireAdmin(req, res)) return;
    const current = readManagedTrailers(await storage.getSiteSetting("tvii_trailers"));
    const next = current.filter((trailer) => trailer.id !== req.params.id);
    if (next.length === current.length) return res.status(404).json({ error: "Trailer introuvable" });
    await storage.setSiteSetting("tvii_trailers", JSON.stringify(next));
    await storage.logAdminAction(req.user.id, "trailer.delete", "tvii_trailer", req.params.id);
    res.status(204).send();
  });

  app.post(`${apiPrefix}/admin/tvii/trailers/refresh`, async (req: any, res) => {
    if (!requireAdmin(req, res)) return;
    const feedUrl = process.env.NINTENDO_TRAILERS_RSS_URL
      || "https://www.youtube.com/feeds/videos.xml?channel_id=UCGIY_O-8vW4rfX98KlMkvRg";
    try {
      const response = await fetch(feedUrl, { headers: { Accept: "application/xml,text/xml" } });
      if (!response.ok) throw new Error(`Flux HTTP ${response.status}`);
      const xml = await response.text();
      const entries = Array.from(xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)).map((match) => match[1]);
      const imported = entries.map((entry): ManagedTrailer | null => {
        const videoId = entry.match(/<yt:videoId>([^<]+)</)?.[1];
        const title = entry.match(/<title>([^<]+)</)?.[1];
        if (!videoId || !title) return null;
        return {
          id: `automatic-${videoId}`,
          youtubeId: videoId,
          title: title.trim(),
          publisher: "Nintendo",
          platform: "Nintendo",
          year: String(new Date().getFullYear()),
          duration: "—",
          tag: "Nintendo",
          source: "automatic",
        };
      }).filter((item): item is ManagedTrailer => Boolean(item));
      const current = readManagedTrailers(await storage.getSiteSetting("tvii_trailers"));
      const byVideo = new Map([...current, ...imported].map((trailer) => [trailer.youtubeId, trailer]));
      const next = Array.from(byVideo.values()).slice(0, 200);
      await storage.setSiteSetting("tvii_trailers", JSON.stringify(next));
      res.json({ imported: imported.length, trailers: next });
    } catch (error: any) {
      console.error("TVii trailer refresh error:", error);
      res.status(502).json({ error: "Le flux Nintendo n'est pas disponible pour le moment." });
    }
  });

  // Home-GPT AI endpoint
  app.post(`${apiPrefix}/home-gpt`, async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { message, history } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Message requis" });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ error: "Clé API Groq non configurée" });
    }

    const groqKey = process.env.OPENAI_API_KEY;
    const homeGptModel = process.env.GROQ_MODEL || "llama-3.1-8b-instant";
    const openai = new OpenAI({
      apiKey: groqKey,
      baseURL: "https://api.groq.com/openai/v1",
    });

    const systemPrompt = `Tu es Home-GPT, un assistant IA expert en consoles et jeux Nintendo. Tu maîtrises parfaitement :

**Consoles :**
- Wii U (GamePad, eShop, Miiverse, Virtual Console)
- Wii (WiiConnect24, Canaux Wii, Wiimote, Balance Board)
- Nintendo DS & DS Lite (double écran, WFC)
- Nintendo DSi & DSi XL (DSiWare, caméra)
- Nintendo 3DS, 3DS XL, 2DS (3D sans lunettes, StreetPass, SpotPass)
- Nintendo 2DS XL, New 3DS XL (NFC, C-Stick, boutons ZL/ZR)
- Game Boy, GBC, GBA, GBA SP

**Jeux & franchises :**
- Mario (Super Mario, Mario Kart, Paper Mario, Mario Party, Mario & Luigi)
- Zelda (Ocarina of Time, Wind Waker HD, Twilight Princess HD, Breath of the Wild)
- Pokémon (toutes les générations jusqu'à XY/ORAS/SM sur 3DS)
- Splatoon, Pikmin, Xenoblade Chronicles, Fire Emblem, Metroid
- Super Smash Bros., Donkey Kong, Yoshi, Kirby, Star Fox

**Services & fonctionnalités :**
- Nintendo Network, NNID, Nintendo eShop
- Miiverse, StreetPass, SpotPass, Download Play
- Virtual Console, Club Nintendo
- Paramètres parents, contrôle parental
- Dépannage technique, codes d'erreur, réparations courantes

Réponds toujours en français, de façon précise, utile et chaleureuse. Si tu ne sais pas quelque chose avec certitude, dis-le honnêtement. Sois enthousiaste à propos de Nintendo !`;

    try {
      const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
        { role: "system", content: systemPrompt },
      ];

      if (Array.isArray(history)) {
        for (const h of history) {
          if (h.role === "user" || h.role === "assistant") {
            messages.push({ role: h.role, content: h.content });
          }
        }
      }

      messages.push({ role: "user", content: message });

      const completion = await openai.chat.completions.create({
        model: homeGptModel,
        messages,
        max_tokens: 800,
        temperature: 0.7,
      });

      const reply = completion.choices[0]?.message?.content ?? "Désolé, je n'ai pas pu générer une réponse.";
      res.json({ reply });
    } catch (error: any) {
      console.error("Home-GPT error:", error?.message, error?.status, error?.code);
      res.status(500).json({ error: "Erreur lors de la génération de la réponse" });
    }
  });

  // News RSS endpoint
  app.get(`${apiPrefix}/news`, async (req, res) => {
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    const { category = "all" } = req.query as { category?: string };

    // Static home ecosystem news (internal updates)
    const HOME_NEWS = [
      {
        id: "home-1",
        title: "Home News se connecte aux flux RSS en temps réel",
        summary: "La page Home News récupère désormais les vraies actualités depuis IGN, BBC, Nintendo Life et TechCrunch directement dans votre écosystème.",
        url: "",
        category: "home",
        source: "home.general.com",
        publishedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        imageUrl: null,
      },
      {
        id: "home-2",
        title: "TVii+ : 8 nouvelles émissions disponibles",
        summary: "TVii+ ajoute La Légende du Gaming, Console Wars, Pixel Pals, Mario Kart Championship et 4 autres contenus à son catalogue.",
        url: "",
        category: "home",
        source: "home.general.com",
        publishedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        imageUrl: null,
      },
      {
        id: "home-3",
        title: "Riiverse : correction des commentaires et profils",
        summary: "Les noms d'utilisateurs s'affichent correctement sur les publications. Les faux commentaires ModBot ont été supprimés.",
        url: "",
        category: "home",
        source: "home.general.com",
        publishedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        imageUrl: null,
      },
      {
        id: "home-4",
        title: "10 nouvelles applications accessibles dans l'écosystème",
        summary: "Radio U, 3DScore, Mii Moto, Home Sensor, Ur Trophy, Dégâts de Zone et 4 autres apps sont désormais disponibles via le menu Applications.",
        url: "",
        category: "home",
        source: "home.general.com",
        publishedAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
        imageUrl: null,
      },
      {
        id: "home-5",
        title: "Home-GPT propulsé par Groq",
        summary: "L'assistant IA de l'écosystème utilise désormais un modèle Groq compatible pour des réponses rapides sur Nintendo.",
        url: "",
        category: "home",
        source: "home.general.com",
        publishedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        imageUrl: null,
      },
      {
        id: "home-6",
        title: "Système d'authentification amélioré",
        summary: "La création de compte accepte désormais des mots de passe à partir de 6 caractères. Les messages d'erreur sont maintenant en français.",
        url: "",
        category: "home",
        source: "home.general.com",
        publishedAt: new Date(Date.now() - 30 * 60 * 60 * 1000).toISOString(),
        imageUrl: null,
      },
    ];

    if (category === "home") {
      return res.json(HOME_NEWS);
    }

    const RSS_SOURCES: Record<string, { url: string; label: string; cat: string }[]> = {
      gaming: [
        { url: "https://feeds.feedburner.com/ign/games-all", label: "IGN", cat: "gaming" },
      ],
      nintendo: [
        { url: "https://www.nintendolife.com/feeds/latest", label: "Nintendo Life", cat: "nintendo" },
        { url: "https://mynintendonews.com/feed/", label: "My Nintendo News", cat: "nintendo" },
      ],
      politics: [
        { url: "https://feeds.bbci.co.uk/news/world/rss.xml", label: "BBC World", cat: "politique" },
      ],
      tech: [
        { url: "https://feeds.feedburner.com/TechCrunch", label: "TechCrunch", cat: "tech" },
        { url: "https://www.theverge.com/rss/index.xml", label: "The Verge", cat: "tech" },
      ],
      ai: [
        { url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", label: "The Verge AI", cat: "IA" },
        { url: "https://venturebeat.com/category/ai/feed/", label: "VentureBeat AI", cat: "IA" },
      ],
      all: [
        { url: "https://feeds.feedburner.com/ign/games-all", label: "IGN", cat: "gaming" },
        { url: "https://www.nintendolife.com/feeds/latest", label: "Nintendo Life", cat: "nintendo" },
        { url: "https://feeds.bbci.co.uk/news/world/rss.xml", label: "BBC World", cat: "politique" },
        { url: "https://feeds.feedburner.com/TechCrunch", label: "TechCrunch", cat: "tech" },
        { url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", label: "The Verge AI", cat: "IA" },
      ],
    };

    const sources = RSS_SOURCES[category] || RSS_SOURCES.all;
    const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_" });

    const fetchFeed = async (source: { url: string; label: string; cat: string }) => {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 6000);
        const response = await fetch(source.url, {
          signal: controller.signal,
          headers: { "User-Agent": "Mozilla/5.0 (compatible; HomeNews/1.0)" },
        });
        clearTimeout(timeout);
        if (!response.ok) return [];
        const xml = await response.text();
        const parsed = parser.parse(xml);

        const channel = parsed?.rss?.channel || parsed?.feed;
        const rawItems = channel?.item || channel?.entry || [];
        const items = Array.isArray(rawItems) ? rawItems : [rawItems];

        return items.slice(0, 10).map((item: any, idx: number) => ({
          id: `${source.label}-${idx}`,
          title: item.title?.["#text"] || item.title || "",
          summary: item.description?.["#text"] || item.description || item.summary?.["#text"] || item.summary || "",
          url: item.link?.["#text"] || item.link?.["@_href"] || item.link || "",
          category: source.cat,
          source: source.label,
          publishedAt: item.pubDate || item.published || item.updated || new Date().toISOString(),
          imageUrl: item["media:thumbnail"]?.["@_url"] || item["media:content"]?.["@_url"] || null,
        }));
      } catch {
        return [];
      }
    };

    try {
      const results = await Promise.all(sources.map(fetchFeed));
      const articles = results.flat().filter((a: any) => a.title);
      articles.sort((a: any, b: any) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
      // For "all", prepend latest home news
      if (category === "all") {
        const combined = [...HOME_NEWS.slice(0, 2), ...articles];
        return res.json(combined);
      }
      res.json(articles);
    } catch (error) {
      console.error("News fetch error:", error);
      res.status(500).json({ error: "Impossible de charger les actualités" });
    }
  });

  // ── Home Weather ──────────────────────────────────────────────────────────
  app.get(`${apiPrefix}/weather`, async (req, res) => {
    try {
      let lat: number, lon: number, locationName: string;

      if (req.query.city) {
        // Geocode city name via Nominatim (OpenStreetMap)
        const geoUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(req.query.city as string)}&format=json&limit=1&accept-language=fr`;
        const geoRes = await fetch(geoUrl, { headers: { "User-Agent": "HomeWeather/1.0" } });
        const geoData: any[] = await geoRes.json();
        if (!geoData.length) return res.status(404).json({ error: "Ville introuvable" });
        lat = parseFloat(geoData[0].lat);
        lon = parseFloat(geoData[0].lon);
        // Extract city/country from display_name
        const parts = geoData[0].display_name.split(", ");
        locationName = parts.slice(0, 2).join(", ");
      } else if (req.query.lat && req.query.lon) {
        lat = parseFloat(req.query.lat as string);
        lon = parseFloat(req.query.lon as string);
        // Reverse geocode
        const rgUrl = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=fr`;
        const rgRes = await fetch(rgUrl, { headers: { "User-Agent": "HomeWeather/1.0" } });
        const rgData: any = await rgRes.json();
        const addr = rgData.address || {};
        locationName = [addr.city || addr.town || addr.village || addr.county, addr.country].filter(Boolean).join(", ");
      } else {
        return res.status(400).json({ error: "Fournissez city ou lat/lon" });
      }

      // Open-Meteo API — free, no key required
      const weatherUrl = [
        `https://api.open-meteo.com/v1/forecast`,
        `?latitude=${lat}&longitude=${lon}`,
        `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure,visibility`,
        `&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_sum,wind_speed_10m_max,uv_index_max,sunrise,sunset`,
        `&hourly=temperature_2m,weather_code,precipitation_probability`,
        `&timezone=auto&forecast_days=7`,
      ].join("");

      const wRes = await fetch(weatherUrl);
      const wData: any = await wRes.json();

      if (wData.error) return res.status(500).json({ error: wData.reason || "Erreur Open-Meteo" });

      // Map WMO weather codes → label + emoji
      const WMO: Record<number, { label: string; emoji: string }> = {
        0: { label: "Ciel dégagé", emoji: "☀️" },
        1: { label: "Principalement dégagé", emoji: "🌤️" },
        2: { label: "Partiellement nuageux", emoji: "⛅" },
        3: { label: "Couvert", emoji: "☁️" },
        45: { label: "Brouillard", emoji: "🌫️" },
        48: { label: "Brouillard givrant", emoji: "🌫️" },
        51: { label: "Bruine légère", emoji: "🌦️" },
        53: { label: "Bruine modérée", emoji: "🌦️" },
        55: { label: "Bruine dense", emoji: "🌧️" },
        61: { label: "Pluie légère", emoji: "🌧️" },
        63: { label: "Pluie modérée", emoji: "🌧️" },
        65: { label: "Pluie forte", emoji: "🌧️" },
        71: { label: "Neige légère", emoji: "❄️" },
        73: { label: "Neige modérée", emoji: "❄️" },
        75: { label: "Forte neige", emoji: "❄️" },
        77: { label: "Grains de neige", emoji: "🌨️" },
        80: { label: "Averses légères", emoji: "🌦️" },
        81: { label: "Averses modérées", emoji: "🌦️" },
        82: { label: "Averses violentes", emoji: "⛈️" },
        85: { label: "Averses de neige légères", emoji: "🌨️" },
        86: { label: "Averses de neige fortes", emoji: "🌨️" },
        95: { label: "Orage", emoji: "⛈️" },
        96: { label: "Orage avec grêle", emoji: "⛈️" },
        99: { label: "Orage violent", emoji: "⛈️" },
      };
      const wmo = (code: number) => WMO[code] ?? { label: "Inconnu", emoji: "❓" };

      const c = wData.current;
      const d = wData.daily;
      const h = wData.hourly;

      // Find current hour index for next 24h hourly
      const nowIso = c.time; // e.g. "2025-07-01T14:00"
      const nowIdx = (h.time as string[]).findIndex((t: string) => t >= nowIso);
      const hourly24 = Array.from({ length: 24 }, (_, i) => {
        const idx = (nowIdx + i) < h.time.length ? nowIdx + i : -1;
        if (idx < 0) return null;
        return {
          time: h.time[idx].slice(11, 16), // HH:MM
          temp: Math.round(h.temperature_2m[idx]),
          pop: h.precipitation_probability[idx] ?? 0,
          ...wmo(h.weather_code[idx]),
        };
      }).filter(Boolean);

      const daily7 = (d.time as string[]).map((date: string, i: number) => {
        const dt = new Date(date);
        const dayNames = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
        return {
          date,
          day: i === 0 ? "Aujourd'hui" : i === 1 ? "Demain" : dayNames[dt.getDay()],
          high: Math.round(d.temperature_2m_max[i]),
          low: Math.round(d.temperature_2m_min[i]),
          precipitation: Math.round(d.precipitation_sum[i] * 10) / 10,
          windMax: Math.round(d.wind_speed_10m_max[i]),
          uvMax: Math.round(d.uv_index_max[i] ?? 0),
          sunrise: d.sunrise[i]?.slice(11, 16) ?? "--",
          sunset: d.sunset[i]?.slice(11, 16) ?? "--",
          ...wmo(d.weather_code[i]),
        };
      });

      res.json({
        location: locationName,
        lat, lon,
        timezone: wData.timezone,
        updatedAt: new Date().toISOString(),
        current: {
          temp: Math.round(c.temperature_2m),
          feelsLike: Math.round(c.apparent_temperature),
          humidity: c.relative_humidity_2m,
          windSpeed: Math.round(c.wind_speed_10m),
          windDir: c.wind_direction_10m,
          pressure: Math.round(c.surface_pressure),
          visibility: c.visibility != null ? Math.round(c.visibility / 1000) : null,
          precipitation: c.precipitation,
          ...wmo(c.weather_code),
        },
        hourly: hourly24,
        daily: daily7,
      });
    } catch (err) {
      console.error("Weather error:", err);
      res.status(500).json({ error: "Erreur lors du chargement météo" });
    }
  });

  // ── Home Mail routes ──────────────────────────────────────────────────────
  const mailAuth = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) return res.status(401).json({ error: "Unauthorized" });
    next();
  };

  // Get current user's hmail address
  app.get(`${apiPrefix}/mail/me`, mailAuth, (req: any, res) => {
    const address = `${req.user.username}@hmail.com`;
    res.json({ address });
  });

  // Unread count
  app.get(`${apiPrefix}/mail/unread`, mailAuth, async (req: any, res) => {
    try {
      const count = await storage.getUnreadCount(req.user.id);
      res.json({ count });
    } catch (e) {
      res.status(500).json({ error: "Erreur serveur" });
    }
  });

  // Inbox
  app.get(`${apiPrefix}/mail/inbox`, mailAuth, async (req: any, res) => {
    try {
      const mails = await storage.getMailInbox(req.user.id);
      res.json(mails);
    } catch (e) {
      res.status(500).json({ error: "Erreur serveur" });
    }
  });

  // Sent
  app.get(`${apiPrefix}/mail/sent`, mailAuth, async (req: any, res) => {
    try {
      const mails = await storage.getMailSent(req.user.id);
      res.json(mails);
    } catch (e) {
      res.status(500).json({ error: "Erreur serveur" });
    }
  });

  // Starred
  app.get(`${apiPrefix}/mail/starred`, mailAuth, async (req: any, res) => {
    try {
      const mails = await storage.getMailStarred(req.user.id);
      res.json(mails);
    } catch (e) {
      res.status(500).json({ error: "Erreur serveur" });
    }
  });

  // Send a mail
  app.post(`${apiPrefix}/mail/send`, mailAuth, async (req: any, res) => {
    const { to, subject, content } = req.body;
    if (!to || !subject || !content) {
      return res.status(400).json({ error: "Champs to, subject et content requis" });
    }
    if (!/^[^@]+@hmail\.com$/i.test(to)) {
      return res.status(400).json({ error: "L'adresse doit être au format utilisateur@hmail.com" });
    }
    try {
      const msg = await storage.sendMail(req.user.id, to, subject, content);
      res.status(201).json(msg);
    } catch (e) {
      console.error("Mail send error:", e);
      res.status(500).json({ error: "Échec de l'envoi" });
    }
  });

  // Mark as read
  app.patch(`${apiPrefix}/mail/:id/read`, mailAuth, async (req: any, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "ID invalide" });
    try {
      await storage.markMailRead(id, req.user.id);
      res.json({ ok: true });
    } catch (e) {
      res.status(500).json({ error: "Erreur serveur" });
    }
  });

  // Toggle star
  app.patch(`${apiPrefix}/mail/:id/star`, mailAuth, async (req: any, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "ID invalide" });
    try {
      await storage.toggleMailStar(id, req.user.id);
      res.json({ ok: true });
    } catch (e) {
      res.status(500).json({ error: "Erreur serveur" });
    }
  });

  // Delete
  app.delete(`${apiPrefix}/mail/:id`, mailAuth, async (req: any, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "ID invalide" });
    try {
      await storage.deleteMail(id, req.user.id);
      res.json({ ok: true });
    } catch (e) {
      res.status(500).json({ error: "Erreur serveur" });
    }
  });

  const httpServer = createServer(app);
  const themeClients = new Set<WebSocket>();
  const themeSocketServer = new WebSocketServer({ server: httpServer, path: "/ws/theme" });

  themeSocketServer.on("connection", async (socket) => {
    themeClients.add(socket);
    socket.on("close", () => themeClients.delete(socket));
    socket.on("error", () => themeClients.delete(socket));

    try {
      const theme = (await storage.getSiteSetting("theme")) ?? "default";
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: "theme", theme }));
      }
    } catch (error) {
      console.error("Theme websocket initialization error:", error);
    }
  });

  const broadcastTheme = (theme: string) => {
    const message = JSON.stringify({ type: "theme", theme });
    for (const socket of themeClients) {
      if (socket.readyState === WebSocket.OPEN) {
        try {
          socket.send(message);
        } catch {
          themeClients.delete(socket);
        }
      } else {
        themeClients.delete(socket);
      }
    }
  };

  return httpServer;
}
