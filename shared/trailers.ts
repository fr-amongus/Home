export type TrailerPlatform = "Nintendo" | "Xbox" | "PlayStation";
export type TrailerPlatformFilter = "all" | TrailerPlatform | "Autres";

export type ManagedTrailer = {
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

export function getTrailerPlatformGroup(
  trailer: Pick<ManagedTrailer, "platform" | "tag">,
): Exclude<TrailerPlatformFilter, "all"> {
  const value = `${trailer.tag || ""} ${trailer.platform || ""}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  if (value.includes("playstation") || /\bps\s*[345]\b|\bpsvr\b/.test(value)) {
    return "PlayStation";
  }
  if (value.includes("xbox")) return "Xbox";
  if (value.includes("nintendo") || /\bwii\b|\b3ds\b|\bswitch\b/.test(value)) {
    return "Nintendo";
  }
  return "Autres";
}
