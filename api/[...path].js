// ============================================================
// SERENITY SPA — SINGLE CATCH-ALL API (api/[...path].js)
// ============================================================
// Seluruh endpoint /api/* digabung ke dalam SATU Serverless Function.
// Alasan: paket Hobby Vercel membatasi maksimal 12 functions per
// deployment, sedangkan versi lama punya 21 file di folder api/.
// Dengan satu catch-all, limit tidak pernah tersentuh lagi — dan
// menambah endpoint baru cukup tambahkan handler + entri di ROUTES.
//
// Jalur URL dan perilaku 100% identik dengan versi lama
// (frontend tidak perlu diubah sama sekali):
//   GET   /api/geo, /api/settings, /api/stats, /api/availability
//   CRUD  /api/services, /api/packages, /api/therapists,
//         /api/bookings, /api/vouchers, /api/promos, /api/gallery,
//         /api/blog, /api/faqs, /api/reviews, /api/contact,
//         /api/newsletter, /api/notifications, /api/holidays
//   POST  /api/upload
// ============================================================

import { createClient } from '@supabase/supabase-js';

// ---------- Klien database (dahulu api/db-client.js) ----------
const PROJECT_REF = process.env.FULLSTACK_PROJECT_REF || '';
const RESTORE_URL = process.env.FULLSTACK_RESTORE_API_URL || '';

let _restoreTriggered = false;
function triggerRestore() {
  if (_restoreTriggered || !PROJECT_REF || !RESTORE_URL) return;
  _restoreTriggered = true;
  fetch(RESTORE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ project_ref: PROJECT_REF }),
  }).catch(() => {});
  setTimeout(() => { _restoreTriggered = false; }, 60000);
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    global: {
      fetch: async (url, options) => {
        const res = await fetch(url, options);
        if (!res.ok && res.status >= 500) triggerRestore();
        return res;
      },
    },
  }
);

// ---------- Helper bersama ----------
const toMin = (t) => {
  const [h, m] = String(t || '0:0').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};
const toTime = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

const OCCUPYING = ['menunggu_konfirmasi', 'terkonfirmasi', 'selesai'];

async function getSettings() {
  const { data } = await supabase.from('settings').select('*');
  const out = {};
  (data || []).forEach((r) => { out[r.key] = r.value; });
  return out;
}

function genCode() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let rand = '';
  for (let i = 0; i < 4; i++) rand += chars[Math.floor(Math.random() * chars.length)];
  return `SPA-${ymd}-${rand}`;
}

async function findFreeTherapist({ therapists, bookings, date, dayOfWeek, startMin, endMin, buffer, preferredId }) {
  const isFree = (tid) =>
    !bookings.some((b) =>
      String(b.therapist_id) === String(tid) &&
      toMin(b.start_time) < endMin + buffer && startMin < toMin(b.end_time) + buffer
    );
  const covers = (t) =>
    (t.therapist_schedules || []).some(
      (sc) => sc.day_of_week === dayOfWeek && sc.active !== false && toMin(sc.start_time) <= startMin && toMin(sc.end_time) >= endMin
    );
  if (preferredId) {
    const t = therapists.find((x) => String(x.id) === String(preferredId));
    if (!t) return { error: 'Terapis tidak ditemukan atau tidak aktif' };
    if (!covers(t)) return { error: 'Terapis tidak bertugas pada jam tersebut' };
    if (!isFree(t.id)) return { error: 'Slot terapis bentrok dengan booking lain. Silakan pilih jam lain.' };
    return { therapist: t };
  }
  const free = therapists.filter((t) => covers(t) && isFree(t.id));
  if (!free.length) return { error: 'Tidak ada terapis tersedia pada jam tersebut. Silakan pilih jam lain.' };
  return { therapist: free[Math.floor(Math.random() * free.length)] };
}

// ============================================================
// GET /api/geo — deteksi negara dari header edge (Vercel/Cloudflare)
// untuk bahasa otomatis. Tidak menyimpan data pribadi.
// ============================================================
async function hGeo(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'no-store');
  const country =
    req.headers['x-vercel-ip-country'] ||
    req.headers['cf-ipcountry'] ||
    null;
  res.status(200).json({ country: country || null });
}

