import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { HeartHandshake, Leaf, ShieldCheck, BadgeCheck, Award } from 'lucide-react';
import Icon from '../components/icons';
import { useSettings } from '../context/SettingsContext';
import { applySeo } from '../lib/api';
import { GlassCard, SectionHeading, Reveal, Btn } from '../components/glass';
import { PageHero, Breadcrumb, StatsStrip } from '../components/public';

export default function About() {
  const { settings } = useSettings();
  const b = settings.business;

  useEffect(() => {
    applySeo({
      title: `Tentang Kami — ${settings.seo.title}`,
      description: `Cerita, visi, dan nilai-nilai ${b.name}: spa premium yang hangat dan terpercaya di ${b.city}.`,
    });
  }, [settings]);

  const values = [
    { icon: HeartHandshake, title: 'Ketulusan', desc: 'Kami melayani seperti merawat keluarga sendiri — dengan sabar dan perhatian penuh.' },
    { icon: Leaf, title: 'Kealamian', desc: 'Bahan alami, minyak murni, dan ramuan tradisional yang diwariskan turun-temurun.' },
    { icon: ShieldCheck, title: 'Kebersihan', desc: 'Standar higienis ketat: linen baru tiap sesi, alat steril, ruangan selalu wangi.' },
    { icon: BadgeCheck, title: 'Profesionalisme', desc: 'Terapis tersertifikasi dan terus mengikuti pelatihan teknik terbaru.' },
  ];

  const certs = ['Sertifikat BNSP Terapis Spa', 'Sertifikat Pijat Bayi & Prenatal', 'Bahan Terdaftar BPOM', 'Standar Higiene Kemenkes'];

  return (
    <div>
      <PageHero title="Tentang Kami" subtitle={`Mengenal lebih dekat ${b.name} — rumah kedua untuk ketenangan Bunda.`} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Breadcrumb items={[{ label: 'Tentang Kami' }]} />

        <div className="grid lg:grid-cols-2 gap-10 items-center mt-4">
          <Reveal>
            <div className="relative">
              <div className="blob w-72 h-72 bg-blush -top-10 -left-10" />
              <GlassCard className="p-2.5 relative">
                <img src="/images/about.jpg" alt={`Interior ${b.name}`} className="rounded-[18px] w-full h-[420px] object-cover" />
                <div className="absolute -bottom-5 -right-3 sm:right-6 glass-strong rounded-2xl px-5 py-3.5 shadow-xl">
                  <p className="font-display text-2xl font-bold text-gold-deep">9+ Tahun</p>
                  <p className="text-xs text-plum-soft font-semibold">Merawat dengan hati</p>
                </div>
              </GlassCard>
            </div>
          </Reveal>
          <div>
            <Reveal>
              <span className="text-xs font-bold tracking-[0.25em] uppercase text-gold-deep">Cerita Kami</span>
              <h2 className="font-display text-3xl md:text-4xl font-semibold text-plum mt-3 leading-tight">
                Berawal dari Kerinduan akan Ruang Tenang
              </h2>
              <div className="space-y-4 mt-5 text-[15px] text-plum-soft leading-relaxed">
                <p>
                  {b.name} lahir dari sebuah kerinduan sederhana: menyediakan ruang di mana para ibu dan wanita
                  pekerja bisa berhenti sejenak, bernapas, dan merawat diri tanpa rasa bersalah.
                </p>
                <p>
                  Sejak 2017, kami telah menemani ribuan Bunda di {b.city} — dari pijat relaksasi setelah
                  seminggu yang panjang, prenatal massage yang menenangkan, hingga pijat bayi yang penuh kasih.
                  Setiap sudut spa kami rancang hangat, wangi, dan privat.
                </p>
                <p>
                  Bagi kami, spa bukan sekadar perawatan tubuh — melainkan momen Bunda mengisi ulang energi
                  untuk kembali memeluk dunia.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.15} className="mt-7 flex flex-wrap gap-3">
              <Link to="/booking"><Btn shine><Icon name="lotus" size={16} /> Rasakan Sendiri</Btn></Link>
              <Link to="/terapis"><Btn variant="outline">Kenalan dengan Terapis</Btn></Link>
            </Reveal>
          </div>
        </div>

        <div className="mt-20"><StatsStrip /></div>

        <div className="mt-20">
          <SectionHeading eyebrow="Nilai Kami" title="Empat Hal yang Kami Pegang Teguh" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.07}>
                <GlassCard className="p-6 h-full text-center hover:-translate-y-1 hover:shadow-xl transition-all">
                  <div className="w-13 h-13 mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-blush to-gold-soft flex items-center justify-center mb-4">
                    <v.icon size={23} className="text-gold-deep" />
                  </div>
                  <h3 className="font-display font-semibold text-lg text-plum">{v.title}</h3>
                  <p className="text-[13px] text-plum-soft mt-2 leading-relaxed">{v.desc}</p>
                </GlassCard>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="mt-20 mb-4">
          <Reveal>
            <GlassCard strong className="p-8 md:p-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-11 h-11 rounded-2xl bg-plum text-white flex items-center justify-center"><Award size={20} /></div>
                <div>
                  <h3 className="font-display text-2xl font-semibold text-plum">Sertifikasi & Standar</h3>
                  <p className="text-xs text-plum-soft">Kepercayaan Bunda adalah prioritas kami</p>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {certs.map((c) => (
                  <div key={c} className="flex items-center gap-3 glass-chip rounded-2xl px-4 py-3.5">
                    <BadgeCheck size={18} className="text-sage-deep shrink-0" />
                    <span className="text-sm font-semibold text-plum">{c}</span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
