import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, CalendarDays, ClipboardList, TicketPercent, CreditCard,
  CheckCircle2, ChevronLeft, ChevronRight, Clock, Minus, Plus, Check, X, Gift,
} from 'lucide-react';
import Icon from '../components/icons';
import { api, applySeo, formatRupiah, formatDateLong, todayStr, addDaysStr, cn, PAYMENT_METHODS } from '../lib/api';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { GlassCard, Btn, Field, inputCls, Stars, useToast, Badge } from '../components/glass';
import { Breadcrumb } from '../components/public';

const STEPS = [
  { icon: (p) => <Icon name="lotus" {...p} />, label: 'Layanan' },
  { icon: User, label: 'Terapis' },
  { icon: CalendarDays, label: 'Jadwal' },
  { icon: ClipboardList, label: 'Data Diri' },
  { icon: TicketPercent, label: 'Voucher' },
  { icon: CreditCard, label: 'Bayar' },
  { icon: CheckCircle2, label: 'Konfirmasi' },
];

const DRAFT_KEY = 'serenity_booking_draft';

export default function Booking() {
  const { settings } = useSettings();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [step, setStep] = useState(0);
  const [services, setServices] = useState([]);
  const [packages, setPackages] = useState([]);
  const [therapists, setTherapists] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false);

  const [selected, setSelected] = useState([]); // {type, ref_id, name, price, duration}
  const [addons, setAddons] = useState([]);
  const [therapistId, setTherapistId] = useState('any');
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState(null);
  const [slotInfo, setSlotInfo] = useState(null);
  const [time, setTime] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', email: '', notes: '' });
  const [voucherCode, setVoucherCode] = useState('');
  const [voucher, setVoucher] = useState(null); // {voucher, discount}
  const [voucherMsg, setVoucherMsg] = useState(null);
  const [method, setMethod] = useState('qris');
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    applySeo({ title: `Booking Online — ${settings.business.name}`, description: 'Booking treatment spa online: pilih layanan, terapis, jadwal, dan pembayaran dalam satu alur mudah.' });
  }, [settings]);

  // Muat katalog + draft tersimpan
  useEffect(() => {
    Promise.all([api.get('/api/services'), api.get('/api/packages'), api.get('/api/therapists')])
      .then(([svc, pkg, th]) => {
        setServices(svc); setPackages(pkg); setTherapists(th);
        // Preselect dari query param
        const svcSlug = params.get('layanan');
        const pkgSlug = params.get('paket');
        if (svcSlug) {
          const s = svc.find((x) => x.slug === svcSlug);
          if (s) setSelected([{ type: 'service', ref_id: s.id, name: s.name, price: s.price, duration: s.duration_min }]);
        } else if (pkgSlug) {
          const p = pkg.find((x) => x.slug === pkgSlug);
          if (p) setSelected([{ type: 'package', ref_id: p.id, name: p.name, price: p.price, duration: p.duration_min }]);
        } else {
          try {
            const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
            if (draft) {
              setSelected(draft.selected || []); setAddons(draft.addons || []);
              setForm(draft.form || { name: '', phone: '', email: '', notes: '' });
            }
          } catch {}
        }
        setDataLoaded(true);
      })
      .catch(() => setDataLoaded(true));
  }, [params]);

  // Prefill dari akun member
  useEffect(() => {
    if (user && !form.name) {
      setForm((f) => ({
        ...f,
        name: f.name || user.user_metadata?.full_name || '',
        email: f.email || user.email || '',
        phone: f.phone || user.user_metadata?.phone || '',
      }));
    }
  }, [user]);

  // Simpan draft
  useEffect(() => {
    if (!dataLoaded) return;
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ selected, addons, form }));
  }, [selected, addons, form, dataLoaded]);

  const duration = useMemo(() => selected.reduce((s, it) => s + it.duration, 0), [selected]);
  const subtotal = useMemo(() => selected.reduce((s, it) => s + it.price, 0) + addons.reduce((s, a) => s + a.price, 0), [selected, addons]);
  const discount = voucher?.discount || 0;
  const total = Math.max(subtotal - discount, 0);

  // Muat slot saat tanggal/durasi/terapis berubah
  useEffect(() => {
    if (!date || !duration) return;
    setSlots(null); setTime('');
    api.get(`/api/availability?date=${date}&duration=${duration}&therapist_id=${therapistId}`)
      .then((d) => { setSlots(d.slots || []); setSlotInfo(d); })
      .catch(() => { setSlots([]); setSlotInfo({ closed: false }); });
  }, [date, duration, therapistId]);

  const toggleItem = (item) => {
    setSelected((cur) => cur.some((x) => x.type === item.type && x.ref_id === item.ref_id)
      ? cur.filter((x) => !(x.type === item.type && x.ref_id === item.ref_id))
      : [...cur, item]);
  };

  const toggleAddon = (a) => {
    setAddons((cur) => cur.some((x) => x.name === a.name)
      ? cur.filter((x) => x.name !== a.name)
      : [...cur, { type: 'addon', ref_id: null, name: a.name, price: a.price, duration: 0 }]);
  };

  const checkVoucher = async () => {
    if (!voucherCode.trim()) return;
    setVoucherMsg(null); setVoucher(null);
    try {
      const res = await api.get(`/api/vouchers?code=${encodeURIComponent(voucherCode.trim())}&subtotal=${subtotal}`);
      setVoucher(res);
      setVoucherMsg({ ok: true, text: `Voucher dipakai! Hemat ${formatRupiah(res.discount)}` });
    } catch (err) {
      setVoucherMsg({ ok: false, text: err.message });
    }
  };

  const validateStep = () => {
    const errs = {};
    if (step === 0 && selected.length === 0) errs.step = 'Pilih minimal satu layanan atau paket';
    if (step === 2) {
      if (!date) errs.step = 'Pilih tanggal dulu';
      else if (!time) errs.step = 'Pilih jam treatment';
    }
    if (step === 3) {
      if (!form.name.trim()) errs.name = 'Nama wajib diisi';
      if (!form.phone.trim()) errs.phone = 'Nomor WhatsApp wajib diisi';
      else if (!/^(\+?62|0)8\d{7,12}$/.test(form.phone.replace(/[\s-]/g, ''))) errs.phone = 'Format nomor tidak valid (contoh: 0812xxxxxxx)';
      if (form.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) errs.email = 'Email tidak valid';
    }
    if (step === 6 && !agree) errs.step = 'Mohon setujui syarat & ketentuan';
    setErrors(errs);
    if (Object.keys(errs).length) toast(errs.step || 'Lengkapi data yang wajib diisi', 'error');
    return Object.keys(errs).length === 0;
  };

  const next = () => { if (validateStep()) setStep((s) => Math.min(s + 1, 6)); };
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const submit = async () => {
    if (!validateStep()) return;
    setSubmitting(true);
    try {
      const items = [...selected, ...addons];
      const booking = await api.post('/api/bookings', {
        customer_name: form.name, phone: form.phone, email: form.email, notes: form.notes,
        booking_date: date, start_time: time,
        therapist_id: therapistId === 'any' ? null : therapistId,
        items, voucher_code: voucher ? voucher.voucher.code : null,
        payment_method: method,
      });
      localStorage.removeItem(DRAFT_KEY);
      navigate(`/booking/sukses?code=${booking.code}`);
    } catch (err) {
      toast(err.message, 'error');
      if (String(err.message).includes('bentrok') || String(err.message).includes('tersedia')) {
        setStep(2);
        setSlots(null);
        api.get(`/api/availability?date=${date}&duration=${duration}&therapist_id=${therapistId}`)
          .then((d) => setSlots(d.slots || [])).catch(() => {});
      }
    } finally {
      setSubmitting(false);
    }
  };

  const payment = settings.payment;
  const enabledMethods = Object.entries(PAYMENT_METHODS).filter(([k]) => payment.methods?.[k]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 pb-16">
      <Breadcrumb items={[{ label: 'Booking' }]} />
      <div className="text-center mb-8">
        <h1 className="font-display text-3xl md:text-[2.6rem] font-semibold text-plum">Booking Treatment</h1>
        <p className="text-plum-soft mt-2">Tujuh langkah mudah menuju waktu tenang Bunda.</p>
      </div>

      {/* Progress steps */}
      <div className="glass-strong rounded-full px-3 sm:px-5 py-3 mb-8 overflow-x-auto">
        <div className="flex items-center justify-between min-w-[560px]">
          {STEPS.map((s, i) => (
            <React.Fragment key={s.label}>
              <button onClick={() => i < step && setStep(i)} disabled={i > step}
                className={cn('flex flex-col items-center gap-1 min-w-[52px]', i <= step ? 'cursor-pointer' : 'cursor-default opacity-45')}>
                <span className={cn(
                  'w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300',
                  i < step ? 'bg-sage-deep text-white' : i === step ? 'bg-gradient-to-br from-gold to-gold-deep text-white shadow-lg shadow-gold/40 scale-110' : 'bg-white/60 text-plum-soft'
                )}>
                  {i < step ? <Check size={16} /> : <s.icon size={16} />}
                </span>
                <span className={cn('text-[10px] font-bold', i === step ? 'text-gold-deep' : 'text-plum-soft')}>{s.label}</span>
              </button>
              {i < STEPS.length - 1 && <div className={cn('flex-1 h-[2px] mx-1 rounded', i < step ? 'bg-sage-deep' : 'bg-plum/10')} />}
            </React.Fragment>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 26 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -26 }}
          transition={{ duration: 0.32 }}
        >
          {/* ============ STEP 0: LAYANAN ============ */}
          {step === 0 && (
            <div className="space-y-8">
              <div>
                <h2 className="font-display text-xl font-semibold text-plum mb-4">Pilih Layanan <span className="text-sm font-body font-normal text-plum-soft">(boleh lebih dari satu)</span></h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {services.map((s) => {
                    const active = selected.some((x) => x.type === 'service' && x.ref_id === s.id);
                    return (
                      <button key={s.id} onClick={() => toggleItem({ type: 'service', ref_id: s.id, name: s.name, price: s.price, duration: s.duration_min })}
                        className={cn('text-left glass rounded-[20px] p-3.5 flex gap-3.5 items-center transition-all cursor-pointer',
                          active && 'ring-2 ring-gold bg-white/70 shadow-lg shadow-gold/15')}>
                        <img src={s.image_url} alt={s.name} className="w-16 h-16 rounded-2xl object-cover shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-plum leading-snug">{s.name}</p>
                          <p className="text-[11px] text-plum-soft mt-0.5">{s.duration_min} mnt • {s.category}</p>
                          <p className="text-sm font-bold text-gold-deep mt-0.5">{formatRupiah(s.price)}</p>
                        </div>
                        <span className={cn('w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 transition-all',
                          active ? 'bg-gold border-gold text-white' : 'border-plum/25 text-transparent')}>
                          <Check size={14} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <h2 className="font-display text-xl font-semibold text-plum mb-4">Atau Pilih Paket Hemat</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {packages.map((p) => {
                    const active = selected.some((x) => x.type === 'package' && x.ref_id === p.id);
                    return (
                      <button key={p.id} onClick={() => toggleItem({ type: 'package', ref_id: p.id, name: p.name, price: p.price, duration: p.duration_min })}
                        className={cn('text-left glass rounded-[20px] p-3.5 flex gap-3.5 items-center transition-all cursor-pointer',
                          active && 'ring-2 ring-gold bg-white/70 shadow-lg shadow-gold/15')}>
                        <img src={p.image_url} alt={p.name} className="w-16 h-16 rounded-2xl object-cover shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-plum leading-snug flex items-center gap-1.5">{p.name}
                            {p.badge && <span className="text-[9px] bg-gold text-white px-1.5 py-0.5 rounded-full font-bold">{p.badge}</span>}</p>
                          <p className="text-[11px] text-plum-soft mt-0.5">{p.duration_min} mnt • {(p.items || []).length} treatment</p>
                          <p className="text-sm font-bold text-gold-deep mt-0.5">{formatRupiah(p.price)}
                            {p.original_price > p.price && <span className="text-[11px] text-plum-soft line-through font-normal ml-1.5">{formatRupiah(p.original_price)}</span>}</p>
                        </div>
                        <span className={cn('w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 transition-all',
                          active ? 'bg-gold border-gold text-white' : 'border-plum/25 text-transparent')}>
                          <Check size={14} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <h2 className="font-display text-xl font-semibold text-plum mb-4 flex items-center gap-2"><Gift size={18} className="text-gold" /> Add-on (opsional)</h2>
                <div className="flex flex-wrap gap-2.5">
                  {(settings.addons || []).map((a) => {
                    const active = addons.some((x) => x.name === a.name);
                    return (
                      <button key={a.name} onClick={() => toggleAddon(a)}
                        className={cn('rounded-full px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer min-h-[44px]',
                          active ? 'bg-plum text-white shadow-lg' : 'glass-chip text-plum-soft hover:text-plum')}>
                        {a.name} • +{formatRupiah(a.price)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ============ STEP 1: TERAPIS ============ */}
          {step === 1 && (
            <div>
              <h2 className="font-display text-xl font-semibold text-plum mb-4">Pilih Terapis</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <button onClick={() => setTherapistId('any')}
                  className={cn('glass rounded-[20px] p-5 text-center transition-all cursor-pointer border-2 border-dashed',
                    therapistId === 'any' ? 'ring-2 ring-gold bg-white/70 border-gold' : 'border-white/60')}>
                  <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-blush to-gold-soft flex items-center justify-center mb-3">
                    <Icon name="lotus" size={24} className="text-gold-deep" />
                  </div>
                  <p className="font-semibold text-plum text-sm">Tanpa Preferensi</p>
                  <p className="text-[11px] text-plum-soft mt-1">Kami pilihkan terapis terbaik yang tersedia</p>
                </button>
                {therapists.map((t) => (
                  <button key={t.id} onClick={() => setTherapistId(String(t.id))}
                    className={cn('glass rounded-[20px] p-5 text-center transition-all cursor-pointer',
                      String(therapistId) === String(t.id) && 'ring-2 ring-gold bg-white/70 shadow-lg')}>
                    <img src={t.photo_url} alt={t.name} className="w-16 h-16 rounded-full object-cover mx-auto mb-3 border-2 border-white/80" />
                    <p className="font-semibold text-plum text-sm">{t.name}</p>
                    <p className="text-[11px] text-gold-deep font-semibold">{t.title}</p>
                    <div className="flex justify-center mt-1.5"><Stars value={Math.round(Number(t.rating) || 5)} size={11} /></div>
                  </button>
                ))}
              </div>
              <p className="text-xs text-plum-soft mt-4 glass-chip rounded-2xl px-4 py-3 inline-block">
                Semua terapis kami wanita bersertifikat — Bunda tidak perlu khawatir soal kenyamanan.
              </p>
            </div>
          )}

          {/* ============ STEP 2: JADWAL ============ */}
          {step === 2 && (
            <div>
              <h2 className="font-display text-xl font-semibold text-plum mb-4">Pilih Tanggal & Jam</h2>
              <div className="grid sm:grid-cols-[240px_1fr] gap-5">
                <div>
                  <Field label="Tanggal" required>
                    <input type="date" className={inputCls} value={date}
                      min={todayStr()} max={addDaysStr(settings.booking.max_days ?? 30)}
                      onChange={(e) => setDate(e.target.value)} />
                  </Field>
                  <div className="glass-chip rounded-2xl px-4 py-3 mt-4 text-xs text-plum-soft space-y-1">
                    <p className="flex items-center gap-1.5"><Clock size={12} className="text-gold" /> Durasi total: <b className="text-plum">{duration} menit</b></p>
                    <p>Jam buka: {settings.booking.open_time} – {settings.booking.close_time} WIB</p>
                    <p>Booking min. {settings.booking.lead_hours} jam sebelumnya</p>
                  </div>
                </div>
                <div className="glass rounded-[20px] p-4 min-h-[220px]">
                  {!date ? (
                    <p className="text-sm text-plum-soft text-center py-16">Pilih tanggal untuk melihat jam tersedia</p>
                  ) : slots === null ? (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                      {Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-12" />)}
                    </div>
                  ) : slotInfo?.closed ? (
                    <p className="text-sm text-rose-500 text-center py-16 font-semibold">{slotInfo.reason}</p>
                  ) : slots.length === 0 ? (
                    <p className="text-sm text-plum-soft text-center py-16">Slot penuh di tanggal ini. Coba tanggal lain ya, Bunda.</p>
                  ) : (
                    <>
                      <p className="text-xs font-bold text-plum-soft mb-3 uppercase tracking-wider">Slot tersedia — {formatDateLong(date)}</p>
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                        {slots.map((s) => (
                          <motion.button key={s.time} whileTap={{ scale: 0.94 }}
                            onClick={() => setTime(s.time)}
                            className={cn('rounded-xl py-3 min-h-[48px] text-sm font-bold transition-all cursor-pointer',
                              time === s.time
                                ? 'bg-gradient-to-br from-gold to-gold-deep text-white shadow-lg shadow-gold/40 scale-105'
                                : 'glass-chip text-plum hover:bg-white/80')}>
                            {s.time}
                          </motion.button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ============ STEP 3: DATA DIRI ============ */}
          {step === 3 && (
            <div className="max-w-lg mx-auto space-y-4">
              <h2 className="font-display text-xl font-semibold text-plum">Data Diri Bunda</h2>
              <Field label="Nama Lengkap" required error={errors.name}>
                <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nama Bunda" />
              </Field>
              <Field label="Nomor WhatsApp" required error={errors.phone} hint="Untuk konfirmasi & pengingat booking">
                <input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="08xxxxxxxxxx" inputMode="tel" />
              </Field>
              <Field label="Email" error={errors.email} hint="Opsional — untuk kirim invoice">
                <input type="email" className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@contoh.com" />
              </Field>
              <Field label="Catatan" hint="Alergi, keluhan, sedang hamil/menyusui, dsb.">
                <textarea className={inputCls} rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Contoh: sedang hamil 5 bulan, alergi lavender..." />
              </Field>
            </div>
          )}

          {/* ============ STEP 4: VOUCHER ============ */}
          {step === 4 && (
            <div className="max-w-lg mx-auto">
              <h2 className="font-display text-xl font-semibold text-plum mb-1">Punya Kode Voucher?</h2>
              <p className="text-sm text-plum-soft mb-5">Masukkan kode promo/voucher untuk potongan harga. Lewati bila tidak ada.</p>
              <div className="flex gap-2">
                <input className={cn(inputCls, 'uppercase font-mono tracking-widest')} value={voucherCode}
                  onChange={(e) => setVoucherCode(e.target.value.toUpperCase())} placeholder="MISAL: HEMAT20" />
                <Btn variant="plum" onClick={checkVoucher} className="!px-6 shrink-0">Cek</Btn>
              </div>
              {voucherMsg && (
                <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                  className={cn('mt-3 text-sm font-semibold rounded-2xl px-4 py-3 flex items-center gap-2',
                    voucherMsg.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600')}>
                  {voucherMsg.ok ? <Check size={16} /> : <X size={16} />} {voucherMsg.text}
                </motion.p>
              )}
              {voucher && (
                <GlassCard strong className="mt-4 p-4 flex items-center justify-between">
                  <div>
                    <p className="font-mono font-bold text-gold-deep tracking-widest">{voucher.voucher.code}</p>
                    <p className="text-xs text-plum-soft">{voucher.voucher.description}</p>
                  </div>
                  <p className="font-bold text-emerald-600">-{formatRupiah(voucher.discount)}</p>
                </GlassCard>
              )}
            </div>
          )}

          {/* ============ STEP 5: PEMBAYARAN ============ */}
          {step === 5 && (
            <div className="max-w-lg mx-auto">
              <h2 className="font-display text-xl font-semibold text-plum mb-4">Metode Pembayaran</h2>
              <div className="space-y-3">
                {enabledMethods.map(([key, m]) => (
                  <button key={key} onClick={() => setMethod(key)}
                    className={cn('w-full text-left glass rounded-[20px] p-4.5 p-5 flex items-center gap-4 transition-all cursor-pointer',
                      method === key && 'ring-2 ring-gold bg-white/70 shadow-lg')}>
                    <span className={cn('w-11 h-11 rounded-2xl flex items-center justify-center shrink-0',
                      method === key ? 'bg-gradient-to-br from-gold to-gold-deep text-white' : 'bg-white/70 text-plum-soft')}>
                      <CreditCard size={19} />
                    </span>
                    <span className="flex-1">
                      <span className="block font-semibold text-plum text-sm">{m.label}</span>
                      <span className="block text-xs text-plum-soft mt-0.5">{m.desc}</span>
                    </span>
                    <span className={cn('w-6 h-6 rounded-full border-2 flex items-center justify-center',
                      method === key ? 'bg-gold border-gold text-white' : 'border-plum/25 text-transparent')}>
                      <Check size={13} />
                    </span>
                  </button>
                ))}
              </div>
              <p className="text-xs text-plum-soft mt-4 glass-chip rounded-2xl px-4 py-3">
                {method === 'qris' && 'Scan QRIS setelah booking dibuat. Admin akan verifikasi pembayaran Bunda.'}
                {method === 'transfer' && `Transfer ke ${payment.bank_name} ${payment.bank_account} a.n. ${payment.bank_holder}, lalu unggah bukti.`}
                {method === 'whatsapp' && 'Detail booking akan dikirim ke WhatsApp admin untuk konfirmasi cepat.'}
                {method === 'cash' && `Bayar saat tiba di spa. Opsional DP ${payment.dp_percent}% untuk mengamankan slot.`}
              </p>
            </div>
          )}

          {/* ============ STEP 6: KONFIRMASI ============ */}
          {step === 6 && (
            <div className="max-w-lg mx-auto">
              <h2 className="font-display text-xl font-semibold text-plum mb-4">Ringkasan Booking</h2>
              <GlassCard strong className="p-6 space-y-3.5 text-sm">
                <div className="flex justify-between gap-4"><span className="text-plum-soft">Nama</span><b className="text-plum text-right">{form.name}</b></div>
                <div className="flex justify-between gap-4"><span className="text-plum-soft">WhatsApp</span><b className="text-plum">{form.phone}</b></div>
                <div className="flex justify-between gap-4"><span className="text-plum-soft">Tanggal</span><b className="text-plum text-right">{formatDateLong(date)}</b></div>
                <div className="flex justify-between gap-4"><span className="text-plum-soft">Jam</span><b className="text-plum">{time} WIB ({duration} menit)</b></div>
                <div className="flex justify-between gap-4"><span className="text-plum-soft">Terapis</span>
                  <b className="text-plum">{therapistId === 'any' ? 'Tanpa preferensi' : therapists.find((t) => String(t.id) === String(therapistId))?.name}</b></div>
                <div className="flex justify-between gap-4"><span className="text-plum-soft">Pembayaran</span><b className="text-plum">{PAYMENT_METHODS[method]?.label}</b></div>
                <div className="border-t border-dashed border-plum/15 pt-3 space-y-2">
                  {[...selected, ...addons].map((it, i) => (
                    <div key={i} className="flex justify-between gap-4">
                      <span className="text-plum">{it.name}{it.type === 'addon' && <span className="text-[10px] text-gold-deep font-bold ml-1.5">ADD-ON</span>}</span>
                      <span className="text-plum">{formatRupiah(it.price)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-dashed border-plum/15 pt-3 space-y-1.5">
                  <div className="flex justify-between"><span className="text-plum-soft">Subtotal</span><span className="text-plum">{formatRupiah(subtotal)}</span></div>
                  {discount > 0 && <div className="flex justify-between text-emerald-600 font-semibold"><span>Diskon voucher</span><span>-{formatRupiah(discount)}</span></div>}
                  <div className="flex justify-between text-lg pt-1"><span className="font-display font-bold text-plum">Total</span>
                    <span className="font-display font-bold text-gold-deep">{formatRupiah(total)}</span></div>
                </div>
              </GlassCard>
              <div className="flex items-start gap-3 mt-5 cursor-pointer select-none" onClick={() => setAgree(!agree)} role="checkbox" aria-checked={agree} tabIndex={0}
                onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setAgree(!agree); } }}>
                <span
                  className={cn('w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 mt-0.5 transition-all',
                    agree ? 'bg-gold border-gold text-white' : 'border-plum/30 bg-white/60 text-transparent')}>
                  <Check size={14} />
                </span>
                <span className="text-[13px] text-plum-soft leading-relaxed">
                  Saya menyetujui <a href="/syarat-ketentuan" target="_blank" onClick={(e) => e.stopPropagation()} className="text-gold-deep font-semibold underline">Syarat & Ketentuan</a> serta
                  kebijakan pembatalan (reschedule maks. H-1, pembatalan mendadak dapat dikenakan biaya).
                </span>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Bottom bar */}
      <div className="glass-strong rounded-full mt-8 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 sticky-above-nav z-30">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-wider font-bold text-plum-soft">Total sementara</p>
          <p className="font-display text-lg font-bold text-gold-deep leading-none">{formatRupiah(total)}</p>
        </div>
        <div className="flex gap-2.5">
          {step > 0 && (
            <Btn variant="ghost" onClick={back} className="!min-h-[44px] !px-4"><ChevronLeft size={17} /> Kembali</Btn>
          )}
          {step < 6 ? (
            <Btn onClick={next} shine className="!min-h-[44px] !px-6">Lanjut <ChevronRight size={17} /></Btn>
          ) : (
            <Btn onClick={submit} disabled={submitting} shine className="!min-h-[44px] !px-6">
              {submitting ? 'Memproses...' : 'Buat Booking'} <CheckCircle2 size={17} />
            </Btn>
          )}
        </div>
      </div>
    </div>
  );
}
