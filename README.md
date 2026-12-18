# Serenity Spa — Website Full-Stack Spa Premium (Glassmorphism)

Website spa lengkap siap produksi: halaman publik, katalog layanan & paket, booking multi-step dengan pencegahan double-booking, pembayaran (QRIS / Transfer / WhatsApp / Cash), akun member dengan poin loyalitas, dan admin panel lengkap untuk mengelola seluruh konten tanpa coding.

## Tech Stack

| Kebutuhan | Implementasi |
|---|---|
| Frontend | React 19 + TypeScript (Vite), Tailwind CSS v4, Framer Motion, Lucide |
| Backend | Vercel Serverless API Routes (`api/*.js`) |
| Database | Supabase (PostgreSQL) via `@supabase/supabase-js` |
| Auth | Supabase Auth (email/password + Google OAuth) |
| Storage | Supabase Storage (bucket `media` untuk gambar & bukti bayar) |
| Notifikasi | Tabel `notifications` + polling lonceng admin tiap 15 detik |

> **Catatan adaptasi dari PDF:** PDF meminta Next.js; lingkungan build ini memakai **Vite + React** dengan API serverless Vercel — semua fitur inti (booking anti-bentrok, pembayaran, admin CRUD, SEO) tetap terimplementasi penuh. Integrasi **Firebase (FCM/Firestore)** dan **payment gateway (Midtrans/Xendit)** disiapkan sebagai titik integrasi namun **tidak diaktifkan tanpa konfigurasi** (sesuai instruksi PDF: jangan menganggap integrasi eksternal aktif). Slot-nya ada di Pengaturan → Pembayaran dan di dokumentasi bawah.

## Menjalankan Lokal

```bash
npm install
npm run dev      # frontend http://localhost:5173
npm run build    # produksi (tsc + vite build)
```

Env yang dibutuhkan (sudah terisi di `.env` / Vercel):
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server)
- `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (client)
- `VITE_GOOGLE_CLIENT_ID`, `VITE_GOOGLE_AUTH_PROXY` (Google sign-in)

## Akun Demo

- **Admin:** `admin@serenityspa.id` / `serenity123` → buka `/admin`
- Member/pelanggan: daftar sendiri di `/member` (email atau Google)

## Fitur Utama

**Publik:** Beranda (hero, statistik count-up, layanan unggulan 3D-tilt, paket, proses, terapis, promo countdown, testimoni carousel, galeri masonry, FAQ, peta), katalog layanan (filter kategori + pencarian + sorting), detail layanan, paket, terapis, galeri lightbox, blog, testimoni + kirim ulasan (moderasi), promo & voucher, FAQ, kontak + Maps, halaman legal, 404 estetik.

**Booking 7 langkah:** layanan/paket multi-pilih + add-on → terapis (atau otomatis) → tanggal & slot real-time → data diri → voucher → metode bayar → konfirmasi. Slot dihitung dari jam buka, jadwal kerja terapis, buffer antar sesi, hari libur, dan lead-time — **server menolak slot yang bentrok** (anti double booking). Halaman sukses: kode booking `SPA-YYMMDD-XXXX`, instruksi bayar, upload bukti, kirim WA otomatis, unduh ICS kalender. Cek status via kode + nomor WA di `/booking/cek`.

**Member:** login email/Google, riwayat booking, poin loyalitas (1 poin per Rp10.000 treatment selesai), tier Silver/Gold/Platinum.

**Admin (`/admin`):** Dashboard (kartu statistik + sparkline, grafik booking, donut pembayaran, layanan terlaris, jam tersibuk, jadwal hari ini), Manajemen Booking (filter/cari, konfirmasi/tolak/selesai/batal/no-show, verifikasi bukti bayar, reschedule anti-bentrok, booking manual walk-in, cetak invoice, chat WA 1 klik), Kalender bulanan, Pelanggan/CRM (segmentasi VIP/Baru/Tidak Aktif, export CSV), CRUD Layanan/Paket/Terapis (+jadwal kerja)/Voucher/Promo/Galeri/Blog/FAQ, Moderasi Testimoni, Pesan Masuk, Laporan (grafik + export CSV), Notifikasi realtime, Pengaturan (profil bisnis, metode & rekening pembayaran, upload QRIS, aturan booking, hari libur, add-on, pengumuman, template WA, SEO global).

## Skema Database (16 tabel)

`services`, `packages`, `therapists`, `therapist_schedules` (FK), `bookings` (FK therapist, items jsonb, kode unik), `vouchers`, `reviews`, `gallery`, `blog_posts`, `faqs`, `promos`, `contact_messages`, `newsletter_subscribers`, `notifications`, `holidays`, `settings` (key-value jsonb).

## Struktur Proyek

```
api/          18 serverless routes (bookings, availability, stats, settings, dll)
src/
  components/ glass.jsx (UI glass), charts.jsx (SVG charts), public.jsx, admin.jsx
  pages/      20 halaman publik
  pages/admin/ 13 halaman admin
  context/    AuthContext, SettingsContext
  lib/        api helpers, supabase client, googleAuth
public/       images, favicon.svg, qris-placeholder.svg, robots.txt, llms.txt, manifest
```

## Panduan Deploy (Vercel)

1. Push repo ke GitHub → Import di Vercel (framework: Vite).
2. Isi Environment Variables sesuai daftar di atas.
3. Deploy. Semua route `/api/*` otomatis menjadi serverless function.
4. Domain custom: Settings → Domains di Vercel. Setelah live: daftarkan ke Google Search Console, submit `/sitemap.xml`.

## Checklist Google Business Profile (Local SEO)

1. Buat/klaim profil di business.google.com, kategori utama: **Day Spa**; tambahan: Massage Therapist, Facial Spa.
2. NAP harus sama persis dengan website (Nama, Alamat, Telepon) — atur di Admin → Pengaturan → Profil Bisnis.
3. Upload minimal 10 foto asli (ruangan, terapis, treatment).
4. Isi jam operasional, atribut (mis. "khusus wanita"), dan tautan booking ke `/booking`.
5. Balas semua ulasan; posting promo mingguan; isi Q&A dengan FAQ dari website.

## Mengaktifkan Integrasi Eksternal (Opsional)

- **Midtrans/Xendit (QRIS dinamis & VA):** buat akun, simpan server key sebagai env (`MIDTRANS_SERVER_KEY`), lalu ganti alur di `api/bookings.js` untuk membuat charge dan terima webhook di `api/payment-webhook.js` (buat file baru; verifikasi signature).
- **Firebase FCM/Firestore:** buat project Firebase, simpan konfigurasi sebagai env, lalu kirim pesan ke koleksi/antrean saat booking dibuat (titik integrasi: setelah insert `notifications` di `api/bookings.js`).
- **Email (Resend/SMTP):** simpan API key di env dan kirim setelah booking dibuat/diubah.

Semua data bisnis (nama, alamat, WA, rekening, QRIS) adalah **placeholder** yang bisa diganti kapan pun dari **Admin → Pengaturan**.
