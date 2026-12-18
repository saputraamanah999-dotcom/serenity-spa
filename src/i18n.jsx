// ============================================================
// i18n ringan ID / EN
// Urutan penentuan bahasa (sesuai spesifikasi):
//   1) Pilihan manual pengguna (cookie, tersimpan selamanya)
//   2) Negara dari IP via /api/geo (header x-vercel-ip-country / cf-ipcountry)
//      Indonesia -> ID, selain itu -> EN
//   3) Accept-Language browser (id*)
//   4) Default: Indonesia
// Struktur siap menambah bahasa lain: tambahkan blok di DICT.
// ============================================================
import { createContext, useContext, useEffect, useState, useCallback } from 'react';

const KEY = 'serenity-lang';
const EXPIRE = 31536000; // 1 tahun

const DICT = {
  id: {
    'nav.home': 'Beranda', 'nav.services': 'Layanan', 'nav.packages': 'Paket',
    'nav.therapists': 'Terapis', 'nav.gallery': 'Galeri', 'nav.blog': 'Blog',
    'nav.contact': 'Kontak', 'nav.about': 'Tentang Kami', 'nav.testimonials': 'Testimoni',
    'nav.promo': 'Promo & Voucher', 'nav.faq': 'FAQ', 'nav.member': 'Akun Member',
    'nav.checkBooking': 'Cek Booking',
    'cta.book': 'Booking', 'cta.bookNow': 'Booking Sekarang', 'cta.bookPackage': 'Ambil Paket',
    'cta.viewAll': 'Lihat Semua', 'cta.detail': 'Detail',
    'bnav.home': 'Beranda', 'bnav.services': 'Layanan', 'bnav.booking': 'Booking',
    'bnav.chat': 'WA', 'bnav.account': 'Akun',
    'a11y.openMenu': 'Buka menu', 'a11y.closeMenu': 'Tutup menu', 'a11y.chatWa': 'Chat WhatsApp',
    'a11y.toTop': 'Kembali ke atas', 'a11y.closeAnnouncement': 'Tutup pengumuman',
    'a11y.subscribe': 'Berlangganan', 'a11y.mainNav': 'Navigasi utama', 'a11y.bottomNav': 'Navigasi bawah',
    'footer.contact': 'Hubungi Kami', 'footer.popular': 'Layanan Populer',
    'footer.info': 'Info & Promo', 'footer.newsletter': 'Dapatkan kabar promo & tips perawatan terbaru.',
    'footer.email': 'Email Bunda', 'footer.privacy': 'Kebijakan Privasi',
    'footer.terms': 'Syarat & Ketentuan', 'footer.everyday': 'Setiap hari',
    'footer.made': 'Dibuat dengan penuh ketenangan.',
    'common.loading': 'Memuat...',
    'theme.light': 'Terang', 'theme.dark': 'Gelap', 'theme.system': 'Ikuti Sistem',
    'lang.switch': 'Bahasa',
  },
  en: {
    'nav.home': 'Home', 'nav.services': 'Services', 'nav.packages': 'Packages',
    'nav.therapists': 'Therapists', 'nav.gallery': 'Gallery', 'nav.blog': 'Blog',
    'nav.contact': 'Contact', 'nav.about': 'About Us', 'nav.testimonials': 'Testimonials',
    'nav.promo': 'Promos & Vouchers', 'nav.faq': 'FAQ', 'nav.member': 'Account',
    'nav.checkBooking': 'Check Booking',
    'cta.book': 'Book', 'cta.bookNow': 'Book Now', 'cta.bookPackage': 'Get This Package',
    'cta.viewAll': 'View All', 'cta.detail': 'Details',
    'bnav.home': 'Home', 'bnav.services': 'Services', 'bnav.booking': 'Book',
    'bnav.chat': 'WA', 'bnav.account': 'Account',
    'a11y.openMenu': 'Open menu', 'a11y.closeMenu': 'Close menu', 'a11y.chatWa': 'WhatsApp chat',
    'a11y.toTop': 'Back to top', 'a11y.closeAnnouncement': 'Dismiss announcement',
    'a11y.subscribe': 'Subscribe', 'a11y.mainNav': 'Main navigation', 'a11y.bottomNav': 'Bottom navigation',
    'footer.contact': 'Contact Us', 'footer.popular': 'Popular Services',
    'footer.info': 'Info & Promos', 'footer.newsletter': 'Get the latest promos & self-care tips.',
    'footer.email': 'Your email', 'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Terms & Conditions', 'footer.everyday': 'Every day',
    'footer.made': 'Crafted with serenity.',
    'common.loading': 'Loading...',
    'theme.light': 'Light', 'theme.dark': 'Dark', 'theme.system': 'System',
    'lang.switch': 'Language',
  },
};

const LanguageContext = createContext({
  lang: 'id',
  setLang: () => {},
  t: (k, fb) => fb || k,
});

function readCookie() {
  const m = document.cookie.match(new RegExp(`(?:^|; )${KEY}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : null;
}

export function LanguageProvider({ children }) {
  // Nilai awal: cookie manual bila ada
  const [lang, setLangState] = useState(() => readCookie() || 'id');

  // Deteksi otomatis hanya bila pengguna belum memilih manual
  useEffect(() => {
    if (readCookie()) return;
    let alive = true;
    (async () => {
      let detected = null;
      try {
        const res = await fetch('/api/geo');
        const { country } = await res.json();
        if (country) detected = country === 'ID' ? 'id' : 'en';
      } catch { /* lanjut ke Accept-Language */ }
      if (!alive) return;
      if (detected) { setLangState(detected); return; }
      const nav = (navigator.language || 'id').toLowerCase();
      setLangState(nav.startsWith('id') ? 'id' : 'en');
    })();
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next) => {
    setLangState(next);
    document.cookie = `${KEY}=${next};path=/;max-age=${EXPIRE};samesite=lax`;
    try { localStorage.setItem(KEY, next); } catch { /* abaikan */ }
  }, []);

  const t = useCallback((key, fallback) => {
    return DICT[lang]?.[key] ?? DICT.id[key] ?? fallback ?? key;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLang = () => useContext(LanguageContext);
