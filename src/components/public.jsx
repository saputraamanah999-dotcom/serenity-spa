import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import {
  Menu, X, MessageCircle, CalendarHeart, Phone, Mail, MapPin,
  Instagram, Facebook, Youtube, ArrowUp, ChevronRight, ChevronDown, Clock, Star,
  Send, Music4, Navigation, Share2,
} from 'lucide-react';
import { cn, waLink, formatRupiah } from '../lib/api';
import { useSettings } from '../context/SettingsContext';
import { useLang } from '../i18n';
import { GlassCard, Btn, Stars, CountUp } from './glass';
import Icon, { icon } from './icons';
import { ThemeToggle, LangToggle } from './toggles';

// Logo SVG custom (teratai) dipecah ke logo.jsx — dipakai di sini & diekspor ulang agar kompatibel
import { Logo } from './logo';
export { Logo };

// ================= Announcement Bar =================
export function AnnouncementBar() {
  const { settings } = useSettings();
  const { t } = useLang();
  const [hidden, setHidden] = useState(false);
  const a = settings.announcement;
  if (!a?.active || !a?.text || hidden) return null;
  return (
    <div className="relative z-[60] bg-gradient-to-r from-plum via-plum-soft to-plum text-white text-center text-[13px] px-10 py-2">
      <Icon name="lotus" size={14} className="inline mr-2 -mt-0.5 text-gold-soft" />
      {a.text}
      <button onClick={() => setHidden(false) || setHidden(true)} aria-label="Tutup pengumuman"
        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-white/15 cursor-pointer">
        <X size={13} />
      </button>
    </div>
  );
}

const NAV_LINKS = [
  { to: '/', label: 'Beranda', k: 'home' },
  { to: '/layanan', label: 'Layanan', k: 'services' },
  { to: '/paket', label: 'Paket', k: 'packages' },
  { to: '/terapis', label: 'Terapis', k: 'therapists' },
  { to: '/galeri', label: 'Galeri', k: 'gallery' },
  { to: '/blog', label: 'Blog', k: 'blog' },
  { to: '/kontak', label: 'Kontak', k: 'contact' },
];

const ALL_LINKS = [
  ...NAV_LINKS.slice(0, 1),
  { to: '/tentang', label: 'Tentang Kami', k: 'about' },
  ...NAV_LINKS.slice(1),
  { to: '/testimoni', label: 'Testimoni', k: 'testimonials' },
  { to: '/promo', label: 'Promo & Voucher', k: 'promo' },
  { to: '/faq', label: 'FAQ', k: 'faq' },
  { to: '/member', label: 'Akun Member', k: 'member' },
  { to: '/booking/cek', label: 'Cek Booking', k: 'checkBooking' },
];

