import React, { useState, useEffect } from 'react';
import { api, applySeo, waLink } from '../lib/api';
import { useSettings } from '../context/SettingsContext';
import { GlassCard, Btn, Field, inputCls, useToast, Reveal } from '../components/glass';
import { PageHero, Breadcrumb, MapEmbed, OpenStatus } from '../components/public';
import { Phone, Mail, MessageCircle, MapPin, Clock, Car, Landmark, Send } from 'lucide-react';

export default function Contact() {
  const { settings } = useSettings();
  const b = settings.business;
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  useEffect(() => {
    applySeo({
      title: `Kontak & Lokasi — ${b.name}`,
      description: `Hubungi ${b.name} di ${b.address}, ${b.city}. Telepon, WhatsApp, email, dan petunjuk arah Google Maps.`,
    });
  }, [settings, b]);

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Nama wajib diisi';
    if (!form.message.trim()) errs.message = 'Pesan wajib diisi';
    if (form.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) errs.email = 'Email tidak valid';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSending(true);
    try {
      const res = await api.post('/api/contact', form);
      toast(res.message || 'Pesan terkirim!');
      setForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  const channels = [
    { icon: Phone, label: 'Telepon', value: b.phone, href: `tel:${b.phone}`, color: 'from-blue-100 to-blue-50 text-blue-600' },
    { icon: MessageCircle, label: 'WhatsApp', value: b.whatsapp, href: waLink(b.whatsapp, `Halo ${b.name}!`), color: 'from-emerald-100 to-emerald-50 text-emerald-600' },
    { icon: Mail, label: 'Email', value: b.email, href: `mailto:${b.email}`, color: 'from-rose-100 to-rose-50 text-rose-500' },
    { icon: MapPin, label: 'Alamat', value: `${b.address}, ${b.city}`, href: `https://www.google.com/maps?q=${b.lat},${b.lng}`, color: 'from-amber-100 to-amber-50 text-amber-600' },
  ];

  return (
    <div>
      <PageHero title="Kontak & Lokasi" subtitle="Kami selalu senang mendengar dari Bunda." />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-10">
        <Breadcrumb items={[{ label: 'Kontak' }]} />

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {channels.map((c, i) => (
            <Reveal key={c.label} delay={i * 0.06}>
              <a href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                <GlassCard className="p-5 h-full hover:-translate-y-1 hover:shadow-xl transition-all">
                  <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${c.color} flex items-center justify-center mb-3`}>
                    <c.icon size={19} />
                  </div>
                  <p className="text-xs font-bold text-plum-soft uppercase tracking-wider">{c.label}</p>
                  <p className="text-sm font-semibold text-plum mt-1 break-words">{c.value}</p>
                </GlassCard>
              </a>
            </Reveal>
          ))}
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          <Reveal className="lg:col-span-3">
            <GlassCard strong className="p-6 md:p-8 h-full">
              <h2 className="font-display text-2xl font-semibold text-plum mb-1">Kirim Pesan</h2>
              <p className="text-sm text-plum-soft mb-6">Pesan masuk langsung ke dashboard admin kami.</p>
              <form onSubmit={submit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="Nama Lengkap" required error={errors.name}>
                    <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nama Bunda" />
                  </Field>
                  <Field label="Nomor WhatsApp">
                    <input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="08xxxxxxxxxx" />
                  </Field>
                </div>
                <Field label="Email" error={errors.email}>
                  <input type="email" className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@contoh.com" />
                </Field>
                <Field label="Pesan" required error={errors.message}>
                  <textarea className={inputCls} rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tulis pertanyaan atau kebutuhan Bunda..." />
                </Field>
                <Btn type="submit" disabled={sending} className="w-full sm:w-auto" shine>
                  <Send size={16} /> {sending ? 'Mengirim...' : 'Kirim Pesan'}
                </Btn>
              </form>
            </GlassCard>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-2">
            <div className="space-y-5 h-full flex flex-col">
              <GlassCard className="p-6">
                <h3 className="font-display font-semibold text-lg text-plum flex items-center gap-2 mb-4">
                  <Clock size={18} className="text-gold" /> Jam Operasional
                </h3>
                <div className="space-y-2.5 text-sm">
                  {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'].map((d) => (
                    <div key={d} className="flex justify-between items-center">
                      <span className="text-plum-soft">{d}</span>
                      <span className="font-semibold text-plum">{settings.booking.open_time} – {settings.booking.close_time}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-white/60">
                  <OpenStatus className="text-plum" />
                </div>
              </GlassCard>
              <GlassCard className="p-6 space-y-3.5 text-sm flex-1">
                <p className="flex gap-3"><Car size={17} className="text-gold shrink-0 mt-0.5" />
                  <span><b className="text-plum">Parkir:</b> <span className="text-plum-soft">{b.parking}</span></span></p>
                <p className="flex gap-3"><Landmark size={17} className="text-gold shrink-0 mt-0.5" />
                  <span><b className="text-plum">Landmark:</b> <span className="text-plum-soft">{b.landmark}</span></span></p>
              </GlassCard>
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-8">
          <MapEmbed height={400} />
        </Reveal>
      </div>
    </div>
  );
}
