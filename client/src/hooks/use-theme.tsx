import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { THEMES, DEFAULT_THEME_ID, getTheme, applyTheme, type Theme } from "@/lib/themes";

const STORAGE_KEY = "home-wiiu-theme";

interface ThemeContextValue {
  currentTheme: Theme;
  setTheme: (id: string) => void;
  themes: typeof THEMES;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) ?? DEFAULT_THEME_ID;
    } catch {
      return DEFAULT_THEME_ID;
    }
  });

  const currentTheme = getTheme(themeId);

  // Apply on mount and on change
  useEffect(() => {
    applyTheme(currentTheme);
  }, [currentTheme]);

  const setTheme = (id: string) => {
    const theme = getTheme(id);
    setThemeId(id);
    applyTheme(theme);
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {}
  };

  return (
    <ThemeContext.Provider value={{ currentTheme, setTheme, themes: THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