// ============================================================
// GET /api/availability?date=YYYY-MM-DD&duration=90&therapist_id=
// Menghitung slot tersedia: jam buka - jadwal terapis - booking
// yang sudah ada (dengan buffer). Mencegah double booking.
// ============================================================
async function hAvailability(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const { date, duration, therapist_id } = req.query;
    if (!date) return res.status(400).json({ error: 'Parameter date wajib diisi' });
    const dur = Math.max(parseInt(duration || '60', 10), 15);

    const settings = await getSettings();
    const bk = settings.booking || {};
    const openMin = toMin(bk.open_time || '09:00');
    const closeMin = toMin(bk.close_time || '21:00');
    const interval = Math.max(parseInt(bk.slot_interval || 30, 10), 15);
    const buffer = parseInt(bk.buffer_min ?? 15, 10);
    const leadHours = parseFloat(bk.lead_hours ?? 3);
    const closedDays = bk.closed_days || [];

    const dayOfWeek = new Date(date + 'T00:00:00').getDay();

    // Hari tutup mingguan
    if (closedDays.includes(dayOfWeek)) {
      return res.status(200).json({ slots: [], closed: true, reason: 'Spa tutup pada hari ini' });
    }

    // Hari libur khusus
    const { data: holidays } = await supabase.from('holidays').select('*').eq('date', date);
    if (holidays && holidays.length) {
      return res.status(200).json({ slots: [], closed: true, reason: `Libur: ${holidays[0].name}` });
    }

    // Terapis aktif + jadwal hari ini
    const { data: therapists, error: tErr } = await supabase
      .from('therapists').select('*, therapist_schedules(*)').eq('active', true);
    if (tErr) throw tErr;

    // Booking yang menempati slot pada tanggal tsb
    const { data: bookings, error: bErr } = await supabase
      .from('bookings')
      .select('therapist_id, start_time, end_time, status')
      .eq('booking_date', date)
      .in('status', OCCUPYING);
    if (bErr) throw bErr;

    // Lead time untuk hari ini
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const minStartToday = nowMin + leadHours * 60;

    const isFree = (tid, s, e) =>
      !bookings.some((b) =>
        String(b.therapist_id) === String(tid) &&
        toMin(b.start_time) < e + buffer && s < toMin(b.end_time) + buffer
      );

    const slots = [];
    for (let s = openMin; s + dur <= closeMin; s += interval) {
      const e = s + dur;
      if (date === todayStr && s < minStartToday) continue;

      let freeIds;
      if (therapist_id && therapist_id !== 'any') {
        const t = (therapists || []).find((x) => String(x.id) === String(therapist_id));
        if (!t) { freeIds = []; }
        else {
          const covers = (t.therapist_schedules || []).some(
            (sc) => sc.day_of_week === dayOfWeek && sc.active !== false && toMin(sc.start_time) <= s && toMin(sc.end_time) >= e
          );
          freeIds = covers && isFree(t.id, s, e) ? [t.id] : [];
        }
      } else {
        freeIds = (therapists || [])
          .filter((t) =>
            (t.therapist_schedules || []).some(
              (sc) => sc.day_of_week === dayOfWeek && sc.active !== false && toMin(sc.start_time) <= s && toMin(sc.end_time) >= e
            ) && isFree(t.id, s, e)
          )
          .map((t) => t.id);
      }
      if (freeIds.length) slots.push({ time: toTime(s), end: toTime(e), therapists: freeIds });
    }

    return res.status(200).json({ slots, closed: false, open: bk.open_time, close: bk.close_time });
  } catch (err) {
    console.error('API availability error:', err);
    res.status(500).json({ error: err.message });
  }
}

// ============================================================
// CRUD /api/services
// ============================================================
async function hServices(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { all, slug } = req.query;
      let q = supabase.from('services').select('*').order('sort_order', { ascending: true });
      if (slug) {
        const { data, error } = await q.eq('slug', slug).maybeSingle();
        if (error) throw error;
        return res.status(200).json(data);
      }
      if (all !== '1') q = q.eq('active', true);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body;
      const { data, error } = await supabase.from('services').insert({
        name: b.name, slug: b.slug, category: b.category, description: b.description,
        benefits: b.benefits, duration_min: b.duration_min, price: b.price,
        image_url: b.image_url, rating: b.rating ?? 4.9, reviews_count: b.reviews_count ?? 0,
        featured: !!b.featured, active: b.active !== false, sort_order: b.sort_order ?? 99,
      }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const b = req.body;
      if (!b.id) return res.status(400).json({ error: 'id wajib diisi' });
      const { id, created_at, ...rest } = b;
      const { data, error } = await supabase.from('services').update(rest).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('services').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API services error:', err);
    res.status(500).json({ error: err.message });
  }
}

// ============================================================
// CRUD /api/packages
// ============================================================
async function hPackages(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { all, slug } = req.query;
      if (slug) {
        const { data, error } = await supabase.from('packages').select('*').eq('slug', slug).maybeSingle();
        if (error) throw error;
        return res.status(200).json(data);
      }
      let q = supabase.from('packages').select('*').order('sort_order', { ascending: true });
      if (all !== '1') q = q.eq('active', true);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body;
      const { data, error } = await supabase.from('packages').insert({
        name: b.name, slug: b.slug, description: b.description, duration_min: b.duration_min,
        price: b.price, original_price: b.original_price, image_url: b.image_url,
        badge: b.badge || null, items: b.items || [], active: b.active !== false, sort_order: b.sort_order ?? 99,
      }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const b = req.body;
      if (!b.id) return res.status(400).json({ error: 'id wajib diisi' });
      const { id, created_at, ...rest } = b;
      const { data, error } = await supabase.from('packages').update(rest).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('packages').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API packages error:', err);
    res.status(500).json({ error: err.message });
  }
}

