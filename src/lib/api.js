// ============================================================
// Helper API + format + konstanta bersama untuk seluruh aplikasi
// ============================================================

async function request(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    // Respons bukan JSON valid (mis. HTML/JS fallback di dev) — jangan diam-diam
    // mengembalikan null; lempar error agar .catch() di pemanggil berjalan.
    throw new Error(`Respons tidak valid dari ${path} (${res.status})`);
  }
  if (!res.ok) {
    throw new Error((data && data.error) || `Request gagal (${res.status})`);
  }
  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) }),
  put: (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body) }),
  del: (path, body) => request(path, { method: 'DELETE', body: JSON.stringify(body) }),
};

// ---------- Format ----------
export const formatRupiah = (n) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(n) || 0);

// Format rupiah ringkas untuk kartu statistik (mis. Rp 1,45 jt)
export const formatCompactRupiah = (n) => {
  const v = Number(n) || 0;
  if (v >= 1_000_000_000) return `Rp ${(v / 1_000_000_000).toLocaleString('id-ID', { maximumFractionDigits: 2 })} M`;
  if (v >= 1_000_000) return `Rp ${(v / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 2 })} jt`;
  if (v >= 10_000) return `Rp ${(v / 1000).toLocaleString('id-ID', { maximumFractionDigits: 0 })} rb`;
  return formatRupiah(v);
};

export const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export const MONTH_NAMES = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

