import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, X, Loader2, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { cn } from '../lib/api';

// ---------- Spinner ----------
export function Spinner({ className = '' }) {
  return <Loader2 size={22} className={cn('animate-spin text-gold', className)} />;
}

export function LoadingScreen({ label = 'Memuat...' }) {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3">
      <Spinner className="!w-8 !h-8" />
      <p className="text-sm text-plum-soft">{label}</p>
    </div>
  );
}

// ---------- Button ----------
const btnVariants = {
  gold: 'bg-gradient-to-r from-gold to-gold-deep text-white shadow-lg shadow-gold/30 hover:shadow-xl hover:shadow-gold/40 hover:-translate-y-0.5',
  plum: 'bg-plum text-white hover:bg-plum-deep shadow-lg shadow-plum/25 hover:-translate-y-0.5',
  sage: 'bg-sage-deep text-white hover:bg-sage shadow-md hover:-translate-y-0.5',
  glass: 'glass-strong text-plum hover:bg-white/80 hover:-translate-y-0.5',
  outline: 'border-2 border-gold/60 text-gold-deep hover:bg-gold hover:text-white',
  ghost: 'text-plum-soft hover:bg-white/50',
  danger: 'bg-rose-500 text-white hover:bg-rose-600 shadow-md',
  admin: 'bg-admin-primary text-white hover:bg-indigo-600 shadow-md shadow-indigo-200',
};

export function Btn({ variant = 'gold', className = '', shine = false, children, ...props }) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 min-h-[48px] font-semibold text-sm transition-all duration-300 active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
        btnVariants[variant],
        shine && 'btn-shine',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

// ---------- Glass Card ----------
export function GlassCard({ className = '', strong = false, children, ...props }) {
  return (
    <div className={cn(strong ? 'glass-strong' : 'glass', 'rounded-[24px]', className)} {...props}>
      {children}
    </div>
  );
}

// ---------- Badge ----------
export function Badge({ className = '', children }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold glass-chip text-plum', className)}>
      {children}
    </span>
  );
}

// ---------- Section Heading ----------
export function SectionHeading({ eyebrow, title, subtitle, center = true, light = false }) {
  return (
    <Reveal className={cn('mb-10 md:mb-14', center && 'text-center')}>
      {eyebrow && (
        <span className={cn('inline-block text-xs font-bold tracking-[0.25em] uppercase mb-3 px-4 py-1.5 rounded-full glass-chip', light ? 'text-gold-soft' : 'text-gold-deep')}>
          {eyebrow}
        </span>
      )}
      <h2 className={cn('font-display text-3xl md:text-[2.6rem] leading-tight font-semibold', light ? 'text-white' : 'text-plum')}>
        {title}
      </h2>
      {subtitle && <p className={cn('mt-3 max-w-2xl text-[15px] leading-relaxed', center && 'mx-auto', light ? 'text-white/75' : 'text-plum-soft')}>
        {subtitle}
      </p>}
    </Reveal>
  );
}

