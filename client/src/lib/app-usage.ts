const RECENT_APPS_KEY = "home-recent-apps";
const MAX_RECENT_APPS = 6;

const APP_ROUTES: Record<string, string> = {
  "/riiverse": "riiverse",
  "/home-mail": "home-mail",
  "/home-news": "home-news",
  "/home-weather": "home-weather",
  "/home-gpt": "home-gpt",
  "/home-chat-x": "home-chat-x",
  "/tvii": "tvii",
  "/wiiu": "wiiu",
  "/3ds": "3ds",
  "/option-plus": "option-plus",
  "/home-backup": "home-backup",
  "/home-sensor": "home-sensor",
  "/home-tester": "home-tester",
  "/radio-u": "radio-u",
  "/3d-radio-s": "3d-radio-s",
  "/mii-moto": "mii-moto",
  "/degats-zone": "degats-zone",
  "/ur-trophy": "ur-trophy",
  "/give-mii-real-youtube": "give-mii-real-youtube",
};

export function getRecentAppIds(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(RECENT_APPS_KEY) || "[]");
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function recordAppUse(appId: string): string[] {
  const next = [appId, ...getRecentAppIds().filter((id) => id !== appId)].slice(0, MAX_RECENT_APPS);
  try {
    localStorage.setItem(RECENT_APPS_KEY, JSON.stringify(next));
  } catch {
    // Recent usage is an enhancement; navigation should still work if storage is unavailable.
  }
  return next;
}

export function recordAppRoute(path: string): string[] | null {
  if (path.startsWith("/apps/")) {
    const slug = path.slice("/apps/".length).split("/")[0];
    return slug ? recordAppUse(`installed:${slug}`) : null;
  }
  const appId = APP_ROUTES[path];
  return appId ? recordAppUse(appId) : null;
}