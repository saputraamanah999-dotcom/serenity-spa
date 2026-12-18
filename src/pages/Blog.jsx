import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api, applySeo, formatDateLong } from '../lib/api';
import { useSettings } from '../context/SettingsContext';
import { GlassCard, CardSkeleton, EmptyState, Reveal } from '../components/glass';
import { PageHero, Breadcrumb } from '../components/public';
import { BookOpen, ArrowRight } from 'lucide-react';

export default function Blog() {
  const { settings } = useSettings();
  const [posts, setPosts] = useState(null);

  useEffect(() => {
    applySeo({
      title: `Blog & Tips Kesehatan — ${settings.business.name}`,
      description: `Artikel seputar kesehatan, kecantikan, dan self-care untuk Bunda dari tim ${settings.business.name}.`,
    });
    api.get('/api/blog').then(setPosts).catch(() => setPosts([]));
  }, [settings]);

  return (
    <div>
      <PageHero title="Blog & Tips" subtitle="Panduan perawatan diri yang hangat dan terpercaya, ditulis oleh tim kami." />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-10">
        <Breadcrumb items={[{ label: 'Blog' }]} />
        {posts === null ? <CardSkeleton count={3} /> : posts.length === 0 ? (
          <EmptyState icon={BookOpen} title="Belum ada artikel" desc="Artikel perawatan akan segera hadir." />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 0.07}>
                <Link to={`/blog/${p.slug}`}>
                  <GlassCard className="overflow-hidden group h-full flex flex-col hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300">
                    <div className="relative overflow-hidden">
                      <img src={p.image_url} alt={p.title} loading="lazy" className="w-full h-48 object-cover group-hover:scale-108 transition-transform duration-700" />
                      <span className="absolute top-3 left-3 glass-strong rounded-full px-3 py-1 text-[11px] font-bold text-gold-deep">{p.category}</span>
                    </div>
                    <div className="p-5 flex flex-col flex-1">
                      <h2 className="font-display text-lg font-semibold text-plum leading-snug group-hover:text-gold-deep transition-colors line-clamp-2">{p.title}</h2>
                      <p className="text-[13px] text-plum-soft mt-2 line-clamp-3 flex-1">{p.excerpt}</p>
                      <div className="flex items-center justify-between mt-4 text-[11px] text-plum-soft">
                        <span>{formatDateLong(p.created_at)} • {p.author}</span>
                        <ArrowRight size={14} className="text-gold group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </GlassCard>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
