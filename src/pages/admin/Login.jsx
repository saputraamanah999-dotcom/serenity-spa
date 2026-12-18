import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, KeyRound, LogIn, Eye, EyeOff, AlertTriangle } from 'lucide-react';
import supabase, { SUPABASE_CONFIGURED } from '../../lib/supabase';
import { signInWithGoogle } from '../../lib/googleAuth';
import { useAuth } from '../../context/AuthContext';
import { Btn, Field, inputCls, useToast } from '../../components/glass';
import { applySeo, cn } from '../../lib/api';

// Terjemahkan error auth ke pesan yang ramah (prompt #3 item 69)
function friendlyAuthError(err) {
  const m = String(err?.message || err || '').toLowerCase();
  if (m.includes('invalid login credentials')) return 'Email atau kata sandi salah';
  if (m.includes('email not confirmed')) return 'Email belum dikonfirmasi';
  if (m.includes('over_request_rate_limit') || m.includes('too many')) return 'Terlalu banyak percobaan — tunggu 1 menit lalu coba lagi';
  if (m.includes('failed to fetch') || m.includes('networkerror')) return 'Layanan belum dikonfigurasi — koneksi ke server auth gagal';
  if (m.includes('layanan belum')) return err.message; // sudah ramah dari AuthContext
  return err?.message || 'Login gagal — coba lagi';
}

export default function AdminLogin() {
  const { user, loading, authLogin } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => { applySeo({ title: 'Login Admin' }); }, []);
  useEffect(() => { if (!loading && user) navigate('/admin', { replace: true }); }, [user, loading, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await authLogin(email, password);
      toast('Selamat datang, Admin!');
      navigate('/admin');
    } catch (err) {
      toast(friendlyAuthError(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const forgot = async () => {
    if (!email) return toast('Isi email dulu, lalu klik Lupa kata sandi', 'info');
    if (!SUPABASE_CONFIGURED) return toast('Layanan belum dikonfigurasi — atur ulang sandi lewat Supabase > Authentication > Users', 'error');
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + '/member' });
      if (error) throw error;
      toast('Tautan reset kata sandi dikirim ke email Anda', 'success');
    } catch (err) {
      toast(friendlyAuthError(err), 'error');
    }
  };

  return (
    <div className="min-h-screen mesh-bg flex items-center justify-center p-4 relative overflow-hidden">
      <div className="blob w-96 h-96 bg-blush -top-20 -left-20" />
      <div className="blob w-80 h-80 bg-gold-soft bottom-0 right-0" style={{ animationDelay: '-6s' }} />
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-sm">
        <div className="glass-strong rounded-[28px] p-8">
          <div className="text-center mb-7">
            <img src="/favicon.svg" alt="Logo" className="w-14 h-14 mx-auto mb-3 drop-shadow-lg" />
            <h1 className="font-display text-2xl font-bold text-plum">Admin Panel</h1>
            <p className="text-xs text-plum-soft mt-1">Masuk untuk mengelola website spa</p>
          </div>

          {!SUPABASE_CONFIGURED && (
            <div className="mb-5 rounded-2xl border border-amber-300/60 bg-amber-50/80 dark:bg-amber-400/10 px-4 py-3 flex gap-2.5 text-[12px] leading-relaxed text-amber-800 dark:text-amber-200">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              <span>
                Mode fallback: kredensial diverifikasi lewat server (env frontend belum terisi).
                Bila login tetap gagal, isi env di Vercel lalu redeploy — lihat <b>ADMIN-GUIDE.md</b>.
              </span>
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <Field label="Email">
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-plum-soft/50" />
                <input type="email" className={cn(inputCls, 'pl-11')} value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" placeholder="admin@serenityspa.id" />
              </div>
            </Field>
            <Field label="Password">
              <div className="relative">
                <KeyRound size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-plum-soft/50" />
                <input
                  type={showPw ? 'text' : 'password'}
                  className={cn(inputCls, 'pl-11 pr-12')}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  aria-label={showPw ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg text-plum-soft hover:text-plum cursor-pointer"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </Field>
            <Btn type="submit" disabled={busy} className="w-full" shine>
              <LogIn size={16} /> {busy ? 'Memeriksa...' : 'Masuk Dashboard'}
            </Btn>
          </form>

          <div className="flex items-center justify-between mt-3">
            <button type="button" onClick={forgot} className="text-xs font-semibold text-gold-deep hover:underline cursor-pointer">
              Lupa kata sandi?
            </button>
          </div>

          <div className="flex items-center gap-3 my-5">
            <span className="flex-1 h-px bg-plum/10" /><span className="text-xs text-plum-soft">atau</span><span className="flex-1 h-px bg-plum/10" />
          </div>
          <Btn variant="glass" className="w-full" onClick={() => signInWithGoogle('Serenity Spa Admin')}>
            <svg width="17" height="17" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.1a7.16 7.16 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/></svg>
            Masuk dengan Google
          </Btn>
          <p className="text-[11px] text-plum-soft text-center mt-5">
            Demo: <b>admin@serenityspa.id</b> / <b>serenity123</b>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
