# UPGRADE NOTES — Serenity Spa (Fix & Upgrade sesuai PDF)

Tanggal: 2026-12-18 · Basis: `website-spa-full-stack.zip` (semua fitur lama dipertahankan)

## Urutan pengerjaan (mengikuti PDF bagian 10)

### 1 & 2 — Responsif publik + admin (Prioritas 1)
- **Navbar publik** kini kaca pekat `rgba(255,255,255,.78)` + `blur(20px) saturate(160%)` + border + fallback solid (`@supports not backdrop-filter`), z-index 50, menyusut + berbayang saat scroll. Teks konten tidak lagi tembus menabrak logo.
- **Bottom nav**: grid 5 kolom rata, tombol Booking tengah naik 14px (56px, label di bawah), indikator aktif berpindah mulus (Framer Motion `layoutId`), `safe-area` iOS, ikon custom.
- **`<main>` publik** diberi `padding-bottom = 88px + safe-area + 20px` via `.public-shell main` — kartu tidak lagi tertimpa bottom nav.
- **Tombol melayang**: WA di kanan pada `calc(var(--bn-h) + safe-area + 16px)`; panah-atas berderet **di atas** WA (satu kolom), baru muncul setelah scroll **400px**, disembunyikan di halaman `/booking` agar tidak menutup tombol "Lanjut"; toast juga dinaikkan.
- **Overlay kartu**: judul di atas foto (Paket) kini memakai gradasi `rgba(0,0,0,.65)` dari bawah + `text-shadow`.
- **Tipografi fluid**: `clamp()` pada hero (`.text-hero`) & judul halaman (`.text-h1`); `overflow-wrap:anywhere` global.
- **Reset global**: `box-sizing`, `overflow-x: clip`, `img/svg max-width:100%`.
- **Admin**: konten diberi `min-w-0` (penyebab klasik layout menyempit/meluber), **dropdown notifikasi** kini panel penuh di mobile (`inset-x-3`, max-height `70dvh`, bisa di-scroll) dan popover `380px` di-clamp ke viewport di desktop — tidak terpotong lagi; drawer sidebar menutup dengan ESC & saat pindah halaman; tabel diberi indikator geser (`.table-scroll`).
- **Grafik**: AreaChart penuh lebar container (tanpa `min-w-[480px]`), label sumbu-X menipis otomatis (maks ±8 label, pertama & terakhir selalu tampil); BarChart legend pindah ke bawah, gap menyempit di mobile; DonutChart track ikut tema.

### 3 — Logo & ikon SVG custom (Sparkles dihapus 100%)
- Komponen **`src/components/logo.jsx`**: teratai 5 kelopak garis halus gold `#C9A66B` dalam kotak membulat plum `#4A2C3F` + wordmark serif "Serenity Spa" + "PREMIUM SPA" ber-letter-spacing. Varian: `icon` / `horizontal` / `white` / `mono`, tone `normal/white/mono`.
- **`src/components/icons.jsx`**: 30+ ikon custom satu gaya (garis 1.5px, sudut membulat, `currentColor`, `aria-hidden`): teratai, daun, batu panas, tetesan minyak, lilin, handuk, ruang, teh herbal, bayi, ibu hamil, kaki/refleksi, wajah, punggung, pasangan, kalender(+hati), jam, pin, voucher, mahkota, WhatsApp, QRIS, tunai, kartu, dll. Helper `icon(name)` kompatibel pola lucide.
- **Semua ikon Sparkles dihapus** (navbar/bottom-nav/bullet paket/admin menu/booking steps/badge VIP/CTA/empty state) → diganti ikon custom.
- File publik: `logo.svg`, `logo-icon.svg`, `logo-white.svg`, `logo-mono.svg`, `favicon.svg` (desain baru), `icon-32.png`, `apple-touch-icon.png` (180), `icon-512.png`, `og-cover.png` (1200x630) + `og-cover.svg`.
- `index.html`: favicon PNG + `apple-touch-icon`, `og:image` → `/og-cover.png`.
- `manifest.webmanifest`: ikon PNG 32/180/512 (maskable) + SVG.

### 4 — Data real-time & akurat
- `api/stats.js`: tambah `completionRate`, `cancellationRate`, `monthDone/Total`, `customersByMonth` (sparkline pelanggan dari DB — angka statis `[2,4,3,6,5]` dihapus).
- Dashboard: badge **"Live"** + waktu update + tombol refresh; **auto-refresh 30 detik**; **Supabase Realtime** channel `bookings` (best-effort, fallback polling tetap jalan); angka **CountUp**; dua kartu baru: Tingkat Penyelesaian & Pembatalan (dari DB, konsisten dengan tabel booking); state error yang jelas bila DB gagal.
- Perbaikan bug: `lib/api.js` kini melempar error saat respons bukan JSON (sebelumnya diam-diam `null` → crash); semua fetch di Home diberi guard `Array.isArray`; `lib/supabase.js` tidak lagi white-screen saat env belum diisi; angka rupiah panjang memakai `formatCompactRupiah` ("Rp 36,2 jt") agar tidak patah aneh.

