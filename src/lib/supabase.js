import { createClient } from '@supabase/supabase-js';

// Frontend Supabase client — hanya memakai anon key (aman untuk browser).
// Fallback placeholder agar aplikasi tidak white-screen saat env belum
// diisi (mis. preview lokal / CI tanpa .env). Auth & data memang tidak
// akan berfungsi, tapi UI tetap tampil dan fitur lain tetap jalan.
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co',
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'public-anon-key-placeholder'
);

export default supabase;
