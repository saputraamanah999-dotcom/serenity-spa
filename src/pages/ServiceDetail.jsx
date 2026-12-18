import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, Share2, Check, CalendarHeart, AlertTriangle, Leaf, ChevronRight } from 'lucide-react';
import { api, applySeo, formatRupiah, waLink } from '../lib/api';
import { useSettings } from '../context/SettingsContext';
import { GlassCard, Btn, Stars, LoadingScreen, Reveal, Badge } from '../components/glass';
import { Breadcrumb, ServiceCard, FaqAccordion } from '../components/public';

export default function ServiceDetail() {
  const { slug } = useParams();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [others, setOthers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get(`/api/services?slug=${slug}`),
      api.get('/api/services'),
    ]).then(([svc, all]) => {
      setService(svc);
      setOthers(all.filter((s) => s.slug !== slug && s.category === svc?.category).slice(0, 3));
      if (svc) {
        applySeo({
          title: `${svc.name} — ${settings.business.name}`,
          description: svc.description?.slice(0, 155),
          keywords: `${svc.name.toLowerCase()}, ${svc.category?.toLowerCase()} ${settings.business.city.toLowerCase()}, spa ${settings.business.city.toLowerCase()}`,
        });
      }
    }).catch(() => {}).finally(() => setLoading(false));
  }, [slug, settings]);

  if (loading) return <LoadingScreen label="Memuat detail layanan..." />;
  if (!service) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-semibold text-plum">Layanan tidak ditemukan</h1>
        <p className="text-plum-soft mt-3">Mungkin layanan sudah tidak tersedia.</p>
        <Link to="/layanan"><Btn className="mt-6">Kembali ke Layanan</Btn></Link>
      </div>
    );
  }

  const benefits = String(service.benefits || '').split('\n').filter(Boolean);
  const shareUrl = window.location.href;

  const share = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: service.name, text: service.description, url: shareUrl }); } catch {}
    } else {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const faqs = [
    { question: `Berapa lama treatment ${service.name}?`, answer: `Durasi standar ${service.duration_min} menit, sudah termasuk konsultasi singkat dan waktu beristirahat dengan teh hangat setelah treatment.` },
    { question: 'Apakah perlu booking dulu?', answer: 'Sangat disarankan booking agar slot Bunda terjamin. Walk-in kami terima bila ada slot kosong, namun di akhir pekan biasanya penuh.' },
    { question: 'Apakah aman untuk ibu hamil?', answer: service.category === 'Mom & Baby' ? 'Ya, treatment ini memang dirancang khusus untuk ibu hamil (trimester 2–3) oleh terapis bersertifikat prenatal.' : 'Untuk Bunda yang sedang hamil, kami sarankan memilih Prenatal Massage yang memang diformulasikan khusus. Konsultasikan dulu dengan kami via WhatsApp.' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-10">
      <Breadcrumb items={[{ label: 'Layanan', to: '/layanan' }, { label: service.name }]} />

      <div className="grid lg:grid-cols-2 gap-8 mt-2">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <GlassCard className="p-2.5 sticky top-24">
            <div className="relative">
              <img src={service.image_url} alt={service.name} className="w-full h-[420px] object-cover rounded-[18px]" />
              <span className="absolute top-4 left-4 glass-strong rounded-full px-4 py-1.5 text-xs font-bold text-plum">{service.category}</span>
              <button onClick={share} aria-label="Bagikan layanan"
                className="absolute top-4 right-4 w-10 h-10 glass-strong rounded-full flex items-center justify-center text-plum hover:scale-110 transition-transform cursor-pointer">
                {copied ? <Check size={16} className="text-emerald-600" /> : <Share2 size={16} />}
              </button>
            </div>
          </GlassCard>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="flex items-center gap-2 text-xs text-plum-soft">
            <Stars value={Math.round(Number(service.rating) || 5)} />
            <span className="font-bold text-plum text-sm">{Number(service.rating).toFixed(1)}</span>
            <span>• {service.reviews_count || 0} ulasan</span>
          </div>
          <h1 className="font-display text-3xl md:text-[2.7rem] leading-tight font-semibold text-plum mt-3">{service.name}</h1>
          <p className="text-plum-soft mt-4 leading-relaxed">{service.description}</p>

          <div className="flex flex-wrap gap-3 mt-6">
            <Badge><Clock size={12} className="text-gold" /> {service.duration_min} menit</Badge>
            <Badge><Leaf size={12} className="text-sage-deep" /> Bahan alami</Badge>
          </div>

          <GlassCard strong className="mt-6 p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-plum-soft">Harga per sesi</p>
              <p className="font-display text-3xl font-bold text-gold-deep">{formatRupiah(service.price)}</p>
            </div>
            <Btn shine className="!px-7" onClick={() => navigate(`/booking?layanan=${service.slug}`)}>
              <CalendarHeart size={17} /> Booking
            </Btn>
          </GlassCard>

          {benefits.length > 0 && (
            <div className="mt-7">
              <h2 className="font-display text-xl font-semibold text-plum mb-3">Manfaat untuk Bunda</h2>
              <ul className="space-y-2.5">
                {benefits.map((bf, i) => (
                  <li key={i} className="flex gap-3 glass rounded-2xl px-4 py-3 text-sm text-plum">
                    <Check size={16} className="text-sage-deep shrink-0 mt-0.5" /> {bf}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <GlassCard className="mt-6 p-4.5 p-5 flex gap-3 border-l-4 !border-l-amber-300">
            <AlertTriangle size={18} className="text-amber-500 shrink-0 mt-0.5" />
            <p className="text-[13px] text-plum-soft leading-relaxed">
              <b className="text-plum">Catatan:</b> Mohon informasikan kondisi khusus (hamil, alergi, riwayat cedera,
              tekanan darah) pada kolom catatan saat booking agar terapis dapat menyesuaikan treatment.
            </p>
          </GlassCard>

          <div className="mt-7">
            <h2 className="font-display text-xl font-semibold text-plum mb-3">Pertanyaan Umum</h2>
            <FaqAccordion items={faqs} />
          </div>
        </motion.div>
      </div>

      {others.length > 0 && (
        <div className="mt-20">
          <Reveal>
            <div className="flex items-center justify-between mb-7">
              <h2 className="font-display text-2xl md:text-3xl font-semibold text-plum">Mungkin Bunda Suka Juga</h2>
              <Link to="/layanan" className="text-sm font-bold text-gold-deep hover:underline flex items-center gap-1">
                Semua <ChevronRight size={15} />
              </Link>
            </div>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {others.map((s) => <ServiceCard key={s.id} service={s} />)}
          </div>
        </div>
      )}
    </div>
  );
}
