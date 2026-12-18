import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, CalendarHeart, CheckCircle2, Circle } from 'lucide-react';
import { api, applySeo, formatRupiah, formatDateLong, cn, BOOKING_STATUS, PAYMENT_STATUS, PAYMENT_METHODS } from '../lib/api';
import { GlassCard, Btn, Field, inputCls, useToast } from '../components/glass';
import { PageHero, Breadcrumb } from '../components/public';

const TIMELINE = ['menunggu_konfirmasi', 'terkonfirmasi', 'selesai'];

export default function BookingCheck() {
  const [params] = useSearchParams();
  const { toast } = useToast();
  const [code, setCode] = useState(params.get('code') || '');
  const [phone, setPhone] = useState('');
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => { applySeo({ title: 'Cek Status Booking' }); }, []);

  const search = async (e) => {
    e?.preventDefault();
    if (!code.trim() || !phone.trim()) {
      toast('Isi kode booking dan nomor WhatsApp ya', 'error');
      return;
    }
    setLoading(true); setSearched(true); setBooking(null);
    try {
      const data = await api.get(`/api/bookings?code=${encodeURIComponent(code.trim())}&phone=${encodeURIComponent(phone.trim())}`);
      setBooking(data);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const statusIdx = booking ? TIMELINE.indexOf(booking.status) : -1;
  const isCancelled = booking && ['dibatalkan', 'ditolak', 'no_show'].includes(booking.status);

  return (
    <div>
      <PageHero title="Cek Status Booking" subtitle="Masukkan kode booking dan nomor WhatsApp yang dipakai saat mendaftar." />
      <div className="max-w-xl mx-auto px-4 sm:px-6 pb-16">
        <Breadcrumb items={[{ label: 'Cek Booking' }]} />
        <GlassCard strong className="p-6">
          <form onSubmit={search} className="space-y-4">
            <Field label="Kode Booking" required>
              <input className={cn(inputCls, 'font-mono tracking-widest uppercase')} value={code} onChange={(e) => setCode(e.target.value)} placeholder="SPA-XXXXXX-XXXX" />
            </Field>
            <Field label="Nomor WhatsApp" required>
              <input className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="08xxxxxxxxxx" inputMode="tel" />
            </Field>
            <Btn type="submit" disabled={loading} className="w-full" shine>
              <Search size={16} /> {loading ? 'Mencari...' : 'Cari Booking Saya'}
            </Btn>
          </form>
        </GlassCard>

        {booking && (
          <GlassCard className="mt-6 p-6">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <p className="font-mono font-bold text-lg text-plum">{booking.code}</p>
                <p className="text-xs text-plum-soft">{booking.customer_name} • {formatDateLong(booking.booking_date)} • {booking.start_time} WIB</p>
              </div>
              <span className={cn('text-xs font-bold px-3 py-1.5 rounded-full', PAYMENT_STATUS[booking.payment_status]?.badge)}>
                {PAYMENT_STATUS[booking.payment_status]?.label}
              </span>
            </div>

            {/* Timeline status */}
            <div className="mt-6">
              {isCancelled ? (
                <p className={cn('text-center text-sm font-bold rounded-2xl px-4 py-3', BOOKING_STATUS[booking.status]?.badge)}>
                  Status: {BOOKING_STATUS[booking.status]?.label}
                </p>
              ) : (
                <div className="flex items-center">
                  {TIMELINE.map((s, i) => (
                    <React.Fragment key={s}>
                      <div className="flex flex-col items-center gap-1 min-w-[64px]">
                        {i <= statusIdx
                          ? <CheckCircle2 size={22} className="text-sage-deep" />
                          : <Circle size={22} className="text-plum/25" />}
                        <span className={cn('text-[10px] font-bold text-center', i <= statusIdx ? 'text-sage-deep' : 'text-plum/40')}>
                          {BOOKING_STATUS[s].label}
                        </span>
                      </div>
                      {i < TIMELINE.length - 1 && (
                        <div className={cn('flex-1 h-[2px] mx-1 rounded mb-5', i < statusIdx ? 'bg-sage-deep' : 'bg-plum/15')} />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-dashed border-plum/15 mt-5 pt-4 space-y-2 text-sm">
              {(booking.items || []).map((it, i) => (
                <div key={i} className="flex justify-between">
                  <span className="text-plum">{it.name}</span><span className="text-plum">{formatRupiah(it.price)}</span>
                </div>
              ))}
              <div className="flex justify-between pt-2 border-t border-dashed border-plum/15">
                <b className="text-plum">Total ({PAYMENT_METHODS[booking.payment_method]?.label})</b>
                <b className="text-gold-deep">{formatRupiah(booking.total)}</b>
              </div>
              <p className="text-xs text-plum-soft pt-1">Terapis: {booking.therapist_name}</p>
            </div>
          </GlassCard>
        )}

        {searched && !booking && !loading && (
          <p className="text-center text-sm text-plum-soft mt-6">
            Tidak menemukan booking? <Link to="/booking" className="text-gold-deep font-bold underline"><CalendarHeart size={13} className="inline" /> Buat booking baru</Link>
          </p>
        )}
      </div>
    </div>
  );
}
