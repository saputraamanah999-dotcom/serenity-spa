import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Copy, MessageCircle, CalendarPlus, Upload, FileText, Clock } from 'lucide-react';
import { api, applySeo, formatRupiah, formatDateLong, waLink, buildWaBookingMessage, icsDataUri, toMin, cn, BOOKING_STATUS, PAYMENT_STATUS, uploadImage } from '../lib/api';
import { useSettings } from '../context/SettingsContext';
import { GlassCard, Btn, LoadingScreen, useToast } from '../components/glass';

function Confetti() {
  const colors = ['#C9A66B', '#F8E1E4', '#A9B8A1', '#EFC6CD', '#E9D9BE'];
  const pieces = Array.from({ length: 40 }).map((_, i) => ({
    left: Math.random() * 100,
    delay: Math.random() * 1.4,
    duration: 2.6 + Math.random() * 2,
    color: colors[i % colors.length],
    size: 7 + Math.random() * 7,
  }));
  return (
    <>
      {pieces.map((p, i) => (
        <span key={i} className="confetti-piece" style={{
          left: `${p.left}vw`, background: p.color, width: p.size, height: p.size * 1.4,
          animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s`,
        }} />
      ))}
    </>
  );
}

export default function BookingSuccess() {
  const [params] = useSearchParams();
  const code = params.get('code');
  const { settings } = useSettings();
  const { toast } = useToast();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    applySeo({ title: 'Booking Berhasil — Terima kasih!' });
    if (!code) { setLoading(false); return; }
    api.get(`/api/bookings?code=${encodeURIComponent(code)}`)
      .then(setBooking).catch(() => {}).finally(() => setLoading(false));
  }, [code]);

  if (loading) return <LoadingScreen label="Memuat detail booking..." />;
  if (!booking) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-semibold text-plum">Booking tidak ditemukan</h1>
        <Link to="/booking"><Btn className="mt-6">Buat Booking Baru</Btn></Link>
      </div>
    );
  }

  const b = settings.business;
  const servicesStr = (booking.items || []).map((i) => i.name).join(', ');
  const duration = (booking.items || []).reduce((s, i) => s + (i.duration || 0), 0);
  const waMsg = buildWaBookingMessage(settings.templates.wa_booking, {
    spaName: b.name, name: booking.customer_name, code: booking.code,
    services: servicesStr, date: formatDateLong(booking.booking_date),
    time: `${booking.start_time} WIB`, total: formatRupiah(booking.total),
  });

  const copyCode = () => { navigator.clipboard?.writeText(booking.code); toast('Kode booking disalin!'); };
  const copyAcc = () => { navigator.clipboard?.writeText(settings.payment.bank_account.replace(/\s/g, '')); toast('Nomor rekening disalin!'); };

  const uploadProof = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file, 'proofs');
      const updated = await api.put('/api/bookings', { id: booking.id, payment_proof_url: url, payment_status: 'menunggu_verifikasi' });
      setBooking(updated);
      toast('Bukti bayar terunggah! Admin akan segera verifikasi.');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-12 pb-16">
      <Confetti />
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-sage to-sage-deep flex items-center justify-center shadow-xl shadow-sage/40 pop-circle">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path className="draw-check" d="M20 6L9 17l-5-5" />
          </svg>
        </div>
        <h1 className="font-display text-3xl md:text-4xl font-semibold text-plum mt-6">Yeay, Booking Terkirim!</h1>
        <p className="text-plum-soft mt-2">Terima kasih, Bunda {booking.customer_name}. Simpan kode booking ini baik-baik ya.</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <GlassCard strong className="mt-8 p-6 text-center">
          <p className="text-xs uppercase tracking-[0.25em] font-bold text-plum-soft">Kode Booking</p>
          <button onClick={copyCode} className="font-mono text-3xl md:text-4xl font-bold text-gold-deep tracking-wider mt-2 flex items-center gap-3 mx-auto cursor-pointer hover:scale-105 transition-transform">
            {booking.code} <Copy size={20} className="text-plum-soft" />
          </button>
          <div className="flex flex-wrap justify-center gap-2 mt-4">
            <span className={cn('text-xs font-bold px-3 py-1.5 rounded-full', BOOKING_STATUS[booking.status]?.badge)}>
              {BOOKING_STATUS[booking.status]?.label}
            </span>
            <span className={cn('text-xs font-bold px-3 py-1.5 rounded-full', PAYMENT_STATUS[booking.payment_status]?.badge)}>
              {PAYMENT_STATUS[booking.payment_status]?.label}
            </span>
          </div>
        </GlassCard>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        <GlassCard className="mt-5 p-6 space-y-3 text-sm">
          <div className="flex justify-between gap-4"><span className="text-plum-soft">Layanan</span><b className="text-plum text-right">{servicesStr}</b></div>
          <div className="flex justify-between"><span className="text-plum-soft">Tanggal</span><b className="text-plum">{formatDateLong(booking.booking_date)}</b></div>
          <div className="flex justify-between"><span className="text-plum-soft">Jam</span><b className="text-plum">{booking.start_time} – {booking.end_time} WIB</b></div>
          <div className="flex justify-between"><span className="text-plum-soft">Terapis</span><b className="text-plum">{booking.therapist_name}</b></div>
          <div className="flex justify-between border-t border-dashed border-plum/15 pt-3">
            <span className="font-display font-bold text-plum">Total</span>
            <span className="font-display text-xl font-bold text-gold-deep">{formatRupiah(booking.total)}</span>
          </div>
        </GlassCard>
      </motion.div>

      {/* Instruksi pembayaran */}
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
        {booking.payment_method === 'qris' && (
          <GlassCard strong className="mt-5 p-6 text-center">
            <h3 className="font-display font-semibold text-lg text-plum">Bayar dengan QRIS</h3>
            <p className="text-xs text-plum-soft mt-1">Scan menggunakan aplikasi e-wallet / m-banking apa pun</p>
            <img src={settings.payment.qris_image} alt="Kode QRIS" className="w-56 mx-auto mt-4 rounded-2xl border border-white/70 shadow-lg" />
            <p className="text-xs text-plum-soft mt-3">Nominal: <b className="text-plum">{formatRupiah(booking.total)}</b></p>
          </GlassCard>
        )}
        {booking.payment_method === 'transfer' && (
          <GlassCard strong className="mt-5 p-6 text-center">
            <h3 className="font-display font-semibold text-lg text-plum">Transfer Bank</h3>
            <p className="text-sm text-plum-soft mt-2">{settings.payment.bank_name}</p>
            <button onClick={copyAcc} className="font-mono text-2xl font-bold text-plum mt-1 flex items-center gap-2 mx-auto cursor-pointer hover:text-gold-deep transition-colors">
              {settings.payment.bank_account} <Copy size={16} />
            </button>
            <p className="text-xs text-plum-soft">a.n. {settings.payment.bank_holder} • Nominal <b className="text-plum">{formatRupiah(booking.total)}</b></p>
          </GlassCard>
        )}
        {booking.payment_method === 'whatsapp' && (
          <GlassCard strong className="mt-5 p-6 text-center">
            <h3 className="font-display font-semibold text-lg text-plum">Konfirmasi via WhatsApp</h3>
            <p className="text-sm text-plum-soft mt-2 max-w-sm mx-auto">Klik tombol di bawah untuk mengirim detail booking ke admin. Booking Bunda akan langsung dikonfirmasi.</p>
            <a href={waLink(b.whatsapp, waMsg)} target="_blank" rel="noreferrer">
              <Btn variant="sage" className="mt-4"><MessageCircle size={17} /> Kirim ke WhatsApp Admin</Btn>
            </a>
          </GlassCard>
        )}
        {booking.payment_method === 'cash' && (
          <GlassCard strong className="mt-5 p-6 text-center">
            <h3 className="font-display font-semibold text-lg text-plum">Bayar di Tempat</h3>
            <p className="text-sm text-plum-soft mt-2 max-w-sm mx-auto">
              Datanglah 10 menit lebih awal dan bayar di kasir. Tunjukkan kode booking Bunda kepada resepsionis.
            </p>
          </GlassCard>
        )}

        {(booking.payment_method === 'qris' || booking.payment_method === 'transfer') && (
          <GlassCard className="mt-4 p-6 text-center">
            <h3 className="font-display font-semibold text-plum">Sudah bayar? Unggah bukti</h3>
            <p className="text-xs text-plum-soft mt-1 mb-4">Admin akan verifikasi maksimal 15 menit pada jam operasional.</p>
            {booking.payment_proof_url ? (
              <div>
                <img src={booking.payment_proof_url} alt="Bukti bayar" className="w-40 mx-auto rounded-2xl shadow-md" />
                <p className="text-xs text-emerald-600 font-bold mt-2 flex items-center justify-center gap-1"><Check size={13} /> Bukti terunggah — menunggu verifikasi</p>
              </div>
            ) : (
              <label className="inline-flex">
                <input type="file" accept="image/*" className="hidden" onChange={uploadProof} disabled={uploading} />
                <Btn variant="outline" as="span" className="cursor-pointer" onClick={(e) => e.currentTarget.parentElement.querySelector('input').click()}>
                  <Upload size={16} /> {uploading ? 'Mengunggah...' : 'Pilih Foto Bukti'}
                </Btn>
              </label>
            )}
          </GlassCard>
        )}
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="flex flex-wrap justify-center gap-3 mt-7">
        <a href={icsDataUri({
          title: `${b.name} — ${servicesStr}`,
          description: `Kode booking: ${booking.code}. Datang 10 menit lebih awal.`,
          date: booking.booking_date, startTime: booking.start_time, durationMin: duration,
          location: `${b.address}, ${b.city}`,
        })} download={`booking-${booking.code}.ics`}>
          <Btn variant="glass"><CalendarPlus size={16} /> Tambah ke Kalender</Btn>
        </a>
        <Link to="/booking/cek"><Btn variant="outline"><Clock size={16} /> Cek Status Booking</Btn></Link>
        <Link to="/"><Btn variant="ghost">Kembali ke Beranda</Btn></Link>
      </motion.div>
    </div>
  );
}
