import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api, applySeo, formatDateLong } from '../lib/api';
import { useSettings } from '../context/SettingsContext';
import { GlassCard, Btn, CardSkeleton, EmptyState, Reveal, useToast } from '../components/glass';
import { PageHero, Breadcrumb } from '../components/public';
import { Tag, Copy, CalendarHeart, TicketPercent } from 'lucide-react';

export default function Promo() {
  const { settings } = useSettings();
  const { toast } = useToast();
  const [promos, setPromos] = useState(null);
  const [vouchers, setVouchers] = useState(null);

  useEffect(() => {
    applySeo({
      title: `Promo & Voucher — ${settings.business.name}`,
      description: `Promo dan kode voucher diskon spa terbaru di ${settings.business.name} ${settings.business.city}. Hemat untuk treatment favorit Bunda.`,
    });
    api.get('/api/promos').then(setPromos).catch(() => setPromos([]));
    api.get('/api/vouchers').then(setVouchers).catch(() => setVouchers([]));
  }, [settings]);

  const copy = (code) => {
    navigator.clipboard?.writeText(code);
    toast(`Kode ${code} disalin!`);
  };

  return (
    <div>
      <PageHero title="Promo & Voucher" subtitle="Penawaran terbaik bulan ini — jangan sampai terlewat, Bunda." />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-10">
        <Breadcrumb items={[{ label: 'Promo' }]} />

        {promos === null ? <CardSkeleton count={3} /> : promos.length === 0 ? (
          <EmptyState icon={Tag} title="Belum ada promo aktif" desc="Ikuti Instagram kami untuk info promo terbaru." />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {promos.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.07}>
                <GlassCard className="overflow-hidden h-full flex flex-col group">
                  <div className="relative overflow-hidden">
                    <img src={p.image_url} alt={p.title} loading="lazy" className="w-full h-44 object-cover group-hover:scale-108 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-plum/60 to-transparent" />
                    {p.valid_until && (
                      <span className="absolute bottom-3 left-3 glass-strong rounded-full px-3 py-1 text-[11px] font-bold text-plum">
                        s.d. {formatDateLong(p.valid_until)}
                      </span>
                    )}
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <h2 className="font-display text-lg font-semibold text-plum">{p.title}</h2>
                    <p className="text-[13px] text-plum-soft mt-2 flex-1">{p.description}</p>
                    <div className="flex items-center gap-2 mt-4">
                      {p.code && (
                        <button onClick={() => copy(p.code)}
                          className="flex-1 flex items-center justify-center gap-2 border-2 border-dashed border-gold/60 rounded-xl px-3 py-2.5 text-sm font-mono font-bold text-gold-deep hover:bg-gold/10 transition-colors cursor-pointer">
                          {p.code} <Copy size={13} />
                        </button>
                      )}
                      <Link to="/booking">
                        <Btn className="!min-h-[42px] !py-2 !px-4 !text-xs" shine><CalendarHeart size={14} /> Pakai</Btn>
                      </Link>
                    </div>
                  </div>
                </GlassCard>
              </Reveal>
            ))}
          </div>
        )}

        {vouchers && vouchers.length > 0 && (
          <div className="mt-16">
            <Reveal>
              <h2 className="font-display text-2xl md:text-3xl font-semibold text-plum mb-6 text-center">Kode Voucher Aktif</h2>
            </Reveal>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
              {vouchers.map((v) => (
                <Reveal key={v.id}>
                  <GlassCard strong className="p-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-gold to-gold-deep text-white flex items-center justify-center shrink-0">
                      <TicketPercent size={22} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-mono font-bold text-plum tracking-widest">{v.code}</p>
                      <p className="text-[11px] text-plum-soft leading-snug">{v.description}</p>
                    </div>
                    <button onClick={() => copy(v.code)} aria-label={`Salin kode ${v.code}`}
                      className="w-9 h-9 rounded-full glass-chip flex items-center justify-center text-plum hover:bg-plum hover:text-white transition-colors cursor-pointer shrink-0">
                      <Copy size={14} />
                    </button>
                  </GlassCard>
                </Reveal>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
