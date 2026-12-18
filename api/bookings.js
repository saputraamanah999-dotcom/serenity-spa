import supabase from './db-client.js';

// ============================================================
// BOOKINGS — inti sistem. POST membuat booking dengan pengecekan
// bentrok terapis (anti double booking) sisi server.
// ============================================================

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

export default async function handler(req, res) {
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
