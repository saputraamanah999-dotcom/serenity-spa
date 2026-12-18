import React, { useState, useEffect } from 'react';
import { api, applySeo, timeAgo } from '../lib/api';
import { useSettings } from '../context/SettingsContext';
import { GlassCard, Btn, Stars, CardSkeleton, EmptyState, Reveal, Modal, Field, inputCls, useToast } from '../components/glass';
import { PageHero, Breadcrumb } from '../components/public';
import { MessageSquareHeart, Quote, PenLine } from 'lucide-react';

export default function Testimonials() {
  const { settings } = useSettings();
  const { toast } = useToast();
  const [reviews, setReviews] = useState(null);
  const [services, setServices] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: '', service_name: '', rating: 5, comment: '' });
  const [sending, setSending] = useState(false);
  const [errors, setErrors] = useState({});

  const load = () => api.get('/api/reviews').then(setReviews).catch(() => setReviews([]));
  useEffect(() => {
    applySeo({
      title: `Testimoni Pelanggan — ${settings.business.name}`,
      description: `Ulasan asli pelanggan ${settings.business.name}. Lihat pengalaman Bunda-Bunda yang telah merasakan treatment kami.`,
    });
    load();
    api.get('/api/services').then(setServices).catch(() => {});
  }, [settings]);

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Nama wajib diisi';
    if (!form.comment.trim()) errs.comment = 'Ulasan wajib diisi';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSending(true);
    try {
      const res = await api.post('/api/reviews', form);
      toast(res.message || 'Terima kasih atas ulasannya!');
      setModal(false);
      setForm({ name: '', service_name: '', rating: 5, comment: '' });
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <PageHero title="Testimoni" subtitle="Cerita tulus dari Bunda-Bunda yang telah merasakan ketenangan di spa kami.">
        <Reveal delay={0.15}>
          <Btn className="mt-6" variant="plum" onClick={() => setModal(true)}>
            <PenLine size={16} /> Tulis Ulasan
          </Btn>
        </Reveal>
      </PageHero>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-10">
        <Breadcrumb items={[{ label: 'Testimoni' }]} />
        {reviews === null ? <CardSkeleton count={6} /> : reviews.length === 0 ? (
          <EmptyState icon={MessageSquareHeart} title="Belum ada ulasan" desc="Jadilah yang pertama berbagi pengalaman!" />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {reviews.map((r, i) => (
              <Reveal key={r.id} delay={(i % 3) * 0.06}>
                <GlassCard className="p-6 h-full relative overflow-hidden">
                  <Quote size={52} className="absolute -top-1 -right-1 text-gold/10" />
                  <Stars value={r.rating} />
                  <p className="text-sm text-plum leading-relaxed mt-3 italic">“{r.comment}”</p>
                  <div className="flex items-center gap-3 mt-5 pt-4 border-t border-white/60">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blush-deep to-gold text-white font-display font-bold flex items-center justify-center text-sm shrink-0">
                      {r.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-plum truncate">{r.name}</p>
                      <p className="text-[11px] text-plum-soft">{r.service_name} • {timeAgo(r.created_at)}</p>
                    </div>
                  </div>
                </GlassCard>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Tulis Ulasan Bunda">
        <form onSubmit={submit} className="space-y-4">
          <Field label="Nama" required error={errors.name}>
            <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Mis: Ibu Rina" />
          </Field>
          <Field label="Treatment yang diambil">
            <select className={inputCls} value={form.service_name} onChange={(e) => setForm({ ...form, service_name: e.target.value })}>
              <option value="">Pilih layanan (opsional)</option>
              {services.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
            </select>
          </Field>
          <Field label="Rating" required>
            <Stars value={form.rating} size={26} editable onChange={(v) => setForm({ ...form, rating: v })} />
          </Field>
          <Field label="Ulasan" required error={errors.comment}>
            <textarea className={inputCls} rows={4} value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })}
              placeholder="Ceritakan pengalaman Bunda..." />
          </Field>
          <Btn type="submit" disabled={sending} className="w-full">
            {sending ? 'Mengirim...' : 'Kirim Ulasan'}
          </Btn>
          <p className="text-[11px] text-plum-soft text-center">Ulasan akan tampil setelah disetujui admin.</p>
        </form>
      </Modal>
    </div>
  );
}