export function formatDateLong(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr + (dateStr.length === 10 ? 'T00:00:00' : ''));
  if (isNaN(d)) return dateStr;
  return `${DAY_NAMES[d.getDay()]}, ${d.getDate()} ${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatDateShort(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr + (dateStr.length === 10 ? 'T00:00:00' : ''));
  if (isNaN(d)) return dateStr;
  return `${d.getDate()} ${MONTH_NAMES[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`;
}

export function formatDateTime(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  return `${d.getDate()} ${MONTH_NAMES[d.getMonth()].slice(0, 3)} ${d.getFullYear()}, ${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`;
}

export function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'baru saja';
  if (m < 60) return `${m} menit lalu`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} jam lalu`;
  const d = Math.floor(h / 24);
  return `${d} hari lalu`;
}

// ---------- Waktu ----------
export const toMin = (t) => {
  const [h, m] = String(t || '0:0').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};
export const toTime = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
export const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export const addDaysStr = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// ---------- Status konstanta ----------
export const BOOKING_STATUS = {
  menunggu_konfirmasi: { label: 'Menunggu Konfirmasi', badge: 'bg-amber-100 text-amber-700 border border-amber-200', dot: '#F59E0B' },
  terkonfirmasi: { label: 'Terkonfirmasi', badge: 'bg-blue-100 text-blue-700 border border-blue-200', dot: '#3B82F6' },
  selesai: { label: 'Selesai', badge: 'bg-emerald-100 text-emerald-700 border border-emerald-200', dot: '#10B981' },
  dibatalkan: { label: 'Dibatalkan', badge: 'bg-rose-100 text-rose-600 border border-rose-200', dot: '#F43F5E' },
  ditolak: { label: 'Ditolak', badge: 'bg-rose-100 text-rose-700 border border-rose-200', dot: '#E11D48' },
  no_show: { label: 'No-Show', badge: 'bg-slate-200 text-slate-600 border border-slate-300', dot: '#64748B' },
};

export const PAYMENT_STATUS = {
  belum_bayar: { label: 'Belum Bayar', badge: 'bg-amber-100 text-amber-700 border border-amber-200' },
  menunggu_verifikasi: { label: 'Menunggu Verifikasi', badge: 'bg-indigo-100 text-indigo-700 border border-indigo-200' },
  dp: { label: 'DP Terbayar', badge: 'bg-cyan-100 text-cyan-700 border border-cyan-200' },
  lunas: { label: 'Lunas', badge: 'bg-emerald-100 text-emerald-700 border border-emerald-200' },
  gagal: { label: 'Gagal', badge: 'bg-rose-100 text-rose-700 border border-rose-200' },
  refund: { label: 'Refund', badge: 'bg-purple-100 text-purple-700 border border-purple-200' },
};

export const PAYMENT_METHODS = {
  qris: { label: 'QRIS', desc: 'Scan kode QR — semua e-wallet & m-banking' },
  transfer: { label: 'Transfer Bank', desc: 'Transfer manual + unggah bukti' },
  whatsapp: { label: 'Konfirmasi WhatsApp', desc: 'Kirim detail booking ke admin via WA' },
  cash: { label: 'Bayar di Tempat', desc: 'Bayar tunai/EDC saat tiba di spa' },
};

export const SERVICE_CATEGORIES = ['Massage', 'Facial', 'Body Treatment', 'Hair Spa', 'Refleksi', 'Mom & Baby', 'Couple'];

// ---------- Default settings (fallback bila DB kosong) ----------
export const DEFAULT_SETTINGS = {
  business: {
    name: 'Serenity Spa',
    tagline: 'Ruang Tenang untuk Bunda Tercinta',
    address: 'Jl. Kenanga Raya No. 88, Kebayoran Baru',
    city: 'Jakarta Selatan',
    phone: '+62217258899',
    whatsapp: '6281290008899',
    email: 'halo@serenityspa.id',
    instagram: 'https://instagram.com/serenityspa.id',
    facebook: 'https://facebook.com/serenityspa.id',
    tiktok: 'https://tiktok.com/@serenityspa.id',
    youtube: '',
    maps_embed: 'https://www.google.com/maps?q=-6.2383,106.7989&output=embed',
    lat: -6.2383,
    lng: 106.7989,
    parking: 'Parkir gratis di basement gedung (masuk dari Jl. Kenanga Raya)',
    landmark: 'Seberang Taman Kenanga, 200 m dari Halte Kebayoran',
    price_range: 'Rp85.000 – Rp850.000',
  },
  booking: {
    open_time: '09:00',
    close_time: '21:00',
    slot_interval: 30,
    buffer_min: 15,
    lead_hours: 3,
    max_days: 30,
    closed_days: [],
  },
  payment: {
    methods: { qris: true, transfer: true, whatsapp: true, cash: true },
    qris_image: '/qris-placeholder.svg',
    bank_name: 'BCA',
    bank_account: '8820 1122 33',
    bank_holder: 'Serenity Spa Jakarta',
    dp_percent: 30,
    tax_percent: 0,
    gateway_note: 'Integrasi payment gateway (Midtrans/Xendit) siap ditambahkan — isi API key di server untuk mengaktifkan QRIS dinamis & VA otomatis.',
  },
  addons: [
    { name: 'Aromaterapi Pilihan', price: 25000 },
    { name: 'Hot Stone Tambahan', price: 40000 },
    { name: 'Masker Wajah Collagen', price: 35000 },
    { name: 'Ear Candle', price: 30000 },
  ],
  announcement: { active: true, text: 'Promo Desember: Diskon 20% semua paket Couple Spa — kode HEMAT20' },
  seo: {
    title: 'Serenity Spa — Spa Premium & Pijat Refleksi Jakarta Selatan',
    description: 'Serenity Spa: spa premium untuk Bunda di Jakarta Selatan. Massage, facial, body scrub, prenatal & couple spa dengan terapis bersertifikat. Booking online mudah.',
    keywords: 'spa jakarta selatan, pijat refleksi, massage ibu hamil, facial glow, couple spa, prenatal massage jakarta',
  },
  theme: { primary: '#C9A66B' },
  templates: {
    wa_booking: 'Halo Admin {spa_name}, saya {name} telah melakukan booking.\n\nKode Booking: *{code}*\nLayanan: {services}\nTanggal: {date}\nJam: {time}\nTotal: {total}\n\nMohon konfirmasi ketersediaan saya. Terima kasih.',
  },
};

export function mergeSettings(remote) {
  const out = { ...DEFAULT_SETTINGS };
  if (remote && typeof remote === 'object') {
    for (const k of Object.keys(DEFAULT_SETTINGS)) {
      if (remote[k] !== undefined && remote[k] !== null) {
        if (Array.isArray(DEFAULT_SETTINGS[k])) out[k] = remote[k];
        else out[k] = { ...DEFAULT_SETTINGS[k], ...remote[k] };
      }
    }
  }
  return out;
}

// ---------- WhatsApp helper ----------
export function waLink(number, message) {
  const n = String(number || '').replace(/[^0-9]/g, '');
  return `https://wa.me/${n}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
}

export function buildWaBookingMessage(template, { spaName, name, code, services, date, time, total }) {
  return (template || DEFAULT_SETTINGS.templates.wa_booking)
    .replaceAll('{spa_name}', spaName || '')
    .replaceAll('{name}', name || '')
    .replaceAll('{code}', code || '')
    .replaceAll('{services}', services || '')
    .replaceAll('{date}', date || '')
    .replaceAll('{time}', time || '')
    .replaceAll('{total}', total || '');
}

// ---------- SEO hook ringan ----------
export function applySeo({ title, description, keywords }) {
  if (title) document.title = title;
  const setMeta = (name, content, prop = false) => {
    if (!content) return;
    let el = document.querySelector(prop ? `meta[property="${name}"]` : `meta[name="${name}"]`);
    if (!el) {
      el = document.createElement('meta');
      if (prop) el.setAttribute('property', name); else el.setAttribute('name', name);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };
  setMeta('description', description);
  setMeta('keywords', keywords);
  setMeta('og:title', title, true);
  setMeta('og:description', description, true);
  setMeta('twitter:title', title, true);
  setMeta('twitter:description', description, true);
}

// ---------- Upload gambar via API (Supabase Storage) ----------
export function uploadImage(file, bucket = 'media') {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64 = String(reader.result).split(',')[1];
        const res = await api.post('/api/upload', {
          fileName: `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_')}`,
          fileBase64: base64,
          contentType: file.type,
          bucket,
        });
        resolve(res.url);
      } catch (e) { reject(e); }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file'));
    reader.readAsDataURL(file);
  });
}

// ---------- ICS (tambah ke kalender) ----------
export function icsDataUri({ title, description, date, startTime, durationMin, location }) {
  const dt = date.replaceAll('-', '');
  const st = startTime.replace(':', '') + '00';
  const endMin = toMin(startTime) + (durationMin || 60);
  const et = toTime(endMin).replace(':', '') + '00';
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SerenitySpa//Booking//ID',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@serenityspa`,
    `DTSTART:${dt}T${st}`,
    `DTEND:${dt}T${et}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${(description || '').replace(/\n/g, '\\n')}`,
    `LOCATION:${location || ''}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  return `data:text/calendar;charset=utf8,${encodeURIComponent(ics)}`;
}

export function csvDownload(filename, rows) {
  const csv = rows.map((r) => r.map((c) => `"${String(c ?? '').replaceAll('"', '""')}"`).join(',')).join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const cn = (...args) => args.filter(Boolean).join(' ');
