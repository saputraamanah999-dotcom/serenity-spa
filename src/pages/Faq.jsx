import React, { useState, useEffect, useMemo } from 'react';
import { api, applySeo, cn, waLink } from '../lib/api';
import { useSettings } from '../context/SettingsContext';
import { CardSkeleton, EmptyState, Btn } from '../components/glass';
import { PageHero, Breadcrumb, FaqAccordion } from '../components/public';
import { HelpCircle, MessageCircle } from 'lucide-react';

export default function Faq() {
  const { settings } = useSettings();
  const [faqs, setFaqs] = useState(null);
  const [cat, setCat] = useState('Semua');

  useEffect(() => {
    applySeo({
      title: `FAQ — Pertanyaan Seputar ${settings.business.name}`,
      description: `Jawaban pertanyaan umum: harga spa, keamanan untuk ibu hamil, cara booking, pembayaran, dan kebijakan pembatalan di ${settings.business.name}.`,
    });
    api.get('/api/faqs').then((d) => {
      setFaqs(d);
      // JSON-LD FAQPage untuk featured snippet / AEO
      const ld = {
        '@context': 'https://schema.org', '@type': 'FAQPage',
        mainEntity: d.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
      };
      let s = document.getElementById('ld-json-faq');
      if (!s) { s = document.createElement('script'); s.type = 'application/ld+json'; s.id = 'ld-json-faq'; document.head.appendChild(s); }
      s.textContent = JSON.stringify(ld);
    }).catch(() => setFaqs([]));
  }, [settings]);

  const cats = useMemo(() => ['Semua', ...new Set((faqs || []).map((f) => f.category))], [faqs]);
  const filtered = cat === 'Semua' ? (faqs || []) : (faqs || []).filter((f) => f.category === cat);

  return (
    <div>
      <PageHero title="Pertanyaan Umum" subtitle="Semua yang perlu Bunda tahu sebelum berkunjung." />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
        <Breadcrumb items={[{ label: 'FAQ' }]} />
        <div className="flex gap-2 overflow-x-auto pb-3 mb-6 -mx-4 px-4">
          {cats.map((c) => (
            <button key={c} onClick={() => setCat(c)}
              className={cn('shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition-all cursor-pointer min-h-[44px]',
                cat === c ? 'bg-plum text-white shadow-lg' : 'glass-chip text-plum-soft hover:text-plum')}>
              {c}
            </button>
          ))}
        </div>
        {faqs === null ? <CardSkeleton count={3} /> : filtered.length === 0 ? (
          <EmptyState icon={HelpCircle} title="Belum ada FAQ" />
        ) : (
          <FaqAccordion items={filtered} />
        )}
        <div className="glass rounded-[24px] p-6 mt-10 text-center">
          <p className="font-display text-lg font-semibold text-plum">Masih ada yang ingin ditanyakan?</p>
          <p className="text-sm text-plum-soft mt-1">Tim kami siap membantu dengan ramah.</p>
          <a href={waLink(settings.business.whatsapp, `Halo ${settings.business.name}, saya punya pertanyaan.`)} target="_blank" rel="noreferrer">
            <Btn variant="plum" className="mt-4"><MessageCircle size={16} /> Chat WhatsApp</Btn>
          </a>
        </div>
      </div>
    </div>
  );
}
