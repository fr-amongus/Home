import { XMLParser } from "fast-xml-parser";
import type { ManagedTrailer, TrailerPlatform } from "@shared/trailers";

type TrailerFeedSettings = {
  channelId: string;
  envName: string;
  publisher: string;
  platform: string;
};

const feedSettings: Record<TrailerPlatform, TrailerFeedSettings> = {
  Nintendo: {
    channelId: "UCGIY_O-8vW4rfX98KlMkvRg",
    envName: "NINTENDO_TRAILERS_RSS_URL",
    publisher: "Nintendo",
    platform: "Nintendo",
  },
  Xbox: {
    channelId: "UCjBp_7RuDBUYbd1LegWEJ8g",
    envName: "XBOX_TRAILERS_RSS_URL",
    publisher: "Xbox",
    platform: "Xbox",
  },
  PlayStation: {
    channelId: "UC-2Y8dQb0S6DtpxNgAKoJKA",
    envName: "PLAYSTATION_TRAILERS_RSS_URL",
    publisher: "PlayStation",
    platform: "PlayStation",
  },
};

const youtubeFeedBase = "https://www.youtube.com/feeds/videos.xml";
const maxManagedTrailers = 200;

export function getTrailerFeedUrl(
  platform: TrailerPlatform,
  environment: Record<string, string | undefined> = process.env,
): string {
  const settings = feedSettings[platform];
  const override = environment[settings.envName]?.trim();
  if (!override) {
    return `${youtubeFeedBase}?channel_id=${settings.channelId}`;
  }

  const url = new URL(override);
  if (url.protocol !== "https:") {
    throw new Error("Les flux vidéo doivent utiliser HTTPS.");
  }
  return url.toString();
}

export function parseYouTubeTrailerFeed(xml: string, platform: TrailerPlatform): ManagedTrailer[] {
  const parsed = new XMLParser({
    ignoreAttributes: false,
    parseTagValue: false,
    trimValues: true,
  }).parse(xml) as {
    feed?: {
      entry?: Record<string, unknown> | Record<string, unknown>[];
    };
  };

  if (!parsed?.feed || typeof parsed.feed !== "object") {
    throw new Error("Le flux reçu n'est pas un flux Atom YouTube.");
  }

  const rawEntries = parsed.feed.entry;
  const entries = Array.isArray(rawEntries) ? rawEntries : rawEntries ? [rawEntries] : [];
  const settings = feedSettings[platform];

  return entries.flatMap((entry): ManagedTrailer[] => {
    const youtubeId = String(entry["yt:videoId"] || "").trim();
    const title = String(entry.title || "").trim();
    if (!/^[A-Za-z0-9_-]{11}$/.test(youtubeId) || !title) return [];

    const published = String(entry.published || "");
    const year = /^\d{4}/.exec(published)?.[0] || "—";
    return [{
      id: `automatic-${youtubeId}`,
      youtubeId,
      title: title.slice(0, 160),
      publisher: settings.publisher,
      platform: settings.platform,
      year,
      duration: "—",
      tag: platform,
      source: "automatic",
    }];
  });
}

export function extractYouTubeVideoId(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const input = value.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(input)) return input;

  try {
    const url = new URL(input);
    const hostname = url.hostname.toLowerCase();
    const isYouTubeHost = hostname === "youtu.be"
      || hostname === "youtube.com"
      || hostname === "www.youtube.com"
      || hostname === "m.youtube.com"
      || hostname === "www.youtube-nocookie.com";
    if (!isYouTubeHost || url.protocol !== "https:") return null;

    let candidate: string | null = hostname === "youtu.be"
      ? url.pathname.split("/")[1] || null
      : url.searchParams.get("v");
    if (!candidate) {
      candidate = /^\/(?:embed|shorts|live)\/([^/?]+)/.exec(url.pathname)?.[1] || null;
    }
    return candidate && /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

export function mergeManagedTrailers(
  current: ManagedTrailer[],
  incoming: ManagedTrailer[],
): { trailers: ManagedTrailer[]; imported: number; duplicates: number } {
  const existing = new Map<string, ManagedTrailer>();
  for (const trailer of current) {
    if (!existing.has(trailer.youtubeId)) existing.set(trailer.youtubeId, trailer);
  }

  const additions: ManagedTrailer[] = [];
  const seen = new Set(existing.keys());
  let duplicates = 0;
  for (const trailer of incoming) {
    if (seen.has(trailer.youtubeId)) {
      duplicates += 1;
      continue;
    }
    seen.add(trailer.youtubeId);
    additions.push(trailer);
  }

  const uniqueCurrent = Array.from(existing.values());
  const availableSlots = Math.max(0, maxManagedTrailers - uniqueCurrent.length);
  const accepted = additions.slice(0, availableSlots);
  return {
    // Preserve every existing unique entry; never evict one during a refresh.
    trailers: [...accepted, ...uniqueCurrent],
    imported: accepted.length,
    duplicates: duplicates + additions.length - accepted.length,
  };
}
