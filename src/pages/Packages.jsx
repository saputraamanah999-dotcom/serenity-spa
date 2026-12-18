import React, { useState, useEffect } from 'react';
import { api, applySeo } from '../lib/api';
import { useSettings } from '../context/SettingsContext';
import { CardSkeleton, EmptyState } from '../components/glass';
import { PageHero, Breadcrumb, PackageCard } from '../components/public';
import { Gift } from 'lucide-react';

export default function Packages() {
  const { settings } = useSettings();
  const [packages, setPackages] = useState(null);

  useEffect(() => {
    applySeo({
      title: `Paket Spa Hemat — ${settings.business.name}`,
      description: `Paket treatment spa hemat di ${settings.business.city}: bundling massage, facial & body scrub dengan harga spesial. Cocok untuk me-time atau hadiah.`,
    });
    api.get('/api/packages').then(setPackages).catch(() => setPackages([]));
  }, [settings]);

  return (
    <div>
      <PageHero title="Paket Treatment" subtitle="Rangkaian perawatan menyeluruh dengan harga lebih hemat — hadiah terbaik untuk diri sendiri atau orang tersayang." />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-10">
        <Breadcrumb items={[{ label: 'Paket' }]} />
        {packages === null ? <CardSkeleton count={3} /> : packages.length === 0 ? (
          <EmptyState icon={Gift} title="Belum ada paket aktif" desc="Paket promo akan segera hadir, Bunda." />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {packages.map((p) => <PackageCard key={p.id} pkg={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}