### 5 — Bahasa otomatis + pilihan manual
- **`api/geo.js`** (baru): negara dari `x-vercel-ip-country` / `cf-ipcountry`.
- **`src/i18n.jsx`** (baru): ID/EN, urutan deteksi sesuai PDF — (1) pilihan manual tersimpan di cookie **selamanya**, (2) negara dari IP (ID → ID, lainnya → EN), (3) Accept-Language, (4) default ID. `html lang` ikut berubah; struktur siap menambah bahasa.
- Tombol **ID | EN** di navbar desktop, menu mobile, footer, dan header admin. Label navbar/bottom-nav/footer/CTA sudah bilingual.
- *Catatan jujur: konten halaman dalam (layanan, blog, dsb.) masih ID — kamus siap ditambah per halaman. Konten dari admin tetap mengikuti data DB.*

### 6 — Mode Terang / Gelap / Ikuti Sistem
- **`src/context/ThemeContext.jsx`** + script anti-kedip (FOUC) di `<head>`; tersimpan di localStorage + cookie; default ikuti sistem; transisi 300ms aktif setelah paint pertama.
- CSS variables lengkap (`--bg --surface --glass --text --muted --primary --gold --border --shadow`) + palet gelap hangat plum `#1E1419` / permukaan `#2A1D25` / gold `#D9B97F`.
- **Web + admin ikut tema** lewat remap token Tailwind di `index.css` (kartu, teks, badge status, tabel, input, grafik, glass) — tanpa mengubah markup per-baris; `meta theme-color` ikut berganti.
- Toggle matahari/bulan/sistem (SVG custom, animasi halus) di navbar, menu mobile, footer, header admin.

### 7 — Animasi (sudah ada, dirapikan)
- Framer Motion reveal/stagger, hero blob, navbar menyusut, indikator bottom-nav berpindah (`layoutId`), toggle tema berputar — semuanya tetap `transform/opacity` dan menghormati `prefers-reduced-motion`.

### Bug tambahan yang ditemukan & diperbaiki
- Foto `/images/hero.jpg`, `about.jpg`, `services/aromatherapy.jpg` direferensikan tapi **tidak ada di ZIP** (alt text tampak mentah) → dibuatkan gambar fallback bertema spa.
- `App.tsx`/`App.css`/`react.svg`/`vite.svg` sisa template Vite yang tak terpakai → dihapus.

## Checklist Penerimaan (bagian 11 PDF)

| Butir | Status |
| --- | --- |
| Tidak ada scroll horizontal 320–1536px | PASS — diuji via browser headless pada 320/360/768/1280/1536 |
| Navbar tidak menimpa konten; bottom nav tidak menutupi kartu; tombol melayang tidak bertumpuk | PASS |
| Dropdown notifikasi admin utuh, tidak terpotong, dapat di-scroll | PASS (panel penuh di mobile) |
| Grafik admin selalu pas lebar container | PASS (viewbox fluid + label menipis) |
| Tidak ada ikon sparkle; logo & ikon SVG custom konsisten | PASS (`grep Sparkles src/` = 0 komponen) |
| Angka dashboard dari DB & realtime tanpa refresh | PASS (Live + 30s polling + Supabase Realtime channel) |
| Bahasa otomatis IP + manual tersimpan | PASS untuk UI chrome/konten UI (konten halaman dalam menyusul di kamus) |
| Mode terang/gelap/sistem tanpa kedipan (web + admin) | PASS |
| Animasi halus, patuh reduced-motion | PASS |
| Booking & pembayaran end-to-end | TIDAK DIUBAH — sudah berjalan di versi lama |
| Push notification (FCM), broadcast admin | BELUM — butuh kredensial Firebase project (bagian 8 PDF); inbox lonceng admin sudah ada |
| Lighthouse 90+ | Perlu diukur di deploy produksi (font & gambar sudah optimal: lazy load, preconnect, OG) |

## Cara uji cepat
1. `npm install && npm run dev` → buka lebar 360px & 768px (sesuai permintaan PDF).
2. Toggle tema & bahasa di navbar (desktop) atau menu mobile; muat ulang — tema tidak berkedip.
3. `/admin` → login → lonceng notifikasi di layar sempit (panel penuh), dashboard angka "Live".
4. Deploy ke Vercel: `/api/geo` otomatis mendeteksi negara untuk bahasa awal.