// ================= Navbar =================
export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { t } = useLang();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [location.pathname]);

  return (
    <>
      <header className={cn(
        'sticky top-0 z-50 transition-all duration-500 px-3 sm:px-6',
        scrolled ? 'py-2' : 'py-4'
      )}>
        <nav className={cn(
          'max-w-6xl mx-auto flex items-center justify-between gap-3 rounded-full px-4 sm:px-5 glass-nav transition-all duration-500',
          scrolled ? 'py-1.5 shadow-xl shadow-plum/15' : 'py-2.5'
        )} aria-label={t('a11y.mainNav')}>
          <Logo />
          <div className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) => cn(
                  'px-3.5 py-2 rounded-full text-sm font-medium transition-all',
                  isActive ? 'bg-plum text-white shadow-md' : 'text-plum-soft hover:bg-white/60 hover:text-plum'
                )}
              >
                {t(`nav.${l.k}`, l.label)}
              </NavLink>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden lg:flex items-center gap-2">
              <LangToggle />
              <ThemeToggle />
            </div>
            <Link to="/booking" className="hidden sm:inline-flex">
              <Btn shine className="!min-h-[42px] !py-2 !px-5 text-[13px]">
                <CalendarHeart size={16} /> {t('cta.book')}
              </Btn>
            </Link>
            <button
              onClick={() => setOpen(true)}
              aria-label={t('a11y.openMenu')}
              className="lg:hidden p-2.5 rounded-full glass-chip text-plum cursor-pointer"
            >
              <Menu size={20} />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile full-screen glass menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] lg:hidden"
          >
            <div className="absolute inset-0 mesh-bg" />
            <div className="absolute inset-0 bg-white/55 backdrop-blur-2xl" />
            <motion.div
              initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }}
              transition={{ type: 'spring', damping: 24, stiffness: 260 }}
              className="relative h-full flex flex-col p-6 overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <Logo />
                <button onClick={() => setOpen(false)} aria-label={t('a11y.closeMenu')} className="p-2.5 rounded-full glass-strong text-plum cursor-pointer">
                  <X size={20} />
                </button>
              </div>
              <div className="flex items-center gap-2.5 mb-6">
                <LangToggle />
                <ThemeToggle />
              </div>
              <nav className="flex-1 grid gap-1.5 content-start">
                {ALL_LINKS.map((l, i) => (
                  <motion.div key={l.to} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                    <NavLink
                      to={l.to}
                      className={({ isActive }) => cn(
                        'flex items-center justify-between rounded-2xl px-5 py-3.5 font-display text-2xl transition-colors',
                        isActive ? 'text-gold-deep bg-white/60' : 'text-plum hover:bg-white/40'
                      )}
                    >
                      {t(`nav.${l.k}`, l.label)}
                      <ChevronRight size={18} className="text-gold" />
                    </NavLink>
                  </motion.div>
                ))}
              </nav>
              <Link to="/booking" className="mt-6">
                <Btn shine className="w-full text-base">
                  <CalendarHeart size={18} /> {t('cta.bookNow')}
                </Btn>
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ================= Scroll Progress =================
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.4 });
  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-[3px] z-[65] origin-left bg-gradient-to-r from-gold via-blush-deep to-gold"
      style={{ scaleX }}
    />
  );
}

// ================= Floating WA =================
export function FloatingWA() {
  const { settings } = useSettings();
  const location = useLocation();
  if (location.pathname.startsWith('/admin')) return null;
  // Sembunyikan di halaman booking: tombol "Lanjut" sticky tidak boleh tertimpa
  if (location.pathname.startsWith('/booking')) return null;
  const msg = `Halo ${settings.business.name}, saya ingin bertanya tentang layanan spa.`;
  return (
    <motion.a
      href={waLink(settings.business.whatsapp, msg)}
      target="_blank" rel="noreferrer"
      aria-label="Chat WhatsApp"
      initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.2, type: 'spring', damping: 12 }}
      className="fixed fab-wa right-5 z-[58] w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-xl shadow-green-500/30 pulse-ring hover:scale-110 transition-transform"
    >
      <MessageCircle size={26} fill="currentColor" />
    </motion.a>
  );
}

