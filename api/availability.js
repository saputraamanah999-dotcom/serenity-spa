import supabase from './db-client.js';

// ============================================================
// GET /api/availability?date=YYYY-MM-DD&duration=90&therapist_id=
// Menghitung slot tersedia: jam buka - jadwal terapis - booking
// yang sudah ada (dengan buffer). Mencegah double booking.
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

export default async function handler(req, res) {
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
