import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, Crown, CalendarHeart, Star, Mail, KeyRound, Gift } from 'lucide-react';
import supabase from '../lib/supabase';
import { signInWithGoogle } from '../lib/googleAuth';
import { api, applySeo, formatRupiah, formatDateLong, cn, BOOKING_STATUS, waLink } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { GlassCard, Btn, Field, inputCls, useToast, LoadingScreen } from '../components/glass';
import { PageHero, Breadcrumb } from '../components/public';

const TIERS = [
  { name: 'Silver', min: 0, color: 'from-slate-300 to-slate-400', perk: 'Poin setiap kunjungan' },
  { name: 'Gold', min: 100, color: 'from-gold to-gold-deep', perk: 'Prioritas slot akhir pekan' },
  { name: 'Platinum', min: 300, color: 'from-plum to-plum-deep', perk: 'Voucher ultah + upgrade gratis' },
];

export default function Member() {
  const { user, loading } = useAuth();
  const { settings } = useSettings();
  const { toast } = useToast();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [bookings, setBookings] = useState(null);

  useEffect(() => { applySeo({ title: `Akun Member — ${settings.business.name}` }); }, [settings]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        let list = await api.get(`/api/bookings?email=${encodeURIComponent(user.email)}`);
        const metaPhone = user.user_metadata?.phone;
        if (metaPhone) {
          const byPhone = await api.get(`/api/bookings?phone=${encodeURIComponent(metaPhone)}`);
          const ids = new Set(list.map((b) => b.id));
          list = [...list, ...byPhone.filter((b) => !ids.has(b.id))];
        }
        setBookings(list);
      } catch { setBookings([]); }
    };
    load();
  }, [user]);

  const points = useMemo(() => {
    if (!bookings) return 0;
    return bookings.filter((b) => b.status === 'selesai')
      .reduce((s, b) => s + Math.round((b.total || 0) / 10000), 0);
  }, [bookings]);

  const tier = useMemo(() => {
    let t = TIERS[0];
    for (const x of TIERS) if (points >= x.min) t = x;
    return t;
  }, [points]);
  const nextTier = TIERS[TIERS.indexOf(tier) + 1];

  const submitEmail = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { data: { full_name: name, phone } },
        });
        if (error) throw error;
        toast('Pendaftaran berhasil! Selamat datang, Bunda.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast('Selamat datang kembali!');
      }
    } catch (err) {
      toast(err.message === 'Invalid login credentials' ? 'Email atau password salah' : err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingScreen />;

  // ---------- Belum login ----------
  if (!user) {
    return (
      <div>
        <PageHero title="Akun Member" subtitle="Masuk untuk melihat riwayat booking, poin loyalitas, dan penawaran khusus member." />
        <div className="max-w-md mx-auto px-4 sm:px-6 pb-16">
          <GlassCard strong className="p-7">
            <div className="flex rounded-full bg-white/50 p-1 mb-6">
              {['login', 'signup'].map((m) => (
                <button key={m} onClick={() => setMode(m)}
                  className={cn('flex-1 rounded-full py-2.5 text-sm font-bold transition-all cursor-pointer',
                    mode === m ? 'bg-plum text-white shadow-md' : 'text-plum-soft')}>
                  {m === 'login' ? 'Masuk' : 'Daftar Baru'}
                </button>
              ))}
            </div>
            <form onSubmit={submitEmail} className="space-y-4">
              {mode === 'signup' && (
                <>
                  <Field label="Nama Lengkap" required>
                    <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} required placeholder="Nama Bunda" />
                  </Field>
                  <Field label="Nomor WhatsApp" hint="Agar riwayat booking lama ikut tampil">
                    <input className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="08xxxxxxxxxx" />
                  </Field>
                </>
              )}
              <Field label="Email" required>
                <div className="relative">
                  <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-plum-soft/50" />
                  <input type="email" className={cn(inputCls, 'pl-11')} value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="email@contoh.com" />
                </div>
              </Field>
              <Field label="Password" required hint={mode === 'signup' ? 'Minimal 6 karakter' : undefined}>
                <div className="relative">
                  <KeyRound size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-plum-soft/50" />
                  <input type="password" className={cn(inputCls, 'pl-11')} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} placeholder="••••••" />
                </div>
              </Field>
              <Btn type="submit" disabled={busy} className="w-full" shine>
                {busy ? 'Memproses...' : mode === 'login' ? 'Masuk' : 'Daftar & Masuk'}
              </Btn>
            </form>
            <div className="flex items-center gap-3 my-5">
              <span className="flex-1 h-px bg-plum/10" /><span className="text-xs text-plum-soft">atau</span><span className="flex-1 h-px bg-plum/10" />
            </div>
            <Btn variant="glass" className="w-full" onClick={() => signInWithGoogle(settings.business.name)}>
              <svg width="17" height="17" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.1a7.16 7.16 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/></svg>
              Lanjutkan dengan Google
            </Btn>
            <p className="text-[11px] text-plum-soft text-center mt-4">Booking tanpa akun juga bisa — akun hanya untuk melacak riwayat & poin.</p>
          </GlassCard>
        </div>
      </div>
    );
  }

  // ---------- Sudah login ----------
  return (
    <div>
      <PageHero title={`Halo, ${user.user_metadata?.full_name || 'Bunda'}`} subtitle="Senang bertemu kembali. Ini ringkasan akun Bunda." />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pb-16">
        <Breadcrumb items={[{ label: 'Akun Member' }]} />

        {/* Kartu poin */}
        <div className={cn('rounded-[26px] p-7 text-white bg-gradient-to-br shadow-xl relative overflow-hidden', tier.color === 'from-plum to-plum-deep' ? 'from-plum to-plum-deep' : tier.color === 'from-gold to-gold-deep' ? 'from-gold to-gold-deep' : 'from-slate-400 to-slate-500')}>
          <div className="blob w-56 h-56 bg-white/20 -top-16 -right-16" />
          <div className="relative flex flex-wrap items-center justify-between gap-5">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] opacity-80 font-bold flex items-center gap-1.5"><Crown size={14} /> Member {tier.name}</p>
              <p className="font-display text-5xl font-bold mt-2">{points} <span className="text-lg font-body font-semibold">poin</span></p>
              <p className="text-sm opacity-85 mt-2">{tier.perk}</p>
              {nextTier && (
                <div className="mt-3 max-w-xs">
                  <div className="h-2 rounded-full bg-white/25 overflow-hidden">
                    <div className="h-full bg-white/90 rounded-full" style={{ width: `${Math.min((points / nextTier.min) * 100, 100)}%` }} />
                  </div>
                  <p className="text-[11px] mt-1.5 opacity-80">{nextTier.min - points} poin lagi menuju {nextTier.name}</p>
                </div>
              )}
            </div>
            <div className="text-right space-y-2">
              <p className="text-xs opacity-75">{user.email}</p>
              <p className="text-xs opacity-75">1 poin = Rp10.000 treatment selesai</p>
              <button onClick={() => supabase.auth.signOut()}
                className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/20 hover:bg-white/30 rounded-full px-4 py-2 transition-colors cursor-pointer">
                <LogOut size={13} /> Keluar
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mt-9 mb-4">
          <h2 className="font-display text-2xl font-semibold text-plum">Riwayat Booking</h2>
          <Link to="/booking"><Btn className="!min-h-[42px] !py-2 !px-5 !text-xs" shine><CalendarHeart size={15} /> Booking Baru</Btn></Link>
        </div>

        {bookings === null ? <LoadingScreen label="Memuat riwayat..." /> : bookings.length === 0 ? (
          <GlassCard className="p-10 text-center">
            <Gift size={34} className="mx-auto text-gold mb-3" />
            <p className="font-display text-xl font-semibold text-plum">Belum ada booking</p>
            <p className="text-sm text-plum-soft mt-2">Yuk mulai perjalanan relaksasi Bunda hari ini.</p>
            <Link to="/booking"><Btn className="mt-5" shine>Booking Sekarang</Btn></Link>
          </GlassCard>
        ) : (
          <div className="space-y-3">
            {bookings.map((bk) => (
              <GlassCard key={bk.id} className="p-4.5 p-5 flex flex-wrap items-center gap-4">
                <div className="min-w-0 flex-1">
                  <p className="font-mono font-bold text-plum text-sm">{bk.code}</p>
                  <p className="text-xs text-plum-soft mt-0.5">{(bk.items || []).map((i) => i.name).join(', ')}</p>
                  <p className="text-xs text-plum-soft">{formatDateLong(bk.booking_date)} • {bk.start_time} WIB • {bk.therapist_name}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gold-deep">{formatRupiah(bk.total)}</p>
                  <span className={cn('inline-block text-[11px] font-bold px-2.5 py-1 rounded-full mt-1', BOOKING_STATUS[bk.status]?.badge)}>
                    {BOOKING_STATUS[bk.status]?.label}
                  </span>
                </div>
              </GlassCard>
            ))}
          </div>
        )}

        <GlassCard className="mt-8 p-5 text-center text-sm text-plum-soft">
          Ada kendala dengan booking? <a className="text-gold-deep font-bold underline" href={waLink(settings.business.whatsapp, `Halo ${settings.business.name}, saya member (${user.email}) butuh bantuan.`)} target="_blank" rel="noreferrer">Chat admin</a> kapan saja.
        </GlassCard>
      </div>
    </div>
  );
}
