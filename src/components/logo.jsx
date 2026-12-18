// ============================================================
// Logo SVG custom Serenity Spa (teratai 5 kelopak, garis halus)
// Varian: 'icon' | 'horizontal' | 'stack'  +  tone: 'normal' | 'white' | 'mono'
// ============================================================
import { Link } from 'react-router-dom';
import { cn } from '../lib/api';
import { useSettings } from '../context/SettingsContext';

// ---------- Mark (ikon teratai di kotak membulat) ----------
export function LogoMark({ size = 40, tone = 'normal', className = '', idSuffix = 'm' }) {
  const plum = tone === 'mono' ? 'currentColor' : '#4A2C3F';
  const gold = tone === 'white' ? '#FFFFFF' : tone === 'mono' ? 'currentColor' : '#C9A66B';
  const goldDeep = tone === 'white' ? '#FFFFFF' : tone === 'mono' ? 'currentColor' : '#A9824B';
  const uid = `lt-${tone}-${idSuffix}`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={gold} />
          <stop offset="100%" stopColor={goldDeep} />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="58" height="58" rx="17" fill={plum} />
      <rect x="3" y="3" width="58" height="58" rx="17" fill="none" stroke={gold} strokeOpacity={tone === 'normal' ? 0.45 : 0.35} strokeWidth="1.4" />
      {/* Kelopak tengah */}
      <path d="M32 13.5c4.1 5.3 6.1 10.1 6.1 14.2 0 5.5-2.8 9.6-6.1 9.6s-6.1-4.1-6.1-9.6c0-4.1 2-8.9 6.1-14.2z" fill={`url(#${uid})`} />
      {/* Kelopak kiri & kanan */}
      <path d="M18.2 24.2c6 1.4 10.3 3.9 12.9 7.4 3.3 4.5 3.2 9.3.7 11.4-2.6 2.1-7.5.7-10.8-3.7-2.6-3.5-3.3-8.4-2.8-15.1z" fill={`url(#${uid})`} fillOpacity="0.88" />
      <path d="M45.8 24.2c.5 6.7-.2 11.6-2.8 15.1-3.3 4.4-8.2 5.8-10.8 3.7-2.5-2.1-2.6-6.9.7-11.4 2.6-3.5 6.9-6 12.9-7.4z" fill={`url(#${uid})`} fillOpacity="0.88" />
      {/* Kelopak luar kiri & kanan */}
      <path d="M12.6 34.4c5.2.6 9.4 2.2 12.3 4.8 3.7 3.3 4.4 7.6 2.3 9.4-2.2 1.9-6.6.9-10.1-2.3-3-2.7-4.6-6.7-4.5-11.9z" fill={`url(#${uid})`} fillOpacity="0.7" />
      <path d="M51.4 34.4c.1 5.2-1.5 9.2-4.5 11.9-3.5 3.2-7.9 4.2-10.1 2.3-2.1-1.8-1.4-6.1 2.3-9.4 2.9-2.6 7.1-4.2 12.3-4.8z" fill={`url(#${uid})`} fillOpacity="0.7" />
      {/* Garis air */}
      <path d="M21 51.5c3.3 2 6.9 3 11 3s7.7-1 11-3" stroke={gold} strokeOpacity="0.85" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

// ---------- Logo lengkap ----------
export function Logo({ size = 'md', light = false, tone, as = 'link', className }) {
  const { settings } = useSettings();
  const resolvedTone = tone || (light ? 'white' : 'normal');
  const iconSize = size === 'lg' ? 46 : size === 'sm' ? 34 : 40;
  const titleCls = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-xl';
  const mark = <LogoMark size={iconSize} tone={resolvedTone} idSuffix={size} className="shrink-0 drop-shadow-lg drop-shadow-gold/20" />;

  const inner = (
    <>
      {mark}
      <span className={cn('font-display font-bold leading-tight', titleCls, tone === 'mono' ? 'text-current' : light || tone === 'white' ? 'text-white' : 'text-plum')}>
        {settings.business.name}
        <span className={cn(
          'block text-[9px] font-body font-semibold tracking-[0.28em] uppercase mt-0.5',
          tone === 'mono' ? 'text-current opacity-70' : light || tone === 'white' ? 'text-white/70' : 'text-gold-deep'
        )}>
          Premium Spa
        </span>
      </span>
    </>
  );

  const cls = cn('inline-flex items-center gap-2.5 group cursor-pointer', className);
  if (as !== 'link') return <span className={cls}>{inner}</span>;
  return (
    <Link to="/" className={cls} aria-label={`Beranda ${settings.business.name}`}>
      {inner}
    </Link>
  );
}
