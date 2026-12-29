export type HomeNewsArticle = {
  id: string;
  title: string;
  summary: string;
  url: string;
  category: "home";
  source: string;
  publishedAt: string | null;
  imageUrl: null;
};

export type WebRelease = { version: string; notes: string; date?: string };

export const DEFAULT_WEB_RELEASE: WebRelease = {
  version: "1.1.6.0",
  notes: "Stockage PostgreSQL des nouveaux fichiers, actualités des versions Home et préparation des mises à jour Windows.",
};

// Keep published web releases here when changing the deployed version.
const WEB_RELEASE_HISTORY: WebRelease[] = [
  { version: "1.1.5.0", notes: "Home Web 1.1.5.0 et le client Home Windows utilisent le site publié et la base PostgreSQL de Home." },
];
type GitHubRelease = {
  id?: number;
  tag_name?: string;
  name?: string | null;
  body?: string | null;
  html_url?: string;
  published_at?: string | null;
  draft?: boolean;
  prerelease?: boolean;
};

const RELEASES_URL = "https://api.github.com/repos/fr-amongus/Home/releases?per_page=100";
const CACHE_MS = 10 * 60 * 1000;
let cached: { expires: number; articles: HomeNewsArticle[] } | undefined;
let pending: Promise<HomeNewsArticle[]> | undefined;

function dateOrNull(value?: string | null): string | null {
  if (!value || !Number.isFinite(Date.parse(value)) || Date.parse(value) <= 0) return null;
  return new Date(value).toISOString();
}

export function webReleaseArticle(release: WebRelease): HomeNewsArticle {
  return {
    id: `home-web-${release.version}`,
    title: `Home Web ${release.version}`,
    summary: release.notes,
    url: "/updates",
    category: "home",
    source: "Home Web",
    publishedAt: dateOrNull(release.date),
    imageUrl: null,
  };
}

export function githubReleaseArticle(release: GitHubRelease): HomeNewsArticle | null {
  if (release.draft || !release.id || !release.tag_name || !release.published_at || !release.html_url) return null;
  let url: URL;
  try { url = new URL(release.html_url); } catch { return null; }
  if (url.protocol !== "https:" || url.hostname !== "github.com" || !url.pathname.toLowerCase().startsWith("/fr-amongus/home/releases/")) return null;
  const date = dateOrNull(release.published_at);
  if (!date) return null;
  return {
    id: `home-github-${release.id}`,
    title: `${release.name?.trim() || `Home ${release.tag_name}`}${release.prerelease ? " (préversion)" : ""}`,
    summary: release.body?.trim() || `Publication ${release.tag_name} de Home.`,
    url: url.href,
    category: "home",
    source: "GitHub Releases",
    publishedAt: date,
    imageUrl: null,
  };
}

export function sortHomeNews(articles: HomeNewsArticle[]): HomeNewsArticle[] {
  return [...articles].sort((a, b) => (Date.parse(b.publishedAt || "") || 0) - (Date.parse(a.publishedAt || "") || 0));
}

async function fetchGitHubReleases(): Promise<HomeNewsArticle[]> {
  const articles: HomeNewsArticle[] = [];
  let next: string | null = RELEASES_URL;
  const visited = new Set<string>();
  while (next && !visited.has(next)) {
    visited.add(next);
    const response: Response = await fetch(next, {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "Home-News" },
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) throw new Error("GitHub Releases indisponible");
    const releases: GitHubRelease[] = await response.json();
    if (!Array.isArray(releases)) throw new Error("Réponse GitHub invalide");
    for (const release of releases) {
      const article = githubReleaseArticle(release);
      if (article) articles.push(article);
    }
    const link: string | undefined = response.headers.get("link")?.match(/<([^>]+)>;\s*rel="next"/i)?.[1];
    next = link && new URL(link).origin === "https://api.github.com" && new URL(link).pathname.toLowerCase() === "/repos/fr-amongus/home/releases" ? link : null;
  }
  return articles;
}

export async function getHomeReleaseNews(webRelease: WebRelease): Promise<HomeNewsArticle[]> {
  if (!cached || cached.expires <= Date.now()) {
    if (!pending) {
      pending = fetchGitHubReleases()
        .then((articles) => { cached = { articles, expires: Date.now() + CACHE_MS }; return articles; })
        .catch(() => {
          const articles = cached?.articles || [];
          cached = { articles, expires: Date.now() + 60_000 };
          return articles;
        })
        .finally(() => { pending = undefined; });
    }
    await pending;
  }
  const history = WEB_RELEASE_HISTORY.filter((release) => release.version !== webRelease.version);
  return sortHomeNews([webRelease, ...history].map(webReleaseArticle).concat(cached?.articles || []));
}