// ================= Back to top =================
export function BackToTop() {
  const [show, setShow] = useState(false);
  const { t } = useLang();
  useEffect(() => {
    // Muncul hanya setelah scroll 400px (spesifikasi PDF bagian 1.7)
    const onScroll = () => setShow(window.scrollY > 400);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.button
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label={t('a11y.toTop')}
          className="fixed fab-top right-5 z-[58] w-11 h-11 rounded-full glass-strong text-plum flex items-center justify-center shadow-lg hover:-translate-y-1 transition-transform cursor-pointer"
        >
          <ArrowUp size={18} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

// ================= Bottom Nav Mobile =================
export function BottomNav() {
  const { settings } = useSettings();
  const location = useLocation();
  const { t } = useLang();
  if (location.pathname.startsWith('/admin')) return null;
  const items = [
    { to: '/', icon: icon('home'), label: t('bnav.home') },
    { to: '/layanan', icon: icon('lotus'), label: t('bnav.services') },
    { to: '/booking', icon: icon('calendarHeart'), label: t('bnav.booking'), big: true },
    { href: waLink(settings.business.whatsapp, `Halo ${settings.business.name}!`), icon: icon('whatsapp'), label: t('bnav.chat') },
    { to: '/member', icon: icon('user'), label: t('bnav.account') },
  ];
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-[57] safe-bottom" aria-label={t('a11y.bottomNav')}>
      <div className="glass-strong mx-3 mb-3 rounded-[26px] px-2 py-2 grid grid-cols-5 items-end shadow-2xl shadow-plum/20">
        {items.map((it) => {
          const IconC = it.icon;
          if (it.href) {
            return (
              <a key={it.label} href={it.href} target="_blank" rel="noreferrer"
                className="flex flex-col items-center gap-0.5 px-2 py-1.5 text-plum-soft">
                <IconC size={21} />
                <span className="text-[10px] font-semibold whitespace-nowrap">{it.label}</span>
              </a>
            );
          }
          const active = location.pathname === it.to;
          if (it.big) {
            return (
              <Link key={it.label} to={it.to} className="-mt-3.5 flex flex-col items-center">
                <span className={cn(
                  'w-14 h-14 rounded-full flex items-center justify-center text-white shadow-xl transition-all',
                  active ? 'bg-plum shadow-plum/40' : 'bg-gradient-to-br from-gold to-gold-deep shadow-gold/40'
                )}>
                  <IconC size={24} />
                </span>
                <span className={cn('text-[10px] font-bold mt-1 whitespace-nowrap', active ? 'text-plum' : 'text-plum-soft')}>{it.label}</span>
              </Link>
            );
          }
          return (
            <Link key={it.label} to={it.to}
              aria-current={active ? 'page' : undefined}
              className={cn('relative flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-2xl transition-colors',
                active ? 'text-plum' : 'text-plum-soft')}>
              {active && (
                <motion.span layoutId="bnav-pill" transition={{ type: 'spring', damping: 32, stiffness: 380 }}
                  className="absolute inset-1 rounded-2xl bg-white/70 shadow-sm" />
              )}
              <span className="relative"><IconC size={21} /></span>
              <span className="relative text-[10px] font-semibold whitespace-nowrap">{it.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

// ================= Open status =================
export function OpenStatus({ className = '' }) {
  const { settings } = useSettings();
  const bk = settings.booking;
  const now = new Date();
  const cur = now.getHours() * 60 + now.getMinutes();
  const [oh, om] = bk.open_time.split(':').map(Number);
  const [ch, cm] = bk.close_time.split(':').map(Number);
  const openNow = cur >= oh * 60 + om && cur < ch * 60 + cm && !(bk.closed_days || []).includes(now.getDay());
  return (
    <span className={cn('inline-flex items-center gap-2 text-xs font-semibold', className)}>
      <span className={cn('w-2 h-2 rounded-full', openNow ? 'bg-emerald-500 animate-pulse' : 'bg-rose-400')} />
      {openNow ? `Buka sekarang · tutup ${bk.close_time.replace(':', '.')}` : `Tutup · buka ${bk.open_time.replace(':', '.')}`}
    </span>
  );
}

// ================= Footer =================
export function Footer() {
  const { settings } = useSettings();
  const { t } = useLang();
  const b = settings.business;
  const [services, setServices] = useState([]);
  const [email, setEmail] = useState('');
  const [subMsg, setSubMsg] = useState('');

  useEffect(() => {
    fetch('/api/services').then((r) => r.json()).then((d) => setServices(Array.isArray(d) ? d.slice(0, 5) : [])).catch(() => {});
  }, []);

  const subscribe = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setSubMsg(data.message || 'Berhasil!');
      setEmail('');
    } catch (err) {
      setSubMsg(err.message);
    }
  };

  return (
    <footer className="relative mt-24 pb-24 md:pb-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <GlassCard strong className="overflow-hidden">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 p-8 md:p-10">
            <div>
              <Logo size="lg" />
              <p className="text-sm text-plum-soft mt-4 leading-relaxed">{b.tagline}. Perawatan spa premium dengan sentuhan hangat untuk Bunda dan keluarga.</p>
              <div className="flex gap-2.5 mt-5">
                {[
                  { icon: Instagram, href: b.instagram, label: 'Instagram' },
                  { icon: Facebook, href: b.facebook, label: 'Facebook' },
                  { icon: Music4, href: b.tiktok, label: 'TikTok' },
                  { icon: Youtube, href: b.youtube, label: 'YouTube' },
                ].filter((s) => s.href).map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label}
                    className="w-9 h-9 rounded-full glass-chip flex items-center justify-center text-plum hover:bg-plum hover:text-white transition-colors">
                    <s.icon size={16} />
                  </a>
                ))}
              </div>
              <div className="mt-4"><OpenStatus className="text-plum" /></div>
              <div className="flex items-center gap-2.5 mt-5">
                <LangToggle />
                <ThemeToggle />
              </div>
            </div>
            <div>
              <h4 className="font-display font-semibold text-lg mb-4">{t('footer.contact')}</h4>
              <ul className="space-y-3 text-sm text-plum-soft">
                <li className="flex gap-2.5"><MapPin size={16} className="text-gold shrink-0 mt-0.5" />{b.address}, {b.city}</li>
                <li><a href={`tel:${b.phone}`} className="flex gap-2.5 hover:text-gold-deep transition-colors"><Phone size={16} className="text-gold shrink-0" />{b.phone}</a></li>
                <li><a href={waLink(b.whatsapp, `Halo ${b.name}!`)} target="_blank" rel="noreferrer" className="flex gap-2.5 hover:text-gold-deep transition-colors"><MessageCircle size={16} className="text-gold shrink-0" />{b.whatsapp} (WhatsApp)</a></li>
                <li><a href={`mailto:${b.email}`} className="flex gap-2.5 hover:text-gold-deep transition-colors"><Mail size={16} className="text-gold shrink-0" />{b.email}</a></li>
                <li className="flex gap-2.5"><Clock size={16} className="text-gold shrink-0 mt-0.5" />{t('footer.everyday')} {settings.booking.open_time} – {settings.booking.close_time} WIB</li>
              </ul>
            </div>
            <div>
              <h4 className="font-display font-semibold text-lg mb-4">{t('footer.popular')}</h4>
              <ul className="space-y-2.5 text-sm">
                {services.map((s) => (
                  <li key={s.id}>
                    <Link to={`/layanan/${s.slug}`} className="text-plum-soft hover:text-gold-deep transition-colors flex items-center gap-2">
                      <ChevronRight size={13} className="text-gold" /> {s.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-display font-semibold text-lg mb-4">{t('footer.info')}</h4>
              <p className="text-sm text-plum-soft mb-3">{t('footer.newsletter')}</p>
              <form onSubmit={subscribe} className="flex gap-2">
                <input
                  type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('footer.email')} aria-label={t('footer.email')}
                  className="flex-1 min-w-0 rounded-full border border-white/70 bg-white/60 px-4 py-2.5 text-sm outline-none focus:border-gold"
                />
                <button type="submit" aria-label={t('a11y.subscribe')} className="w-11 h-11 rounded-full bg-plum text-white flex items-center justify-center hover:bg-plum-deep transition-colors cursor-pointer shrink-0">
                  <Send size={16} />
                </button>
              </form>
              {subMsg && <p className="text-xs text-sage-deep mt-2 font-medium">{subMsg}</p>}
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-5 text-xs text-plum-soft">
                <Link to="/kebijakan-privasi" className="hover:text-gold-deep">{t('footer.privacy')}</Link>
                <Link to="/syarat-ketentuan" className="hover:text-gold-deep">{t('footer.terms')}</Link>
                <Link to="/booking/cek" className="hover:text-gold-deep">{t('nav.checkBooking')}</Link>
              </div>
            </div>
          </div>
          <div className="border-t border-white/60 px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-plum-soft">
            <span>© {new Date().getFullYear()} {b.name}. {t('footer.made')}</span>
            <span>NAP: {b.name} • {b.address}, {b.city} • {b.phone}</span>
          </div>
        </GlassCard>
      </div>
    </footer>
  );
}

// ================= Breadcrumb =================
export function Breadcrumb({ items = [] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-plum-soft mb-5 flex-wrap">
      <Link to="/" className="hover:text-gold-deep font-medium">Beranda</Link>
      {items.map((it, i) => (
        <React.Fragment key={i}>
          <ChevronRight size={12} className="text-gold/70" />
          {it.to && i < items.length - 1 ? (
            <Link to={it.to} className="hover:text-gold-deep font-medium">{it.label}</Link>
          ) : (
            <span className="text-plum font-semibold">{it.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}

// ================= Page Hero (halaman dalam) =================
export function PageHero({ title, subtitle, children }) {
  return (
    <section className="relative overflow-hidden">
      <div className="blob w-[420px] h-[420px] bg-blush -top-32 -left-32" />
      <div className="blob w-[380px] h-[380px] bg-gold-soft -top-20 right-0" style={{ animationDelay: '-6s' }} />
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-10 md:pt-16 pb-8 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          className="font-display text-h1 font-semibold text-plum overflow-wrap-anywhere"
        >
          {title}
        </motion.h1>
        {subtitle && (
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.12 }}
            className="mt-3 text-plum-soft max-w-xl mx-auto">
            {subtitle}
          </motion.p>
        )}
        {children}
      </div>
    </section>
  );
}

// ================= Service Card =================
export function ServiceCard({ service, onBook }) {
  const navigate = useNavigate();
  return (
    <motion.div whileHover={{ y: -6 }} transition={{ type: 'spring', damping: 18, stiffness: 260 }}>
      <GlassCard className="overflow-hidden group h-full flex flex-col">
        <Link to={`/layanan/${service.slug}`} className="block relative overflow-hidden rounded-t-[24px]">
          <img
            src={service.image_url} alt={service.name} loading="lazy"
            className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-700"
          />
          <div className="absolute inset-0 img-overlay" />
          <span className="absolute top-3 left-3 glass-chip rounded-full px-3 py-1 text-[11px] font-bold text-plum">
            {service.category}
          </span>
          <span className="absolute bottom-3 right-3 glass-strong rounded-full px-3 py-1 text-[11px] font-bold text-gold-deep flex items-center gap-1">
            <Clock size={11} /> {service.duration_min} mnt
          </span>
        </Link>
        <div className="p-5 flex flex-col flex-1">
          <Link to={`/layanan/${service.slug}`}>
            <h3 className="font-display text-lg font-semibold text-plum group-hover:text-gold-deep transition-colors leading-snug">
              {service.name}
            </h3>
          </Link>
          <div className="flex items-center gap-1.5 mt-1.5 text-xs text-plum-soft">
            <Stars value={Math.round(Number(service.rating) || 5)} size={12} />
            <span className="font-semibold text-plum">{Number(service.rating).toFixed(1)}</span>
            <span>({service.reviews_count || 0})</span>
          </div>
          <p className="text-[13px] text-plum-soft mt-2 line-clamp-2 flex-1">{service.description}</p>
          <div className="flex items-center justify-between mt-4">
            <span className="font-display text-lg font-bold text-plum">{formatRupiah(service.price)}</span>
            <Btn variant="plum" className="!min-h-[40px] !py-2 !px-4 !text-xs"
              onClick={() => (onBook ? onBook(service) : navigate(`/booking?layanan=${service.slug}`))}>
              Booking
            </Btn>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
}

// ================= Package Card =================
export function PackageCard({ pkg }) {
  const navigate = useNavigate();
  return (
    <motion.div whileHover={{ y: -6 }} transition={{ type: 'spring', damping: 18, stiffness: 260 }} className="h-full">
      <GlassCard className="overflow-hidden h-full flex flex-col relative group">
        {pkg.badge && (
          <span className="absolute top-4 right-4 z-10 bg-gradient-to-r from-gold to-gold-deep text-white text-[11px] font-bold px-3.5 py-1.5 rounded-full shadow-lg shadow-gold/40">
            {pkg.badge}
          </span>
        )}
        <Link to={`/paket/${pkg.slug}`} className="block relative overflow-hidden">
          <img src={pkg.image_url} alt={pkg.name} loading="lazy" className="w-full h-52 object-cover transition-transform duration-700 group-hover:scale-108" />
          <div className="absolute inset-0 img-overlay" />
          <div className="absolute bottom-3 left-4 text-white">
            <h3 className="font-display text-xl font-semibold img-text-shadow">{pkg.name}</h3>
            <span className="text-xs opacity-90 flex items-center gap-1 img-text-shadow"><Clock size={11} /> {pkg.duration_min} menit total</span>
          </div>
        </Link>
        <div className="p-5 flex flex-col flex-1">
          <ul className="space-y-1.5 text-[13px] text-plum-soft flex-1">
            {(pkg.items || []).slice(0, 4).map((it, i) => (
              <li key={i} className="flex gap-2"><Icon name="leaf" size={13} className="text-gold shrink-0 mt-0.5" />{it}</li>
            ))}
          </ul>
          <div className="flex items-end justify-between mt-4">
            <div>
              {pkg.original_price > pkg.price && (
                <span className="block text-xs text-plum-soft line-through">{formatRupiah(pkg.original_price)}</span>
              )}
              <span className="font-display text-xl font-bold text-gold-deep">{formatRupiah(pkg.price)}</span>
            </div>
            <Btn className="!min-h-[40px] !py-2 !px-4 !text-xs" shine
              onClick={() => navigate(`/booking?paket=${pkg.slug}`)}>
              Ambil Paket
            </Btn>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
}

// ================= Therapist Card =================
export function TherapistCard({ t }) {
  return (
    <GlassCard className="overflow-hidden text-center p-6 h-full">
      <div className="relative w-28 h-28 mx-auto mb-4">
        <div className="absolute -inset-1.5 rounded-full bg-gradient-to-br from-gold via-blush-deep to-sage opacity-70" />
        <img src={t.photo_url} alt={`Foto ${t.name}`} loading="lazy"
          className="relative w-28 h-28 rounded-full object-cover border-4 border-white/80" />
      </div>
      <h3 className="font-display text-lg font-semibold text-plum">{t.name}</h3>
      <p className="text-xs text-gold-deep font-semibold mt-0.5">{t.title}</p>
      <div className="flex items-center justify-center gap-1.5 mt-2 text-xs text-plum-soft">
        <Stars value={Math.round(Number(t.rating) || 5)} size={12} />
        <span className="font-semibold text-plum">{Number(t.rating).toFixed(1)}</span>
      </div>
      <p className="text-[13px] text-plum-soft mt-3 line-clamp-3">{t.bio}</p>
      <div className="flex flex-wrap justify-center gap-1.5 mt-3">
        {String(t.specializations || '').split(',').filter(Boolean).slice(0, 3).map((s) => (
          <span key={s} className="glass-chip rounded-full px-2.5 py-1 text-[10px] font-semibold text-plum">{s.trim()}</span>
        ))}
      </div>
    </GlassCard>
  );
}

// ================= FAQ Accordion =================
export function FaqAccordion({ items = [] }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="space-y-3">
      {items.map((f, i) => (
        <GlassCard key={f.id || i} className="overflow-hidden">
          <button
            onClick={() => setOpen(open === i ? -1 : i)}
            aria-expanded={open === i}
            className="w-full flex items-center justify-between gap-4 text-left px-5 py-4 cursor-pointer"
          >
            <span className="font-semibold text-[15px] text-plum">{f.question}</span>
            <span className={cn('w-8 h-8 rounded-full glass-chip flex items-center justify-center shrink-0 text-gold-deep transition-transform duration-300', open === i && 'rotate-180')}>
              <ChevronDown size={16} />
            </span>
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div
                initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="px-5 pb-5 text-sm text-plum-soft leading-relaxed">{f.answer}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </GlassCard>
      ))}
    </div>
  );
}

// ================= Map Embed =================
export function MapEmbed({ className = '', height = 340 }) {
  const { settings } = useSettings();
  const b = settings.business;
  return (
    <div className={cn('relative rounded-[24px] overflow-hidden glass p-2', className)}>
      <iframe
        title={`Peta lokasi ${b.name}`}
        src={b.maps_embed}
        width="100%" height={height}
        style={{ border: 0, borderRadius: 18 }}
        loading="lazy" referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      <div className="absolute bottom-5 left-5 right-5 sm:right-auto glass-strong rounded-2xl p-3.5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-plum text-white flex items-center justify-center shrink-0">
          <MapPin size={18} />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold text-plum truncate">{b.address}, {b.city}</p>
          <div className="flex gap-2 mt-1">
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}`} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-gold-deep hover:underline">
              <Navigation size={11} /> Petunjuk Arah
            </a>
            <button
              onClick={() => {
                const url = `https://www.google.com/maps?q=${b.lat},${b.lng}`;
                if (navigator.share) navigator.share({ title: b.name, url });
                else { navigator.clipboard?.writeText(url); alert('Link lokasi disalin!'); }
              }}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-sage-deep hover:underline cursor-pointer"
            >
              <Share2 size={11} /> Bagikan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ================= Stats strip =================
export function StatsStrip({ stats }) {
  const items = stats || [
    { value: 4800, suffix: '+', label: 'Pelanggan Bahagia' },
    { value: 12500, suffix: '+', label: 'Treatment Selesai' },
    { value: 9, suffix: ' thn', label: 'Pengalaman' },
    { value: 4.9, suffix: '/5', label: 'Rating Google', decimals: 1 },
  ];
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map((s, i) => (
        <GlassCard key={i} className="p-5 text-center">
          <p className="font-display text-3xl md:text-4xl font-bold text-plum">
            <CountUp end={s.value} suffix={s.suffix} decimals={s.decimals || 0} />
          </p>
          <p className="text-xs font-semibold text-plum-soft mt-1 uppercase tracking-wider">{s.label}</p>
        </GlassCard>
      ))}
    </div>
  );
}

// ================= Preloader =================
export function Preloader() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setDone(true), 1100);
    return () => clearTimeout(t);
  }, []);
  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          exit={{ opacity: 0, scale: 1.06 }} transition={{ duration: 0.5 }}
          className="fixed inset-0 z-[120] mesh-bg flex flex-col items-center justify-center"
        >
          <motion.img
            src="/favicon.svg" alt="Logo spa"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', damping: 14 }}
            className="w-20 h-20 drop-shadow-xl"
          />
          <motion.p
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="font-display text-2xl font-semibold text-plum mt-4"
          >
            Serenity Spa
          </motion.p>
          <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.9, ease: 'easeInOut' }}
            className="mt-4 h-[3px] w-36 rounded-full bg-gradient-to-r from-gold to-blush-deep origin-left" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ================= Lightbox =================
export function Lightbox({ items = [], index, onClose, onNav }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNav(1);
      if (e.key === 'ArrowLeft') onNav(-1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose, onNav]);
  if (index == null || !items[index]) return null;
  const it = items[index];
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[90] bg-plum-deep/85 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}>
      <motion.img
        key={it.image_url}
        initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        src={it.image_url} alt={it.title}
        className="max-h-[80vh] max-w-full rounded-2xl shadow-2xl object-contain"
        onClick={(e) => e.stopPropagation()}
      />
      <p className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/90 text-sm font-medium glass-dark px-5 py-2 rounded-full">
        {it.title} • {index + 1}/{items.length}
      </p>
      <button onClick={(e) => { e.stopPropagation(); onNav(-1); }} aria-label="Sebelumnya"
        className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full glass-dark text-white flex items-center justify-center hover:scale-110 transition-transform cursor-pointer">
        <ChevronRight size={20} className="rotate-180" />
      </button>
      <button onClick={(e) => { e.stopPropagation(); onNav(1); }} aria-label="Berikutnya"
        className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full glass-dark text-white flex items-center justify-center hover:scale-110 transition-transform cursor-pointer">
        <ChevronRight size={20} />
      </button>
      <button onClick={onClose} aria-label="Tutup galeri"
        className="absolute top-5 right-5 w-11 h-11 rounded-full glass-dark text-white flex items-center justify-center hover:scale-110 transition-transform cursor-pointer">
        <X size={20} />
      </button>
    </motion.div>
  );
}
