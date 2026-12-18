import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import supabase, { SUPABASE_CONFIGURED } from '../lib/supabase';

const AuthContext = createContext({ user: null, session: null, loading: true, isAdmin: false, authLogin: async () => ({}) });

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  // Cek role admin di tabel profiles (aman: RLS mengizinkan user membaca
  // barisnya sendiri). Kalau gagal (tabel belum ada / RLS ketat), dianggap
  // bukan admin — tidak memblokir sesi biasa.
  const checkRole = useCallback(async (u) => {
    if (!u) { setIsAdmin(false); return; }
    try {
      const { data } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', u.id)
        .single();
      setIsAdmin(data?.role === 'super_admin');
    } catch {
      setIsAdmin(false);
    }
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
      if (session?.user) await checkRole(session.user);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
      if (session?.user) checkRole(session.user);
      else setIsAdmin(false);
    });

    return () => subscription.unsubscribe();
  }, [checkRole]);

  /**
   * Login hybrid (prompt #3 item 69-71):
   *  1) Jalur normal — supabase-js signInWithPassword di browser.
   *  2) Fallback — kalau env build frontend kosong (klien placeholder),
   *     atau fetch gagal karena URL placeholder: verifikasi via server
   *     POST /api/auth/login, lalu setSession agar klien tetap berfungsi
   *     (penyimpanan token, realtime, dst.).
   * Selalu melempar Error ber-pesan ramah untuk ditampilkan di UI.
   */
  const authLogin = useCallback(async (email, password) => {
    let data = null;

    if (SUPABASE_CONFIGURED) {
      const res = await supabase.auth.signInWithPassword({ email, password });
      if (!res.error) data = res.data;
    }

    if (!data) {
      // Jalur server: /api/auth/login (service role memverifikasi sandi +
      // role super_admin di tabel profiles).
      const r = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const payload = await r.json().catch(() => null);
      if (!r.ok || !payload?.access_token) {
        // 503 = env server belum diisi; 401 = kredensial salah; 403 = bukan admin
        throw new Error(payload?.error || (r.status === 503
          ? 'Layanan belum dikonfigurasi — env Supabase belum diisi di Vercel'
          : 'Email atau kata sandi salah'));
      }
      // Set session ke klien supabase-js supaya penyimpanan token, pembaruan
      // otomatis, dan seluruh query berikutnya bekerja seperti login normal.
      const { error: setErr } = await supabase.auth.setSession({
        access_token: payload.access_token,
        refresh_token: payload.refresh_token,
      });
      if (setErr) throw new Error('Sesi gagal disimpan: ' + setErr.message);
      data = { user: payload.user };
    }

    return data;
  }, []);

  return (
    <AuthContext.Provider value={{ user, session, loading, isAdmin, authLogin }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