// ============================================================
// CRUD /api/therapists (+ jadwal kerja therapist_schedules)
// ============================================================
async function hTherapists(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { all } = req.query;
      let q = supabase.from('therapists').select('*, therapist_schedules(*)').order('id', { ascending: true });
      if (all !== '1') q = q.eq('active', true);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body;
      const { data, error } = await supabase.from('therapists').insert({
        name: b.name, title: b.title, specializations: b.specializations, bio: b.bio,
        photo_url: b.photo_url, rating: b.rating ?? 4.9, active: b.active !== false,
      }).select().single();
      if (error) throw error;
      if (Array.isArray(b.schedules) && b.schedules.length) {
        const rows = b.schedules.filter((s) => s.active !== false).map((s) => ({
          therapist_id: data.id, day_of_week: s.day_of_week, start_time: s.start_time, end_time: s.end_time, active: true,
        }));
        if (rows.length) await supabase.from('therapist_schedules').insert(rows);
      }
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const b = req.body;
      if (!b.id) return res.status(400).json({ error: 'id wajib diisi' });
      const { id, created_at, therapist_schedules, schedules, ...rest } = b;
      const { data, error } = await supabase.from('therapists').update(rest).eq('id', id).select().single();
      if (error) throw error;
      if (Array.isArray(schedules)) {
        await supabase.from('therapist_schedules').delete().eq('therapist_id', id);
        const rows = schedules.filter((s) => s.active !== false).map((s) => ({
          therapist_id: id, day_of_week: s.day_of_week, start_time: s.start_time, end_time: s.end_time, active: true,
        }));
        if (rows.length) await supabase.from('therapist_schedules').insert(rows);
      }
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      await supabase.from('therapist_schedules').delete().eq('therapist_id', id);
      const { error } = await supabase.from('therapists').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API therapists error:', err);
    res.status(500).json({ error: err.message });
  }
}

