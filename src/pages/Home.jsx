import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CalendarHeart, MessageCircle, ShieldCheck, HeartHandshake, Leaf,
  Clock, ChevronRight, BadgeCheck, Flower2, Timer, Quote, Tag,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { api, waLink, applySeo, cn, formatRupiah } from '../lib/api';
import { Btn, GlassCard, SectionHeading, Reveal, Stars, Tilt, CardSkeleton } from '../components/glass';
import { ServiceCard, PackageCard, TherapistCard, FaqAccordion, MapEmbed, StatsStrip } from '../components/public';

export default function Home() {
  const { settings } = useSettings();
  const b = settings.business;
  const navigate = useNavigate();
  const [services, setServices] = useState(null);
  const [packages, setPackages] = useState(null);
  const [therapists, setTherapists] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [promos, setPromos] = useState([]);
  const [revIdx, setRevIdx] = useState(0);
  const [countdown, setCountdown] = useState('');

  useEffect(() => {
    applySeo({
      title: settings.seo.title,
      description: settings.seo.description,
      keywords: settings.seo.keywords,
    });
    // JSON-LD LocalBusiness / DaySpa untuk SEO & GEO
    const ld = {
      '@context': 'https://schema.org',
      '@type': 'DaySpa',
      name: b.name,
      description: settings.seo.description,
      address: { '@type': 'PostalAddress', streetAddress: b.address, addressLocality: b.city, addressCountry: 'ID' },
      geo: { '@type': 'GeoCoordinates', latitude: b.lat, longitude: b.lng },
      telephone: b.phone,
      priceRange: b.price_range,
      openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'], opens: settings.booking.open_time, closes: settings.booking.close_time }],
      sameAs: [b.instagram, b.facebook, b.tiktok].filter(Boolean),
    };
    let script = document.getElementById('ld-json-home');
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = 'ld-json-home';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(ld);
  }, [settings]);

  useEffect(() => {
    api.get('/api/services').then((d) => setServices(Array.isArray(d) ? d.filter((s) => s.featured).slice(0, 6) : [])).catch(() => setServices([]));
    api.get('/api/packages').then((d) => setPackages(Array.isArray(d) ? d.slice(0, 3) : [])).catch(() => setPackages([]));
    api.get('/api/therapists').then((d) => setTherapists(Array.isArray(d) ? d.slice(0, 4) : [])).catch(() => setTherapists([]));
    api.get('/api/reviews').then((d) => setReviews(Array.isArray(d) ? d.slice(0, 8) : [])).catch(() => setReviews([]));
    api.get('/api/faqs').then((d) => setFaqs(Array.isArray(d) ? d.slice(0, 6) : [])).catch(() => setFaqs([]));
    api.get('/api/gallery').then((d) => setGallery(Array.isArray(d) ? d.slice(0, 6) : [])).catch(() => setGallery([]));
    api.get('/api/promos').then((d) => setPromos(Array.isArray(d) ? d : [])).catch(() => setPromos([]));
  }, []);

  // Countdown promo pertama
  useEffect(() => {
    if (!promos.length || !promos[0].valid_until) return;
    const target = new Date(promos[0].valid_until + 'T23:59:59').getTime();
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) return setCountdown('Promo berakhir');
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setCountdown(`${d}h ${String(h).padStart(2, '0')}j ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}d`);
    };
    tick();
    const iv = setInterval(tick, 1000);
    return () => clearInterval(iv);
  }, [promos]);

  // Auto-slide testimoni
  useEffect(() => {
    if (!reviews.length) return;
    const iv = setInterval(() => setRevIdx((i) => (i + 1) % reviews.length), 5200);
    return () => clearInterval(iv);
  }, [reviews]);

  const whyUs = [
    { icon: BadgeCheck, title: 'Terapis Bersertifikat', desc: 'Semua terapis tersertifikasi BNSP & berpengalaman 5+ tahun, khusus perawatan wanita.' },
    { icon: Leaf, title: 'Bahan Alami & Halal', desc: 'Minyak aromaterapi murni dan bahan scrub alami, aman untuk ibu hamil & menyusui.' },
    { icon: ShieldCheck, title: 'Higienis & Privat', desc: 'Linen diganti tiap sesi, ruangan privat per pelanggan, privasi Bunda terjaga penuh.' },
    { icon: HeartHandshake, title: 'Pelayanan Tulus', desc: 'Disambut teh hangat, konsultasi keluhan dulu, lalu treatment yang benar-benar pas.' },
  ];

  const steps = [
    { n: '01', title: 'Pilih Treatment', desc: 'Pilih layanan atau paket favorit Bunda, bisa sekaligus tambah add-on.' },
    { n: '02', title: 'Atur Jadwal', desc: 'Pilih terapis, tanggal & jam yang kosong — sistem mencegah jadwal bentrok.' },
    { n: '03', title: 'Bayar Fleksibel', desc: 'QRIS, transfer bank, konfirmasi WhatsApp, atau bayar di tempat.' },
    { n: '04', title: 'Datang & Rileks', desc: 'Tunjukkan kode booking, nikmati teh hangat, dan waktu me-time Bunda.' },
  ];

  return (
    <div>
      {/* ============ HERO ============ */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="/images/hero.jpg" alt="Suasana spa yang tenang dengan lilin dan anggrek" className="w-full h-full object-cover dark:opacity-35" />
          <div className="absolute inset-0 bg-gradient-to-r from-cream/95 via-cream/70 to-cream/25 dark:from-[#1E1419]/95 dark:via-[#1E1419]/75 dark:to-[#1E1419]/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-cream via-transparent to-transparent dark:from-[#1E1419] dark:via-transparent dark:to-transparent" />
        </div>
        <div className="blob w-[460px] h-[460px] bg-blush top-10 -left-32" />
        <div className="blob w-[380px] h-[380px] bg-gold-soft bottom-0 right-10" style={{ animationDelay: '-8s' }} />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-20 w-full">
          <div className="max-w-2xl">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <span className="inline-flex items-center gap-2 glass-chip rounded-full px-4 py-2 text-xs font-bold text-gold-deep tracking-wide uppercase">
                <Flower2 size={13} /> Spa Premium untuk Bunda
              </span>
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}
              className="font-display text-[2.6rem] leading-[1.08] md:text-6xl font-semibold text-plum mt-5"
            >
              {b.tagline},<br />
              <span className="italic text-gold-deep">Setiap Hari.</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.22 }}
              className="mt-5 text-plum-soft text-base md:text-lg leading-relaxed max-w-lg"
            >
              Lepaskan penat di {b.name}. Massage, facial, body scrub hingga prenatal — ditangani terapis bersertifikat
              di ruangan yang tenang, wangi, dan privat.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.34 }}
              className="flex flex-wrap gap-3 mt-8"
            >
              <Btn shine className="text-base !px-8" onClick={() => navigate('/booking')}>
                <CalendarHeart size={18} /> Booking Sekarang
              </Btn>
              <a href={waLink(b.whatsapp, `Halo ${b.name}, saya ingin bertanya tentang treatment.`)} target="_blank" rel="noreferrer">
                <Btn variant="glass" className="text-base !px-7">
                  <MessageCircle size={18} className="text-[#25D366]" /> Chat WhatsApp
                </Btn>
              </a>
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }}
              className="flex items-center gap-4 mt-8 text-xs text-plum-soft"
            >
              <span className="flex items-center gap-1.5"><Stars value={5} size={13} /> <b className="text-plum">4.9</b> dari 812 ulasan</span>
              <span className="w-1 h-1 rounded-full bg-gold" />
              <span className="flex items-center gap-1.5"><Clock size={13} className="text-gold" /> Buka {settings.booking.open_time}–{settings.booking.close_time} WIB</span>
            </motion.div>
          </div>
        </div>

        {/* Floating glass card */}
        <motion.div
          initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6, duration: 0.8 }}
          className="hidden lg:block absolute right-16 bottom-24 w-72"
        >
          <GlassCard strong className="p-5 animate-float-soft">
            <div className="flex items-center gap-3">
              <img src="/images/services/aromatherapy.jpg" alt="Aromaterapi" className="w-14 h-14 rounded-2xl object-cover" />
              <div>
                <p className="font-display font-semibold text-plum text-sm">Aromatherapy Massage</p>
                <p className="text-[11px] text-plum-soft">Paling diminati minggu ini</p>
              </div>
            </div>
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/60">
              <span className="text-xs text-plum-soft">Mulai dari</span>
              <span className="font-display font-bold text-gold-deep">Rp145.000</span>
            </div>
          </GlassCard>
        </motion.div>
      </section>

      {/* ============ STATS ============ */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 -mt-14 relative z-10">
        <StatsStrip />
      </section>

      {/* ============ KENAPA MEMILIH KAMI ============ */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-24">
        <SectionHeading
          eyebrow="Kenapa Kami"
          title="Ketenangan yang Bunda Pantas Dapatkan"
          subtitle="Kami merancang setiap detail — dari aroma ruangan sampai tekanan pijatan — agar Bunda pulang dengan hati yang lebih ringan."
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {whyUs.map((w, i) => (
            <Reveal key={w.title} delay={i * 0.08}>
              <GlassCard className="p-6 h-full text-center hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-blush to-gold-soft flex items-center justify-center mb-4 shadow-inner">
                  <w.icon size={24} className="text-gold-deep" />
                </div>
                <h3 className="font-display font-semibold text-plum text-lg">{w.title}</h3>
                <p className="text-[13px] text-plum-soft mt-2 leading-relaxed">{w.desc}</p>
              </GlassCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ LAYANAN UNGGULAN ============ */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-24">
        <SectionHeading
          eyebrow="Layanan Unggulan"
          title="Treatment Favorit Bunda-Bunda"
          subtitle="Dipilih langsung dari ulasan pelanggan setia kami."
        />
        {services === null ? <CardSkeleton count={3} /> : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((s, i) => (
              <Reveal key={s.id} delay={i * 0.06}>
                <Tilt><ServiceCard service={s} /></Tilt>
              </Reveal>
            ))}
          </div>
        )}
        <Reveal className="text-center mt-9">
          <Link to="/layanan">
            <Btn variant="outline">Lihat Semua Layanan <ChevronRight size={16} /></Btn>
          </Link>
        </Reveal>
      </section>

      {/* ============ PAKET ============ */}
      <section className="relative mt-24 py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blush/40 to-transparent" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
          <SectionHeading
            eyebrow="Paket Hemat"
            title="Paket Treatment Paling Disayang"
            subtitle="Rangkaian perawatan lengkap dengan harga lebih hemat — cocok untuk me-time menyeluruh."
          />
          {packages === null ? <CardSkeleton count={3} /> : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.map((p, i) => (
                <Reveal key={p.id} delay={i * 0.08}><PackageCard pkg={p} /></Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============ PROSES ============ */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-24">
        <SectionHeading
          eyebrow="Cara Booking"
          title="Semudah Menyeduh Teh Hangat"
          subtitle="Empat langkah sederhana menuju waktu tenang Bunda."
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.1}>
              <div className="relative glass rounded-[24px] p-6 h-full">
                <span className="font-display text-5xl font-bold text-gold/25 absolute top-4 right-5">{s.n}</span>
                <div className="w-11 h-11 rounded-full bg-plum text-white flex items-center justify-center font-display font-bold mb-4">
                  {i + 1}
                </div>
                <h3 className="font-display font-semibold text-plum text-lg">{s.title}</h3>
                <p className="text-[13px] text-plum-soft mt-2 leading-relaxed">{s.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ TERAPIS ============ */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-24">
        <SectionHeading
          eyebrow="Tim Kami"
          title="Terapis Profesional & Bersahabat"
          subtitle="Tangan-tangan hangat yang memahami kebutuhan tubuh Bunda."
        />
        {therapists === null ? <CardSkeleton count={4} /> : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {therapists.map((t, i) => (
              <Reveal key={t.id} delay={i * 0.07}><TherapistCard t={t} /></Reveal>
            ))}
          </div>
        )}
      </section>

      {/* ============ PROMO COUNTDOWN ============ */}
      {promos.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-24">
          <Reveal>
            <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-r from-plum via-plum-soft to-plum text-white p-8 md:p-12 shadow-2xl shadow-plum/30">
              <div className="blob w-72 h-72 bg-gold/30 -top-20 -right-20" />
              <div className="relative flex flex-col md:flex-row items-center gap-8 justify-between">
                <div className="text-center md:text-left">
                  <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider">
                    <Tag size={12} /> Promo Terbatas
                  </span>
                  <h3 className="font-display text-3xl md:text-4xl font-semibold mt-3">{promos[0].title}</h3>
                  <p className="text-white/75 text-sm mt-2 max-w-md">{promos[0].description}</p>
                  {promos[0].code && (
                    <p className="mt-3 text-sm">Kode: <span className="font-mono font-bold bg-white/20 rounded-lg px-3 py-1 tracking-widest">{promos[0].code}</span></p>
                  )}
                </div>
                <div className="text-center shrink-0">
                  <p className="text-xs uppercase tracking-widest text-white/60 mb-2">Berakhir dalam</p>
                  <p className="font-mono text-3xl md:text-4xl font-bold text-gold-soft flex items-center gap-2 justify-center">
                    <Timer size={26} /> {countdown || '...'}
                  </p>
                  <Link to="/booking"><Btn className="mt-4" shine>Klaim Sekarang</Btn></Link>
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      )}

      {/* ============ TESTIMONI ============ */}
      {reviews.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-24">
          <SectionHeading
            eyebrow="Kata Mereka"
            title="Cerita Bahagia dari Pelanggan"
            subtitle="Ulasan asli yang sudah dimoderasi tim kami."
          />
          <Reveal>
            <div className="relative max-w-3xl mx-auto">
              <GlassCard strong className="p-8 md:p-10 text-center relative overflow-hidden">
                <Quote size={90} className="absolute -top-3 -left-3 text-gold/15" />
                <motion.div
                  key={revIdx}
                  initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
                >
                  <Stars value={reviews[revIdx].rating} size={18} />
                  <p className="font-display text-lg md:text-2xl text-plum leading-relaxed mt-4 italic">
                    “{reviews[revIdx].comment}”
                  </p>
                  <div className="mt-6">
                    <p className="font-bold text-plum">{reviews[revIdx].name}</p>
                    <p className="text-xs text-gold-deep font-semibold">{reviews[revIdx].service_name}</p>
                  </div>
                </motion.div>
              </GlassCard>
              <div className="flex justify-center gap-2 mt-5">
                {reviews.map((_, i) => (
                  <button key={i} onClick={() => setRevIdx(i)} aria-label={`Testimoni ${i + 1}`}
                    className={cn('h-2 rounded-full transition-all cursor-pointer', i === revIdx ? 'w-7 bg-gold' : 'w-2 bg-plum/20 hover:bg-plum/35')} />
                ))}
              </div>
            </div>
          </Reveal>
        </section>
      )}

      {/* ============ GALERI ============ */}
      {gallery.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-24">
          <SectionHeading eyebrow="Galeri" title="Suasana di Dalam Spa" subtitle="Sekilas ketenangan yang menanti Bunda." />
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {gallery.map((g, i) => (
              <Reveal key={g.id} delay={i * 0.05}>
                <Link to="/galeri" className="block relative overflow-hidden rounded-[22px] group glass p-1.5">
                  <img src={g.image_url} alt={g.title} loading="lazy"
                    className={cn('w-full object-cover rounded-[16px] group-hover:scale-108 transition-transform duration-700', i % 3 === 0 ? 'h-64' : 'h-48')} />
                  <div className="absolute inset-1.5 rounded-[16px] bg-gradient-to-t from-plum/55 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                    <span className="text-white text-sm font-semibold">{g.title}</span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* ============ FAQ ============ */}
      {faqs.length > 0 && (
        <section className="max-w-3xl mx-auto px-4 sm:px-6 mt-24">
          <SectionHeading eyebrow="FAQ" title="Pertanyaan yang Sering Diajukan" />
          <FaqAccordion items={faqs} />
          <Reveal className="text-center mt-8">
            <Link to="/faq" className="text-sm font-bold text-gold-deep hover:underline">Lihat semua FAQ →</Link>
          </Reveal>
        </section>
      )}

      {/* ============ CTA + PETA ============ */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-24">
        <div className="grid lg:grid-cols-2 gap-6 items-stretch">
          <Reveal>
            <div className="relative h-full overflow-hidden rounded-[28px] bg-gradient-to-br from-plum to-plum-deep text-white p-8 md:p-10 flex flex-col justify-center shadow-2xl shadow-plum/30">
              <div className="blob w-64 h-64 bg-blush/25 -bottom-16 -left-16" />
              <Flower2 size={40} className="text-gold-soft mb-5" />
              <h2 className="font-display text-3xl md:text-4xl font-semibold leading-tight">
                Bunda Berhak Mendapat<br /><span className="italic text-gold-soft">Waktu untuk Diri Sendiri.</span>
              </h2>
              <p className="text-white/75 mt-4 text-sm leading-relaxed max-w-md">
                Jangan tunggu lelah menumpuk. Sisihkan 60 menit minggu ini — tubuh dan pikiran Bunda akan berterima kasih.
              </p>
              <div className="flex flex-wrap gap-3 mt-7">
                <Btn shine onClick={() => navigate('/booking')}><CalendarHeart size={17} /> Booking Sekarang</Btn>
                <a href={waLink(b.whatsapp, `Halo ${b.name}, saya mau tanya dulu sebelum booking.`)} target="_blank" rel="noreferrer">
                  <Btn variant="glass" className="!text-plum"><MessageCircle size={17} className="text-[#25D366]" /> Tanya Dulu</Btn>
                </a>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.12}>
            <MapEmbed height={380} className="h-full" />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
