import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { api, applySeo, cn } from '../lib/api';
import { useSettings } from '../context/SettingsContext';
import { CardSkeleton, EmptyState, Reveal } from '../components/glass';
import { PageHero, Breadcrumb, Lightbox } from '../components/public';
import { Images } from 'lucide-react';

export default function Gallery() {
  const { settings } = useSettings();
  const [items, setItems] = useState(null);
  const [filter, setFilter] = useState('Semua');
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    applySeo({
      title: `Galeri — ${settings.business.name}`,
      description: `Lihat suasana ruangan, fasilitas, dan momen perawatan di ${settings.business.name} ${settings.business.city}.`,
    });
    api.get('/api/gallery').then(setItems).catch(() => setItems([]));
  }, [settings]);

  const categories = ['Semua', ...new Set((items || []).map((g) => g.category))];
  const filtered = filter === 'Semua' ? (items || []) : (items || []).filter((g) => g.category === filter);

  return (
    <div>
      <PageHero title="Galeri" subtitle="Setiap sudut dirancang untuk membuat Bunda merasa pulang." />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-10">
        <Breadcrumb items={[{ label: 'Galeri' }]} />

        <div className="flex gap-2 overflow-x-auto pb-3 mb-6 -mx-4 px-4">
          {categories.map((c) => (
            <button key={c} onClick={() => setFilter(c)}
              className={cn('shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition-all cursor-pointer min-h-[44px]',
                filter === c ? 'bg-plum text-white shadow-lg' : 'glass-chip text-plum-soft hover:text-plum')}>
              {c}
            </button>
          ))}
        </div>

        {items === null ? <CardSkeleton count={6} /> : filtered.length === 0 ? (
          <EmptyState icon={Images} title="Belum ada foto" desc="Foto suasana spa akan segera hadir." />
        ) : (
          <div className="columns-2 md:columns-3 gap-4 [column-fill:balance]">
            {filtered.map((g, i) => (
              <Reveal key={g.id} delay={(i % 6) * 0.04} className="mb-4 break-inside-avoid">
                <button onClick={() => setLightbox(i)} className="block w-full glass p-1.5 rounded-[20px] group cursor-pointer">
                  <img src={g.image_url} alt={g.title} loading="lazy"
                    className="w-full rounded-[14px] object-cover group-hover:scale-[1.02] transition-transform duration-500" />
                  <p className="text-[11px] font-semibold text-plum-soft px-2 py-2 text-left">{g.title}</p>
                </button>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {lightbox !== null && (
          <Lightbox
            items={filtered}
            index={lightbox}
            onClose={() => setLightbox(null)}
            onNav={(d) => setLightbox((i) => (i + d + filtered.length) % filtered.length)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