// ============================================================
// CRUD /api/bookings — inti sistem. POST membuat booking dengan
// pengecekan bentrok terapis (anti double booking) sisi server.
// ============================================================
async function hBookings(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    // ---------- GET: daftar (admin) / cek status (publik) ----------
    if (req.method === 'GET') {
      const { code, phone, email, status, date, limit } = req.query;

      if (code && phone) {
        const { data, error } = await supabase
          .from('bookings').select('*')
          .ilike('code', String(code).trim())
          .eq('phone', String(phone).trim())
          .maybeSingle();
        if (error) throw error;
        if (!data) return res.status(404).json({ error: 'Booking tidak ditemukan. Periksa kembali kode booking & nomor WhatsApp.' });
        return res.status(200).json(data);
      }
      if (code) {
        const { data, error } = await supabase.from('bookings').select('*').ilike('code', String(code).trim()).maybeSingle();
        if (error) throw error;
        if (!data) return res.status(404).json({ error: 'Booking tidak ditemukan' });
        return res.status(200).json(data);
      }
      if (phone || email) {
        let q = supabase.from('bookings').select('*').order('created_at', { ascending: false });
        if (phone) q = q.eq('phone', String(phone).trim());
        else q = q.eq('email', String(email).trim());
        const { data, error } = await q;
        if (error) throw error;
        return res.status(200).json(data);
      }

      let q = supabase.from('bookings').select('*').order('created_at', { ascending: false }).limit(parseInt(limit || '500', 10));
      if (status) q = q.eq('status', status);
      if (date) q = q.eq('booking_date', date);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }

    // ---------- POST: buat booking ----------
    if (req.method === 'POST') {
      const b = req.body;
      if (!b.customer_name || !b.phone) return res.status(400).json({ error: 'Nama dan nomor WhatsApp wajib diisi' });
      if (!Array.isArray(b.items) || !b.items.length) return res.status(400).json({ error: 'Pilih minimal satu layanan/paket' });
      if (!b.booking_date || !b.start_time) return res.status(400).json({ error: 'Tanggal dan jam wajib dipilih' });

      const settings = await getSettings();
      const bk = settings.booking || {};
      const buffer = parseInt(bk.buffer_min ?? 15, 10);

      const duration = b.items.reduce((s, it) => s + (parseInt(it.duration) || 0), 0) || 60;
      const startMin = toMin(b.start_time);
      const endMin = startMin + duration;
      const dayOfWeek = new Date(b.booking_date + 'T00:00:00').getDay();

      // Validasi hari tutup / libur
      const { data: holidays } = await supabase.from('holidays').select('id').eq('date', b.booking_date);
      if (holidays && holidays.length) return res.status(409).json({ error: 'Tanggal tersebut spa libur. Silakan pilih tanggal lain.' });
      if ((bk.closed_days || []).includes(dayOfWeek)) return res.status(409).json({ error: 'Spa tutup pada hari tersebut.' });

      // Batas min/max booking
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const target = new Date(b.booking_date + 'T00:00:00');
      const diffDays = Math.round((target - today) / 86400000);
      if (diffDays < 0) return res.status(400).json({ error: 'Tanggal booking tidak boleh mundur' });
      if (diffDays > (bk.max_days ?? 30)) return res.status(400).json({ error: `Maksimal booking ${bk.max_days ?? 30} hari ke depan` });

      const { data: therapists } = await supabase.from('therapists').select('*, therapist_schedules(*)').eq('active', true);
      const { data: dayBookings } = await supabase
        .from('bookings').select('therapist_id, start_time, end_time, status')
        .eq('booking_date', b.booking_date).in('status', OCCUPYING);

      const found = await findFreeTherapist({
        therapists: therapists || [], bookings: dayBookings || [],
        date: b.booking_date, dayOfWeek, startMin, endMin, buffer,
        preferredId: b.therapist_id,
      });
      if (found.error) return res.status(409).json({ error: found.error });

      // ---------- Voucher ----------
      const subtotal = b.items.reduce((s, it) => s + (Number(it.price) || 0), 0);
      let discount = 0;
      let voucherCode = null;
      if (b.voucher_code) {
        const { data: v } = await supabase.from('vouchers').select('*').ilike('code', b.voucher_code.trim()).eq('active', true).maybeSingle();
        if (v) {
          const notExpired = !v.valid_until || v.valid_until >= b.booking_date;
          const hasQuota = v.quota == null || (v.used_count || 0) < v.quota;
          const meetsMin = subtotal >= (v.min_spend || 0);
          if (notExpired && hasQuota && meetsMin) {
            discount = v.discount_type === 'percent'
              ? Math.round((subtotal * Number(v.discount_value)) / 100)
              : Math.min(Number(v.discount_value), subtotal);
            voucherCode = v.code;
            await supabase.from('vouchers').update({ used_count: (v.used_count || 0) + 1 }).eq('id', v.id);
          }
        }
      }
      const taxPercent = parseFloat(settings.payment?.tax_percent || 0);
      const tax = Math.round(((subtotal - discount) * taxPercent) / 100);
      const total = subtotal - discount + tax;

      // ---------- Simpan dengan kode unik ----------
      let booking = null;
      let lastErr = null;
      for (let attempt = 0; attempt < 5 && !booking; attempt++) {
        const code = genCode();
        const { data, error } = await supabase.from('bookings').insert({
          code,
          customer_name: b.customer_name.trim(),
          phone: b.phone.trim(),
          email: (b.email || '').trim(),
          notes: (b.notes || '').trim(),
          booking_date: b.booking_date,
          start_time: toTime(startMin),
          end_time: toTime(endMin),
          therapist_id: found.therapist.id,
          therapist_name: found.therapist.name,
          items: b.items,
          subtotal, discount, tax, total,
          voucher_code: voucherCode,
          payment_method: b.payment_method || 'cash',
          payment_status: 'belum_bayar',
          status: 'menunggu_konfirmasi',
        }).select().single();
        if (error) { lastErr = error; if (String(error.message).includes('duplicate')) continue; throw error; }
        booking = data;
      }
      if (!booking) throw lastErr || new Error('Gagal membuat booking');

      await supabase.from('notifications').insert({
        type: 'booking_baru',
        title: 'Booking baru masuk',
        message: `${booking.customer_name} — ${booking.items.map((i) => i.name).join(', ')} \u2022 ${booking.booking_date} ${booking.start_time}`,
        link: '/admin/booking',
      });

      return res.status(201).json(booking);
    }

    // ---------- PUT: update status / pembayaran / reschedule ----------
    if (req.method === 'PUT') {
      const b = req.body;
      if (!b.id) return res.status(400).json({ error: 'id wajib diisi' });
      const patch = {};
      ['status', 'payment_status', 'payment_proof_url', 'admin_note'].forEach((k) => {
        if (b[k] !== undefined) patch[k] = b[k];
      });

      // Reschedule = ubah tanggal/jam/terapis dengan cek bentrok ulang
      if (b.booking_date || b.start_time || b.therapist_id !== undefined) {
        const { data: cur } = await supabase.from('bookings').select('*').eq('id', b.id).single();
        if (!cur) return res.status(404).json({ error: 'Booking tidak ditemukan' });
        const newDate = b.booking_date || cur.booking_date;
        const newStart = b.start_time || cur.start_time;
        const duration = (cur.items || []).reduce((s, it) => s + (parseInt(it.duration) || 0), 0) || 60;
        const startMin = toMin(newStart);
        const endMin = startMin + duration;
        const settings = await getSettings();
        const buffer = parseInt(settings.booking?.buffer_min ?? 15, 10);
        const dayOfWeek = new Date(newDate + 'T00:00:00').getDay();
        const { data: therapists } = await supabase.from('therapists').select('*, therapist_schedules(*)').eq('active', true);
        const { data: dayBookings } = await supabase
          .from('bookings').select('id, therapist_id, start_time, end_time')
          .eq('booking_date', newDate).in('status', OCCUPYING).neq('id', b.id);
        const found = await findFreeTherapist({
          therapists: therapists || [], bookings: dayBookings || [],
          date: newDate, dayOfWeek, startMin, endMin, buffer,
          preferredId: b.therapist_id !== undefined ? b.therapist_id : cur.therapist_id,
        });
        if (found.error) return res.status(409).json({ error: found.error });
        patch.booking_date = newDate;
        patch.start_time = toTime(startMin);
        patch.end_time = toTime(endMin);
        patch.therapist_id = found.therapist.id;
        patch.therapist_name = found.therapist.name;
      }

      const { data, error } = await supabase.from('bookings').update(patch).eq('id', b.id).select().single();
      if (error) throw error;

      if (b.status || b.payment_status) {
        const labelMap = {
          terkonfirmasi: 'Booking dikonfirmasi', selesai: 'Treatment selesai',
          dibatalkan: 'Booking dibatalkan', ditolak: 'Booking ditolak', no_show: 'Pelanggan no-show',
        };
        await supabase.from('notifications').insert({
          type: 'status_booking',
          title: b.status ? (labelMap[b.status] || 'Status booking berubah') : 'Status pembayaran berubah',
          message: `${data.code} — ${data.customer_name}${b.payment_status ? ` \u2022 Pembayaran: ${b.payment_status}` : ''}`,
          link: '/admin/booking',
        });
      }
      return res.status(200).json(data);
    }

    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('bookings').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API bookings error:', err);
    res.status(500).json({ error: err.message });
  }
}

