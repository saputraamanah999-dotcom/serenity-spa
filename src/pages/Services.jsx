import React, { useState, useEffect, useMemo } from 'react';
import { Search, ArrowDownUp } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { api, applySeo, cn, SERVICE_CATEGORIES } from '../lib/api';
import { useSettings } from '../context/SettingsContext';
import { CardSkeleton, EmptyState, inputCls } from '../components/glass';
import { PageHero, Breadcrumb, ServiceCard } from '../components/public';
import Icon from '../components/icons';

export default function Services() {
  const { settings } = useSettings();
  const [services, setServices] = useState(null);
  const [category, setCategory] = useState('Semua');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('populer');
  const [params] = useSearchParams();

  useEffect(() => {
    applySeo({
      title: `Layanan & Harga — ${settings.business.name}`,
      description: `Daftar lengkap layanan spa di ${settings.business.city}: massage, facial, body scrub, creambath, pijat bayi, prenatal & couple spa beserta harga dan durasi.`,
      keywords: 'harga spa, layanan spa, massage, facial, body scrub, prenatal massage',
    });
  }, [settings]);

  useEffect(() => {
    api.get('/api/services').then(setServices).catch(() => setServices([]));
  }, []);

  useEffect(() => {
    const q = params.get('kategori');
    if (q) setCategory(q);
  }, [params]);

  const categories = useMemo(() => {
    const set = new Set((services || []).map((s) => s.category));
    return ['Semua', ...SERVICE_CATEGORIES.filter((c) => set.has(c)), ...[...set].filter((c) => !SERVICE_CATEGORIES.includes(c))];
  }, [services]);

  const filtered = useMemo(() => {
    let list = services || [];
    if (category !== 'Semua') list = list.filter((s) => s.category === category);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((s) => s.name.toLowerCase().includes(q) || s.description?.toLowerCase().includes(q));
    }
    if (sort === 'termurah') list = [...list].sort((a, b) => a.price - b.price);
    else if (sort === 'termahal') list = [...list].sort((a, b) => b.price - a.price);
    else if (sort === 'terlama') list = [...list].sort((a, b) => b.duration_min - a.duration_min);
    else list = [...list].sort((a, b) => (b.reviews_count || 0) - (a.reviews_count || 0));
    return list;
  }, [services, category, query, sort]);

  return (
    <div>
      <PageHero title="Layanan Kami" subtitle="Pilih perawatan yang paling Bunda butuhkan hari ini — semua dengan harga transparan." />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-10">
        <Breadcrumb items={[{ label: 'Layanan' }]} />

        {/* Filter bar */}
        <div className="glass-strong rounded-[24px] p-4 mb-8 flex flex-col md:flex-row gap-3 md:items-center sticky top-[76px] z-30">
          <div className="relative flex-1">
            <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-plum-soft/60" />
            <input
              value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari layanan... (mis: prenatal)"
              aria-label="Cari layanan"
              className={cn(inputCls, 'pl-11 !rounded-full')}
            />
          </div>
          <div className="flex items-center gap-2">
            <ArrowDownUp size={15} className="text-plum-soft shrink-0" />
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Urutkan"
              className={cn(inputCls, '!rounded-full !min-h-[44px] !py-2 text-sm cursor-pointer')}>
              <option value="populer">Paling Populer</option>
              <option value="termurah">Harga Terendah</option>
              <option value="termahal">Harga Tertinggi</option>
              <option value="terlama">Durasi Terlama</option>
            </select>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-3 mb-6 -mx-4 px-4">
          {categories.map((c) => (
            <button
              key={c} onClick={() => setCategory(c)}
              className={cn(
                'shrink-0 rounded-full px-4.5 px-5 py-2.5 text-sm font-semibold transition-all cursor-pointer min-h-[44px]',
                category === c ? 'bg-plum text-white shadow-lg shadow-plum/25' : 'glass-chip text-plum-soft hover:text-plum hover:bg-white/70'
              )}
            >
              {c}
            </button>
          ))}
        </div>

        {services === null ? <CardSkeleton count={6} /> : filtered.length === 0 ? (
          <EmptyState icon={(p) => <Icon name="lotus" {...p} />} title="Tidak ditemukan" desc="Coba kata kunci atau kategori lain, ya Bunda." />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((s) => <ServiceCard key={s.id} service={s} />)}
          </div>
        )}
      </div>
    </div>
  );
}
