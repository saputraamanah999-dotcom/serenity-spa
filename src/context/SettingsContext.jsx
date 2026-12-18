import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { DEFAULT_SETTINGS, mergeSettings } from '../lib/api';

const SettingsContext = createContext({ settings: DEFAULT_SETTINGS, loaded: false, refresh: () => {} });

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      setSettings(mergeSettings(data));
    } catch (err) {
      console.error('Gagal memuat pengaturan:', err);
      setSettings(DEFAULT_SETTINGS);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <SettingsContext.Provider value={{ settings, loaded, refresh: load }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