// ============================================================
// /api/vouchers — GET ?code=X&subtotal=N untuk validasi publik; CRUD admin.
// ============================================================
async function hVouchers(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { code, subtotal, all } = req.query;
      if (code) {
        const { data: v, error } = await supabase.from('vouchers').select('*').ilike('code', String(code).trim()).eq('active', true).maybeSingle();
        if (error) throw error;
        if (!v) return res.status(404).json({ error: 'Kode voucher tidak ditemukan atau tidak aktif' });
        const today = new Date().toISOString().slice(0, 10);
        if (v.valid_until && v.valid_until < today) return res.status(400).json({ error: 'Voucher sudah kedaluwarsa' });
        if (v.quota != null && (v.used_count || 0) >= v.quota) return res.status(400).json({ error: 'Kuota voucher habis' });
        const sub = Number(subtotal) || 0;
        if (sub < (v.min_spend || 0)) {
          return res.status(400).json({ error: `Minimal transaksi Rp${(v.min_spend || 0).toLocaleString('id-ID')} untuk voucher ini` });
        }
        const discount = v.discount_type === 'percent'
          ? Math.round((sub * Number(v.discount_value)) / 100)
          : Math.min(Number(v.discount_value), sub || Number(v.discount_value));
        return res.status(200).json({ valid: true, voucher: v, discount });
      }
      let q = supabase.from('vouchers').select('*').order('id', { ascending: false });
      if (all !== '1') q = q.eq('active', true);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body;
      const { data, error } = await supabase.from('vouchers').insert({
        code: String(b.code || '').toUpperCase().trim(),
        description: b.description, discount_type: b.discount_type || 'percent',
        discount_value: b.discount_value, min_spend: b.min_spend ?? 0,
        quota: b.quota, used_count: 0, valid_until: b.valid_until || null, active: b.active !== false,
      }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const b = req.body;
      if (!b.id) return res.status(400).json({ error: 'id wajib diisi' });
      const { id, created_at, ...rest } = b;
      if (rest.code) rest.code = String(rest.code).toUpperCase().trim();
      const { data, error } = await supabase.from('vouchers').update(rest).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('vouchers').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API vouchers error:', err);
    res.status(500).json({ error: err.message });
  }
}

// ============================================================
// CRUD /api/promos
// ============================================================
async function hPromos(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { all } = req.query;
      let q = supabase.from('promos').select('*').order('id', { ascending: false });
      if (all !== '1') q = q.eq('active', true);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body;
      const { data, error } = await supabase.from('promos').insert({
        title: b.title, description: b.description, image_url: b.image_url,
        code: b.code ? String(b.code).toUpperCase().trim() : null,
        valid_until: b.valid_until || null, active: b.active !== false,
      }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const b = req.body;
      if (!b.id) return res.status(400).json({ error: 'id wajib diisi' });
      const { id, created_at, ...rest } = b;
      if (rest.code) rest.code = String(rest.code).toUpperCase().trim();
      const { data, error } = await supabase.from('promos').update(rest).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('promos').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API promos error:', err);
    res.status(500).json({ error: err.message });
  }
}

// ============================================================
// CRUD /api/gallery
// ============================================================
async function hGallery(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('gallery').select('*').order('sort_order', { ascending: true });
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body;
      const { data, error } = await supabase.from('gallery').insert({
        title: b.title, image_url: b.image_url, category: b.category || 'Suasana', sort_order: b.sort_order ?? 99,
      }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const b = req.body;
      if (!b.id) return res.status(400).json({ error: 'id wajib diisi' });
      const { id, created_at, ...rest } = b;
      const { data, error } = await supabase.from('gallery').update(rest).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('gallery').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API gallery error:', err);
    res.status(500).json({ error: err.message });
  }
}

// ============================================================
// CRUD /api/blog (blog_posts)
// ============================================================
async function hBlog(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { all, slug } = req.query;
      if (slug) {
        const { data, error } = await supabase.from('blog_posts').select('*').eq('slug', slug).maybeSingle();
        if (error) throw error;
        return res.status(200).json(data);
      }
      let q = supabase.from('blog_posts').select('*').order('created_at', { ascending: false });
      if (all !== '1') q = q.eq('published', true);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body;
      const { data, error } = await supabase.from('blog_posts').insert({
        title: b.title, slug: b.slug, excerpt: b.excerpt, content: b.content,
        category: b.category || 'Tips', image_url: b.image_url,
        author: b.author || 'Tim Serenity Spa', published: !!b.published,
      }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const b = req.body;
      if (!b.id) return res.status(400).json({ error: 'id wajib diisi' });
      const { id, created_at, ...rest } = b;
      const { data, error } = await supabase.from('blog_posts').update(rest).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('blog_posts').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API blog error:', err);
    res.status(500).json({ error: err.message });
  }
}

