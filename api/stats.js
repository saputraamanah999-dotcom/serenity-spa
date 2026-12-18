import supabase from './db-client.js';

// ============================================================
// GET /api/stats — agregasi dashboard admin
// ============================================================

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const PAID = ['lunas', 'dp'];

export default async function handler(req, res) {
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

    // Pelanggan baru per bulan (6 bulan terakhir) — sparkline dihitung dari DB, bukan angka statis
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
