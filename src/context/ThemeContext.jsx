// ============================================================
// Tema Terang / Gelap / Ikuti Sistem
// Tersimpan di localStorage + cookie; tanpa kedipan (script
// anti-flash berjalan di <head> index.html sebelum React).
// ============================================================
import { createContext, useContext, useEffect, useState, useCallback } from 'react';

const KEY = 'serenity-theme';
const ThemeContext = createContext({ theme: 'system', setTheme: () => {}, resolved: 'light' });

export function getStoredTheme() {
  try { return localStorage.getItem(KEY) || 'system'; } catch { return 'system'; }
}

function apply(theme) {
  const mql = window.matchMedia('(prefers-color-scheme: dark)');
  const dark = theme === 'dark' || (theme === 'system' && mql.matches);
  document.documentElement.classList.toggle('dark', dark);
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  // Sinkronkan warna browser UI (status bar Android) dengan tema aktif
  const color = dark ? '#1E1419' : '#C9A66B';
  try {
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
      m.setAttribute('content', color);
      m.removeAttribute('media');
    });
  } catch { /* abaikan */ }
  return dark ? 'dark' : 'light';
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(getStoredTheme);
  const [resolved, setResolved] = useState('light');

  useEffect(() => {
    setResolved(apply(theme));
    // Aktifkan transisi tema HANYA setelah paint pertama (tanpa kedipan)
    const t = setTimeout(() => document.documentElement.classList.add('theme-anim'), 120);
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => { if (getStoredTheme() === 'system') setResolved(apply('system')); };
    mql.addEventListener?.('change', onChange);
    return () => { clearTimeout(t); mql.removeEventListener?.('change', onChange); };
  }, [theme]);

  const setTheme = useCallback((next) => {
    setThemeState(next);
    try { localStorage.setItem(KEY, next); } catch { /* abaikan */ }
    document.cookie = `${KEY}=${next};path=/;max-age=31536000;samesite=lax`;
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, resolved }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
