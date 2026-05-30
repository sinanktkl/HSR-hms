import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { DEFAULT_THEME, isValidTheme } from './themes.js';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved && isValidTheme(saved) ? saved : DEFAULT_THEME;
  });

  // Reflect the active theme on <html> and persist it.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const setTheme = useCallback((id) => {
    if (isValidTheme(id)) setThemeState(id);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

// Reads themed colors from CSS variables so non-CSS consumers (e.g. Recharts)
// stay in sync with the active theme. Re-read whenever `theme` changes.
export function readThemeColors() {
  const s = getComputedStyle(document.documentElement);
  const get = (name) => s.getPropertyValue(name).trim();
  return {
    primary: get('--primary'),
    accent: get('--accent'),
    success: get('--success'),
    danger: get('--danger'),
    warning: get('--warning'),
    info: get('--info'),
    text: get('--text'),
    muted: get('--text-muted'),
    border: get('--border'),
    surface: get('--surface'),
  };
}