// ============================================================
// CRUD /api/faqs
// ============================================================
async function hFaqs(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { all } = req.query;
      let q = supabase.from('faqs').select('*').order('sort_order', { ascending: true });
      if (all !== '1') q = q.eq('active', true);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body;
      const { data, error } = await supabase.from('faqs').insert({
        question: b.question, answer: b.answer, category: b.category || 'Umum',
        sort_order: b.sort_order ?? 99, active: b.active !== false,
      }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const b = req.body;
      if (!b.id) return res.status(400).json({ error: 'id wajib diisi' });
      const { id, created_at, ...rest } = b;
      const { data, error } = await supabase.from('faqs').update(rest).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('faqs').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API faqs error:', err);
    res.status(500).json({ error: err.message });
  }
}

// ============================================================
// /api/reviews — publik membaca yang approved, mengirim baru (moderasi admin).
// ============================================================
async function hReviews(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { all } = req.query;
      let q = supabase.from('reviews').select('*').order('created_at', { ascending: false });
      if (all !== '1') q = q.eq('approved', true);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body;
      if (!b.name || !b.comment || !b.rating) return res.status(400).json({ error: 'Nama, rating, dan ulasan wajib diisi' });
      const { data, error } = await supabase.from('reviews').insert({
        name: b.name.trim(), service_name: b.service_name || 'Perawatan Spa',
        rating: Math.min(Math.max(parseInt(b.rating, 10) || 5, 1), 5),
        comment: b.comment.trim(), approved: false,
      }).select().single();
      if (error) throw error;
      await supabase.from('notifications').insert({
        type: 'review_baru', title: 'Ulasan baru menunggu moderasi',
        message: `${data.name} memberi ${data.rating} bintang: \u201C${data.comment.slice(0, 80)}\u201D`,
        link: '/admin/testimoni',
      });
      return res.status(201).json({ ok: true, message: 'Terima kasih! Ulasan Bunda akan tampil setelah disetujui admin.' });
    }
    if (req.method === 'PUT') {
      const b = req.body;
      if (!b.id) return res.status(400).json({ error: 'id wajib diisi' });
      const { id, created_at, ...rest } = b;
      const { data, error } = await supabase.from('reviews').update(rest).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('reviews').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API reviews error:', err);
    res.status(500).json({ error: err.message });
  }
}

// ============================================================
// /api/contact — pesan masuk dari form kontak.
// ============================================================
async function hContact(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('contact_messages').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body;
      if (!b.name || !b.message) return res.status(400).json({ error: 'Nama dan pesan wajib diisi' });
      const { data, error } = await supabase.from('contact_messages').insert({
        name: b.name.trim(), email: (b.email || '').trim(), phone: (b.phone || '').trim(),
        message: b.message.trim(), read: false,
      }).select().single();
      if (error) throw error;
      await supabase.from('notifications').insert({
        type: 'pesan_baru', title: 'Pesan kontak baru',
        message: `${data.name}: ${data.message.slice(0, 90)}`, link: '/admin/pesan',
      });
      return res.status(201).json({ ok: true, message: 'Pesan terkirim. Kami akan segera menghubungi Bunda.' });
    }
    if (req.method === 'PUT') {
      const b = req.body;
      if (!b.id) return res.status(400).json({ error: 'id wajib diisi' });
      const { data, error } = await supabase.from('contact_messages').update({ read: !!b.read }).eq('id', b.id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('contact_messages').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API contact error:', err);
    res.status(500).json({ error: err.message });
  }
}

// ============================================================
// /api/newsletter — subscriber newsletter.
// ============================================================
async function hNewsletter(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('newsletter_subscribers').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const { email } = req.body;
      if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        return res.status(400).json({ error: 'Alamat email tidak valid' });
      }
      const { data: existing } = await supabase.from('newsletter_subscribers').select('id').ilike('email', email.trim()).maybeSingle();
      if (existing) return res.status(200).json({ ok: true, message: 'Email sudah terdaftar. Terima kasih!' });
      const { error } = await supabase.from('newsletter_subscribers').insert({ email: email.trim().toLowerCase() });
      if (error) throw error;
      return res.status(201).json({ ok: true, message: 'Berhasil berlangganan! Info promo akan dikirim ke email Bunda.' });
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('newsletter_subscribers').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API newsletter error:', err);
    res.status(500).json({ error: err.message });
  }
}

// ============================================================
// /api/notifications — notifikasi internal admin.
// ============================================================
async function hNotifications(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('notifications').select('*')
        .order('created_at', { ascending: false }).limit(80);
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'PUT') {
      const b = req.body;
      if (b.all) {
        const { error } = await supabase.from('notifications').update({ read: true }).eq('read', false);
        if (error) throw error;
        return res.status(200).json({ ok: true });
      }
      if (!b.id) return res.status(400).json({ error: 'id wajib diisi' });
      const { data, error } = await supabase.from('notifications').update({ read: true }).eq('id', b.id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('notifications').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API notifications error:', err);
    res.status(500).json({ error: err.message });
  }
}

