import { createClient } from '@supabase/supabase-js';

// Frontend Supabase client — hanya memakai anon key (aman untuk browser).
// Fallback placeholder agar aplikasi tidak white-screen saat env belum
// diisi (mis. preview lokal / CI tanpa .env). Auth & data memang tidak
// akan berfungsi, tapi UI tetap tampil dan fitur lain tetap jalan.
const URL = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'public-anon-key-placeholder';

// True kalau env build VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY terisi.
// Dipakai halaman login untuk memilih jalur auth:
//  - configured  → supabase-js langsung di browser (jalur normal)
//  - !configured → POST /api/auth/login (verifikasi sisi server), lalu
//    token diset ke klien via supabase.auth.setSession()
export const SUPABASE_CONFIGURED =
  !!import.meta.env.VITE_SUPABASE_URL &&
  !!import.meta.env.VITE_SUPABASE_ANON_KEY &&
  !String(import.meta.env.VITE_SUPABASE_URL).includes('placeholder');

const supabase = createClient(URL, KEY);

export default supabase;
