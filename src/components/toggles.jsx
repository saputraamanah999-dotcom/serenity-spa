// ============================================================
// Tombol tema (matahari/bulan, animasi halus) & tombol bahasa
// Dipakai di navbar, menu mobile, footer, dan header admin.
// ============================================================
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { useLang } from '../i18n';
import { cn } from '../lib/api';

// ---------- Toggle tema: Terang / Gelap / Ikuti Sistem ----------
export function ThemeToggle({ className = '', tone = 'normal' }) {
  const { theme, setTheme, resolved } = useTheme();
  const { t } = useLang();
  const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
  const label = t('theme.light') + ' / ' + t('theme.dark') + ' / ' + t('theme.system');

  const Sun = (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.2 5.2l1.5 1.5M17.3 17.3l1.5 1.5M18.8 5.2l-1.5 1.5M6.7 17.3l-1.5 1.5" />
    </svg>
  );
  const Moon = (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 13.6A8.2 8.2 0 0 1 10.4 4a8.2 8.2 0 1 0 9.6 9.6Z" />
    </svg>
  );
  const System = (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="11.5" rx="2" />
      <path d="M8.5 20.5h7" />
    </svg>
  );

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`${label} — ${t('theme.' + (theme === 'system' ? 'system' : resolved))}`}
      title={t('theme.' + (theme === 'system' ? 'system' : resolved))}
      className={cn(
        'relative w-10 h-10 rounded-full glass-chip flex items-center justify-center transition-all hover:scale-105 cursor-pointer overflow-hidden shrink-0',
        tone === 'mono' ? 'text-current' : 'text-plum',
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ y: 12, opacity: 0, rotate: -30 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          exit={{ y: -12, opacity: 0, rotate: 30 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center justify-center"
        >
          {theme === 'light' ? Sun : theme === 'dark' ? Moon : System}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

// ---------- Toggle bahasa ID | EN ----------
export function LangToggle({ className = '' }) {
  const { lang, setLang } = useLang();
  return (
    <div
      role="group"
      aria-label="Bahasa / Language"
      className={cn(
        'inline-flex items-center rounded-full glass-chip p-0.5 text-[12px] font-bold select-none shrink-0',
        className
      )}
    >
      {['id', 'en'].map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={cn(
            'px-2.5 h-8 rounded-full transition-all cursor-pointer uppercase tracking-wide whitespace-nowrap',
            lang === l
              ? 'bg-plum text-white shadow-sm'
              : 'text-plum-soft hover:text-plum'
          )}
        >
          {l === 'id' ? 'ID' : 'EN'}
        </button>
      ))}
    </div>
  );
}