// ============================================================
// CRUD /api/holidays — hari libur khusus.
// ============================================================
async function hHolidays(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('holidays').select('*').order('date', { ascending: true });
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body;
      if (!b.date || !b.name) return res.status(400).json({ error: 'Tanggal & nama libur wajib diisi' });
      const { data, error } = await supabase.from('holidays').insert({ date: b.date, name: b.name }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('holidays').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API holidays error:', err);
    res.status(500).json({ error: err.message });
  }
}

// ============================================================
// /api/settings — key-value settings: GET semua -> object; PUT {key, value}.
// ============================================================
async function hSettings(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('settings').select('*');
      if (error) throw error;
      const out = {};
      (data || []).forEach((r) => { out[r.key] = r.value; });
      return res.status(200).json(out);
    }
    if (req.method === 'PUT') {
      const { key, value } = req.body;
      if (!key) return res.status(400).json({ error: 'key wajib diisi' });
      const { data, error } = await supabase
        .from('settings')
        .upsert({ key, value }, { onConflict: 'key' })
        .select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API settings error:', err);
    res.status(500).json({ error: err.message });
  }
}

// ============================================================
// GET /api/stats — agregasi dashboard admin.
// ============================================================
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const PAID = ['lunas', 'dp'];

async function hStats(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const { data: bookings, error } = await supabase.from('bookings').select('*').order('created_at', { ascending: false }).limit(1000);
    if (error) throw error;
    const { data: reviews } = await supabase.from('reviews').select('rating').eq('approved', true);
    const { data: subscribers } = await supabase.from('newsletter_subscribers').select('id');

    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const weekAgo = new Date(now.getTime() - 7 * 86400000);

    const isPaid = (b) => PAID.includes(b.payment_status) || b.status === 'selesai';
    const sum = (arr) => arr.reduce((s, b) => s + (Number(b.total) || 0), 0);

    const todayBookings = bookings.filter((b) => b.booking_date === todayStr && !['dibatalkan', 'ditolak'].includes(b.status));
    const monthBookings = bookings.filter((b) => String(b.booking_date || '').startsWith(thisMonth) && !['dibatalkan', 'ditolak'].includes(b.status));
    const weekBookings = bookings.filter((b) => new Date(b.booking_date + 'T00:00:00') >= weekAgo && !['dibatalkan', 'ditolak'].includes(b.status));

    // Pendapatan 6 bulan terakhir
    const revenueByMonth = [];
    const bookingsByMonth = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const inMonth = bookings.filter((b) => String(b.booking_date || '').startsWith(key) && !['dibatalkan', 'ditolak'].includes(b.status));
      revenueByMonth.push({ label: MONTH_SHORT[d.getMonth()], value: sum(inMonth.filter(isPaid)) });
      bookingsByMonth.push({ label: MONTH_SHORT[d.getMonth()], values: [inMonth.length, inMonth.filter(isPaid).length] });
    }

    // Layanan terlaris
    const svcMap = {};
    bookings.filter((b) => !['dibatalkan', 'ditolak'].includes(b.status)).forEach((b) => {
      (b.items || []).forEach((it) => {
        if (it.type === 'addon') return;
        if (!svcMap[it.name]) svcMap[it.name] = { count: 0, revenue: 0 };
        svcMap[it.name].count += 1;
        svcMap[it.name].revenue += Number(it.price) || 0;
      });
    });
    const topServices = Object.entries(svcMap)
      .map(([name, v]) => ({ label: name, value: v.count, revenue: v.revenue }))
      .sort((a, b) => b.value - a.value).slice(0, 6);

    // Metode pembayaran
    const pmMap = {};
    bookings.forEach((b) => { pmMap[b.payment_method] = (pmMap[b.payment_method] || 0) + 1; });
    const paymentMethods = Object.entries(pmMap).map(([method, count]) => ({ method, count }));

    // Jam tersibuk
    const hourMap = {};
    bookings.forEach((b) => {
      const h = String(b.start_time || '').slice(0, 2);
      if (h) hourMap[h] = (hourMap[h] || 0) + 1;
    });
    const busiestHours = Object.entries(hourMap).map(([h, c]) => ({ label: `${h}:00`, value: c }))
      .sort((a, b) => a.label.localeCompare(b.label));

    // Pelanggan
    const phones = new Map();
    bookings.forEach((b) => {
      if (!b.phone) return;
      const cur = phones.get(b.phone) || { count: 0, first: b.created_at };
      cur.count += 1;
      if (b.created_at < cur.first) cur.first = b.created_at;
      phones.set(b.phone, cur);
    });
    const newCustomersMonth = [...phones.values()].filter((p) => String(p.first || '').startsWith(thisMonth)).length;

    // Pelanggan baru per bulan (6 bulan terakhir)
    const customersByMonth = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      customersByMonth.push({ label: MONTH_SHORT[d.getMonth()], value: [...phones.values()].filter((p) => String(p.first || '').startsWith(key)).length });
    }

    // Tingkat penyelesaian & pembatalan bulan berjalan — satu sumber kebenaran: tabel bookings
    const monthAll = bookings.filter((b) => String(b.booking_date || '').startsWith(thisMonth));
    const monthDone = monthAll.filter((b) => b.status === 'selesai').length;
    const monthCancelled = monthAll.filter((b) => ['dibatalkan', 'ditolak', 'no_show'].includes(b.status)).length;
    const completionRate = monthAll.length ? Math.round((monthDone / monthAll.length) * 100) : 0;
    const cancellationRate = monthAll.length ? Math.round((monthCancelled / monthAll.length) * 100) : 0;

    const ratings = (reviews || []).map((r) => r.rating);
    const avgRating = ratings.length ? ratings.reduce((s, r) => s + r, 0) / ratings.length : 0;

    // Pendapatan harian bulan ini (untuk area chart)
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const dailyRevenue = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${thisMonth}-${String(d).padStart(2, '0')}`;
      const dayB = bookings.filter((b) => b.booking_date === key && !['dibatalkan', 'ditolak'].includes(b.status));
      dailyRevenue.push({ label: String(d), value: sum(dayB.filter(isPaid)) });
    }

    res.status(200).json({
      todayCount: todayBookings.length,
      todayRevenue: sum(todayBookings.filter(isPaid)),
      weekRevenue: sum(weekBookings.filter(isPaid)),
      monthRevenue: sum(monthBookings.filter(isPaid)),
      monthBookings: monthBookings.length,
      totalBookings: bookings.length,
      newCustomersMonth,
      totalCustomers: phones.size,
      completionRate,
      cancellationRate,
      monthDone,
      monthTotal: monthAll.length,
      customersByMonth,
      avgRating: Math.round(avgRating * 10) / 10,
      totalReviews: ratings.length,
      totalSubscribers: (subscribers || []).length,
      pendingCount: bookings.filter((b) => b.status === 'menunggu_konfirmasi').length,
      verifyCount: bookings.filter((b) => b.payment_status === 'menunggu_verifikasi').length,
      revenueByMonth,
      bookingsByMonth,
      dailyRevenue,
      topServices,
      paymentMethods,
      busiestHours,
      recentBookings: bookings.slice(0, 8),
      todayBookings: todayBookings.sort((a, b) => a.start_time.localeCompare(b.start_time)),
    });
  } catch (err) {
    console.error('API stats error:', err);
    res.status(500).json({ error: err.message });
  }
}

// ============================================================
// POST /api/upload — upload gambar (base64) ke Supabase Storage.
// Bucket default: media (publik). Bukti bayar: folder proofs/.
// ============================================================
async function hUpload(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const { fileName, fileBase64, contentType, bucket, folder } = req.body;
    if (!fileName || !fileBase64) return res.status(400).json({ error: 'fileName & fileBase64 wajib diisi' });

    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
    if (!allowed.includes(contentType)) return res.status(400).json({ error: 'Tipe file harus berupa gambar (JPG/PNG/WebP)' });

    const buffer = Buffer.from(fileBase64, 'base64');
    if (buffer.length > 5 * 1024 * 1024) return res.status(400).json({ error: 'Ukuran file maksimal 5MB' });

    const bucketName = bucket === 'proofs' ? 'media' : (bucket || 'media');
    const path = `${folder || (bucket === 'proofs' ? 'proofs' : 'uploads')}/${fileName}`;

    const { error } = await supabase.storage
      .from(bucketName)
      .upload(path, buffer, { contentType, upsert: true });
    if (error) throw error;

    const { data: urlData } = supabase.storage.from(bucketName).getPublicUrl(path);
    return res.status(200).json({ url: urlData.publicUrl });
  } catch (err) {
    console.error('API upload error:', err);
    res.status(500).json({ error: err.message });
  }
}

// ============================================================
// DISPATCHER — rute utama catch-all
// ============================================================
const ROUTES = {
  'geo': hGeo,
  'availability': hAvailability,
  'services': hServices,
  'packages': hPackages,
  'therapists': hTherapists,
  'bookings': hBookings,
  'vouchers': hVouchers,
  'promos': hPromos,
  'gallery': hGallery,
  'blog': hBlog,
  'faqs': hFaqs,
  'reviews': hReviews,
  'contact': hContact,
  'newsletter': hNewsletter,
  'notifications': hNotifications,
  'holidays': hHolidays,
  'settings': hSettings,
  'stats': hStats,
  'upload': hUpload,
};

function firstSegment(req) {
  const q = req.query && req.query.path;
  if (Array.isArray(q) && q.length) return String(q[0]);
  if (typeof q === 'string' && q) return q.split('/')[0];
  // Fallback: ekstrak dari URL asli
  try {
    const u = new URL(req.url, 'http://localhost');
    const rest = u.pathname.replace(/^\/api\/?/, '');
    return rest.split('/')[0];
  } catch {
    return '';
  }
}

export default async function handler(req, res) {
  const route = firstSegment(req);
  const fn = ROUTES[route];
  if (!fn) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.status(404).json({ error: `Endpoint /api/${route} tidak ditemukan` });
  }
  return fn(req, res);
}