// ---------- Reveal on scroll ----------
export function Reveal({ children, delay = 0, y = 28, className = '' }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

// ---------- Stars ----------
export function Stars({ value = 5, size = 15, editable = false, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="inline-flex items-center gap-0.5" role={editable ? 'radiogroup' : undefined} aria-label={`Rating ${value} dari 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type={editable ? 'button' : undefined}
          tabIndex={editable ? 0 : -1}
          className={cn(editable && 'cursor-pointer p-0.5', !editable && 'pointer-events-none')}
          onMouseEnter={() => editable && setHover(i)}
          onMouseLeave={() => editable && setHover(0)}
          onClick={() => editable && onChange?.(i)}
          aria-label={editable ? `Beri ${i} bintang` : undefined}
        >
          <Star
            size={size}
            className={cn(
              'transition-colors',
              (hover || value) >= i ? 'fill-gold text-gold' : 'fill-plum/10 text-plum/20'
            )}
          />
        </button>
      ))}
    </div>
  );
}

// ---------- CountUp ----------
export function CountUp({ end = 0, duration = 1600, suffix = '', prefix = '', decimals = 0 }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !started.current) {
        started.current = true;
        const t0 = performance.now();
        const tick = (now) => {
          const p = Math.min((now - t0) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          setVal(end * eased);
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }, { threshold: 0.4 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [end, duration]);

  return (
    <span ref={ref}>
      {prefix}{val.toLocaleString('id-ID', { maximumFractionDigits: decimals, minimumFractionDigits: decimals })}{suffix}
    </span>
  );
}

// ---------- 3D Tilt wrapper ----------
export function Tilt({ children, className = '', max = 8 }) {
  const ref = useRef(null);
  const [style, setStyle] = useState({});

  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setStyle({
      transform: `perspective(900px) rotateY(${px * max}deg) rotateX(${-py * max}deg) translateY(-4px)`,
      transition: 'transform 0.12s ease-out',
    });
  };
  const onLeave = () => setStyle({ transform: 'perspective(900px) rotateY(0) rotateX(0)', transition: 'transform 0.5s ease' });

  return (
    <div ref={ref} className={className} style={style} onMouseMove={onMove} onMouseLeave={onLeave}>
      {children}
    </div>
  );
}

// ---------- Modal ----------
export function Modal({ open, onClose, title, children, wide = false }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    if (open) {
      document.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-6"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-plum-deep/45 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.97 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            className={cn(
              'relative glass-strong rounded-t-[28px] sm:rounded-[28px] w-full max-h-[92vh] overflow-y-auto',
              wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'
            )}
            role="dialog" aria-modal="true"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 glass-strong border-b border-white/60 rounded-t-[28px]">
              <h3 className="font-display text-xl font-semibold text-plum">{title}</h3>
              <button onClick={onClose} aria-label="Tutup" className="p-2 rounded-full hover:bg-plum/10 text-plum transition-colors cursor-pointer">
                <X size={19} />
              </button>
            </div>
            <div className="p-6">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ---------- Toast ----------
const ToastContext = createContext({ toast: () => {} });
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);

  const icons = {
    success: <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />,
    error: <AlertCircle size={18} className="text-rose-500 shrink-0" />,
    info: <Info size={18} className="text-blue-500 shrink-0" />,
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="toast-stack fixed left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 w-[92%] max-w-sm pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.95 }}
              transition={{ type: 'spring', damping: 22, stiffness: 320 }}
              className="glass-strong rounded-2xl px-4 py-3 flex items-center gap-3 text-sm text-plum shadow-xl pointer-events-auto"
            >
              {icons[t.type]}
              <span>{t.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

// ---------- Form fields ----------
export function Field({ label, error, required, children, hint }) {
  return (
    <label className="block">
      {label && (
        <span className="block text-sm font-semibold text-plum mb-1.5">
          {label} {required && <span className="text-rose-500">*</span>}
        </span>
      )}
      {children}
      {hint && !error && <span className="block text-xs text-plum-soft/80 mt-1">{hint}</span>}
      {error && <span className="block text-xs text-rose-500 mt-1 font-medium">{error}</span>}
    </label>
  );
}

export const inputCls =
  'w-full rounded-2xl border border-white/70 bg-white/60 backdrop-blur px-4 py-3 min-h-[48px] text-[15px] text-plum placeholder:text-plum-soft/50 outline-none focus:border-gold focus:ring-2 focus:ring-gold/25 transition-all';

export const adminInputCls =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/20 transition-all';

// ---------- Empty state ----------
export function EmptyState({ icon: Icon, title, desc, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center px-6">
      {Icon && <div className="w-16 h-16 rounded-full glass flex items-center justify-center mb-4"><Icon size={26} className="text-gold" /></div>}
      <h3 className="font-display text-xl font-semibold text-plum">{title}</h3>
      {desc && <p className="text-sm text-plum-soft mt-2 max-w-sm">{desc}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

// ---------- Skeletons ----------
export function CardSkeleton({ count = 3 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="glass rounded-[24px] p-4">
          <div className="skeleton h-44 mb-4" />
          <div className="skeleton h-5 w-3/4 mb-2" />
          <div className="skeleton h-4 w-1/2" />
        </div>
      ))}
    </div>
  );
}
