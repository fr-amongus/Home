import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { THEMES, DEFAULT_THEME_ID, getTheme, applyTheme, type Theme } from "@/lib/themes";

const STORAGE_KEY = "home-wiiu-theme";

interface ThemeContextValue {
  currentTheme: Theme;
  /** For all users: applies the theme visually from the given id */
  applyThemeById: (id: string) => void;
  /** Admin only: applies + persists to the server so all users see it */
  setGlobalTheme: (id: string) => Promise<void>;
  themes: typeof THEMES;
  isLoading: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeId] = useState<string>(() => {
    // Start from localStorage as an optimistic cache while server responds
    try { return localStorage.getItem(STORAGE_KEY) ?? DEFAULT_THEME_ID; } catch { return DEFAULT_THEME_ID; }
  });
  const [isLoading, setIsLoading] = useState(true);

  const currentTheme = getTheme(themeId);

  // On mount: fetch the globally active theme from the server
  useEffect(() => {
    fetch("/api/settings/theme", { credentials: "include" })
      .then((r) => r.json())
      .then(({ theme }) => {
        if (theme && theme !== themeId && getTheme(theme).id === theme) {
          setThemeId(theme);
          applyTheme(getTheme(theme));
          try { localStorage.setItem(STORAGE_KEY, theme); } catch {}
        }
      })
      .catch(() => {/* keep local */})
      .finally(() => setIsLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep already-open pages synchronized when an administrator changes the
  // global theme. The server sends the current value immediately on connect.
  useEffect(() => {
    let socket: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let stopped = false;
    let reconnectAttempt = 0;

    const syncThemeFromServer = (id: unknown) => {
      if (typeof id !== "string" || getTheme(id).id !== id) return;
      setThemeId(id);
      applyTheme(getTheme(id));
      try { localStorage.setItem(STORAGE_KEY, id); } catch {}
    };

    const scheduleReconnect = () => {
      if (stopped || reconnectTimer) return;
      const delay = Math.min(30_000, 1_000 * 2 ** reconnectAttempt);
      reconnectAttempt += 1;
      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        connect();
      }, delay);
    };

    const connect = () => {
      if (stopped) return;
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      socket = new WebSocket(`${protocol}//${window.location.host}/ws/theme`);

      socket.onopen = () => {
        reconnectAttempt = 0;
      };
      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          if (message?.type === "theme") syncThemeFromServer(message.theme);
        } catch {
          // Ignore malformed messages and keep the existing theme.
        }
      };
      socket.onerror = () => socket?.close();
      socket.onclose = () => {
        socket = null;
        scheduleReconnect();
      };
    };

    connect();
    return () => {
      stopped = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      socket?.close();
    };
  }, []);

  // Apply on themeId change
  useEffect(() => {
    applyTheme(currentTheme);
  }, [currentTheme]);

  /** Just apply visually (e.g. hover preview), no server call */
  const applyThemeById = (id: string) => {
    applyTheme(getTheme(id));
  };

  /** Admin: apply + save to server → all open pages receive it live */
  const setGlobalTheme = async (id: string) => {
    const theme = getTheme(id);
    const previousThemeId = themeId;
    setThemeId(id);
    applyTheme(theme);
    try { localStorage.setItem(STORAGE_KEY, id); } catch {}

    const res = await fetch("/api/settings/theme", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ theme: id }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      setThemeId(previousThemeId);
      applyTheme(getTheme(previousThemeId));
      try { localStorage.setItem(STORAGE_KEY, previousThemeId); } catch {}
      throw new Error(err.error ?? "Erreur serveur");
    }
  };

  return (
    <ThemeContext.Provider value={{ currentTheme, applyThemeById, setGlobalTheme, themes: THEMES, isLoading }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
