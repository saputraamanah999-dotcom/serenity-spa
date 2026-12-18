import React, { useState, useEffect } from 'react';
import { api, applySeo, DAY_NAMES } from '../lib/api';
import { useSettings } from '../context/SettingsContext';
import { CardSkeleton, EmptyState, Reveal } from '../components/glass';
import { PageHero, Breadcrumb, TherapistCard } from '../components/public';
import { Users } from 'lucide-react';

export default function Therapists() {
  const { settings } = useSettings();
  const [therapists, setTherapists] = useState(null);

  useEffect(() => {
    applySeo({
      title: `Terapis Profesional — ${settings.business.name}`,
      description: `Kenali tim terapis bersertifikat ${settings.business.name}: spesialisasi massage, prenatal, pijat bayi, dan perawatan kecantikan.`,
    });
    api.get('/api/therapists').then(setTherapists).catch(() => setTherapists([]));
  }, [settings]);

  return (
    <div>
      <PageHero title="Tim Terapis Kami" subtitle="Terapis wanita bersertifikat yang berpengalaman dan penuh perhatian — Bunda bisa memilih terapis favorit saat booking." />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-10">
        <Breadcrumb items={[{ label: 'Terapis' }]} />
        {therapists === null ? <CardSkeleton count={4} /> : therapists.length === 0 ? (
          <EmptyState icon={Users} title="Data terapis belum tersedia" />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {therapists.map((t, i) => (
              <Reveal key={t.id} delay={i * 0.06}>
                <div>
                  <TherapistCard t={t} />
                  {Array.isArray(t.therapist_schedules) && t.therapist_schedules.length > 0 && (
                    <p className="text-center text-[11px] text-plum-soft mt-2.5">
                      Praktik: {[...new Set(t.therapist_schedules.map((s) => DAY_NAMES[s.day_of_week]))].join(', ')}
                    </p>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
