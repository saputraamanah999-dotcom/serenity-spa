import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, Check, CalendarHeart } from 'lucide-react';
import Icon from '../components/icons';
import { api, applySeo, formatRupiah } from '../lib/api';
import { useSettings } from '../context/SettingsContext';
import { GlassCard, Btn, LoadingScreen, Badge } from '../components/glass';
import { Breadcrumb } from '../components/public';

export default function PackageDetail() {
  const { slug } = useParams();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get(`/api/packages?slug=${slug}`).then((p) => {
      setPkg(p);
      if (p) applySeo({ title: `${p.name} — ${settings.business.name}`, description: p.description?.slice(0, 155) });
    }).catch(() => {}).finally(() => setLoading(false));
  }, [slug, settings]);

  if (loading) return <LoadingScreen label="Memuat detail paket..." />;
  if (!pkg) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-semibold text-plum">Paket tidak ditemukan</h1>
        <Link to="/paket"><Btn className="mt-6">Kembali ke Paket</Btn></Link>
      </div>
    );
  }

  const hemat = (pkg.original_price || 0) - pkg.price;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-10">
      <Breadcrumb items={[{ label: 'Paket', to: '/paket' }, { label: pkg.name }]} />
      <div className="grid lg:grid-cols-2 gap-8 mt-2">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <GlassCard className="p-2.5 sticky top-24">
            <div className="relative">
              <img src={pkg.image_url} alt={pkg.name} className="w-full h-[420px] object-cover rounded-[18px]" />
              {pkg.badge && (
                <span className="absolute top-4 left-4 bg-gradient-to-r from-gold to-gold-deep text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-lg">
                  {pkg.badge}
                </span>
              )}
            </div>
          </GlassCard>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h1 className="font-display text-3xl md:text-[2.7rem] leading-tight font-semibold text-plum">{pkg.name}</h1>
          <p className="text-plum-soft mt-4 leading-relaxed">{pkg.description}</p>
          <div className="flex flex-wrap gap-3 mt-5">
            <Badge><Clock size={12} className="text-gold" /> {pkg.duration_min} menit total</Badge>
            <Badge><Icon name="lotus" size={12} className="text-gold" /> {(pkg.items || []).length} treatment</Badge>
          </div>

          <GlassCard strong className="mt-6 p-5">
            <p className="text-xs text-plum-soft mb-1">Harga paket</p>
            <div className="flex items-end gap-3 flex-wrap">
              <p className="font-display text-3xl font-bold text-gold-deep">{formatRupiah(pkg.price)}</p>
              {hemat > 0 && (
                <>
                  <p className="text-sm text-plum-soft line-through mb-1">{formatRupiah(pkg.original_price)}</p>
                  <span className="mb-1 bg-emerald-100 text-emerald-700 text-xs font-bold px-2.5 py-1 rounded-full">
                    Hemat {formatRupiah(hemat)}
                  </span>
                </>
              )}
            </div>
            <Btn shine className="w-full mt-4" onClick={() => navigate(`/booking?paket=${pkg.slug}`)}>
              <CalendarHeart size={17} /> Ambil Paket Ini
            </Btn>
          </GlassCard>

          <div className="mt-7">
            <h2 className="font-display text-xl font-semibold text-plum mb-3">Isi Paket</h2>
            <ul className="space-y-2.5">
              {(pkg.items || []).map((it, i) => (
                <li key={i} className="flex gap-3 glass rounded-2xl px-4 py-3.5 text-sm text-plum">
                  <span className="w-6 h-6 rounded-full bg-gradient-to-br from-gold to-gold-deep text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  {it}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 glass rounded-2xl p-4 flex gap-3 text-[13px] text-plum-soft">
            <Check size={16} className="text-sage-deep shrink-0 mt-0.5" />
            Paket dapat dijadwalkan dalam satu kunjungan. Terapis akan mengatur jeda istirahat antar treatment agar Bunda tetap nyaman.
          </div>
        </motion.div>
      </div>
    </div>
  );
}
