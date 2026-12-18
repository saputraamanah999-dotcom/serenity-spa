import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, Wallet, Users, Star, ArrowRight, Clock, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import { api, formatRupiah, formatCompactRupiah, BOOKING_STATUS, PAYMENT_METHODS, cn } from '../../lib/api';
import { ACard, PageTitle, Pill } from '../../components/admin';
import { Sparkline, BarChart, DonutChart, HBars } from '../../components/charts';
import { CountUp } from '../../components/glass';
import supabase from '../../lib/supabase';

const PM_COLORS = { qris: '#6D5DF6', transfer: '#3B82F6', whatsapp: '#22C55E', cash: '#F59E0B' };

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(() => {
    setRefreshing(true);
    api.get('/api/stats')
      .then((d) => { setStats(d); setUpdatedAt(new Date()); })
      .catch(() => setStats((s) => s || { error: true }))
      .finally(() => setRefreshing(false));
  }, []);

  useEffect(() => {
    load();
    // Fallback polling tiap 30 detik (spesifikasi PDF bagian 4.29)
    const iv = setInterval(load, 30000);
    return () => clearInterval(iv);
  }, [load]);

  // Supabase Realtime: dashboard ikut terbarui tanpa refresh (best-effort,
  // berfungsi bila replikasi realtime diaktifkan di project Supabase).
  useEffect(() => {
    let ch = null;
    try {
      ch = supabase.channel('dashboard-bookings')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => load())
        .subscribe();
    } catch { /* realtime belum aktif — polling tetap berjalan */ }
    return () => { try { if (ch) supabase.removeChannel(ch); } catch { /* abaikan */ } };
  }, [load]);

  if (!stats) {
    return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mt-4">{[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-32" />)}</div>;
  }

  if (stats.error) {
    return (
      <div>
        <PageTitle title="Dashboard" subtitle="Ringkasan performa spa hari ini" />
        <ACard>
          <p className="text-sm text-slate-500 py-8 text-center">Gagal memuat data statistik. Periksa koneksi database lalu coba lagi.</p>
          <div className="flex justify-center pb-4"><Btn variant="admin" onClick={load}>Coba Lagi</Btn></div>
        </ACard>
      </div>
    );
  }

  const cards = [
    { label: 'Booking Hari Ini', value: stats.todayCount, numeric: true, icon: CalendarCheck, color: '#6D5DF6', spark: (stats.bookingsByMonth || []).map((b) => b.values[0]), sub: `${stats.pendingCount} perlu konfirmasi` },
    { label: 'Pendapatan Hari Ini', value: formatCompactRupiah(stats.todayRevenue), icon: Wallet, color: '#22C55E', spark: (stats.revenueByMonth || []).map((r) => r.value / 1000), sub: `Minggu ini ${formatRupiah(stats.weekRevenue)}` },
    { label: 'Pendapatan Bulan Ini', value: formatCompactRupiah(stats.monthRevenue), icon: Wallet, color: '#3B82F6', spark: (stats.revenueByMonth || []).map((r) => r.value / 1000), sub: `${stats.monthBookings} booking bulan ini` },
    { label: 'Pelanggan Baru', value: stats.newCustomersMonth, numeric: true, icon: Users, color: '#F59E0B', spark: (stats.customersByMonth || []).map((c) => c.value), sub: `Total ${stats.totalCustomers} pelanggan` },
  ];

  const updatedStr = updatedAt
    ? `${String(updatedAt.getHours()).padStart(2, '0')}.${String(updatedAt.getMinutes()).padStart(2, '0')}.${String(updatedAt.getSeconds()).padStart(2, '0')}`
    : '';

  return (
    <div>
      <PageTitle title="Dashboard" subtitle="Ringkasan performa spa hari ini">
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Badge Live: data dashboard mengikuti DB secara realtime */}
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-500/15 dark:text-emerald-300 rounded-full px-3 py-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live
          </span>
          {updatedStr && <span className="text-[11px] text-slate-400">Diperbarui {updatedStr}</span>}
          <button onClick={load} aria-label="Muat ulang data" title="Muat ulang"
            className="w-8 h-8 rounded-lg bg-white dark:bg-white/10 shadow-sm flex items-center justify-center text-slate-400 hover:text-admin-primary transition-colors cursor-pointer">
            <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
          </button>
        </div>
      </PageTitle>

      {/* Stat cards — semua angka dihitung dari DB dan cocok dengan tabel booking */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <ACard key={c.label}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{c.label}</p>
                <p className="text-[26px] font-extrabold text-slate-800 mt-1.5 leading-none whitespace-nowrap">
                  {c.numeric ? <CountUp end={c.value} duration={1200} /> : c.value}
                </p>
                <p className="text-[11px] text-slate-400 mt-2 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: c.color }} /> {c.sub}
                </p>
              </div>
              <Sparkline data={c.spark} color={c.color} width={92} height={42} />
            </div>
          </ACard>
        ))}
      </div>

      {/* Tingkat penyelesaian & pembatalan bulan berjalan — dari DB */}
      <div className="grid gap-4 sm:grid-cols-2 mt-4">
        <ACard>
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tingkat Penyelesaian (Bulan Ini)</p>
              <p className="text-[24px] font-extrabold text-emerald-600 mt-1.5 leading-none">
                <CountUp end={stats.completionRate} suffix="%" duration={1100} />
              </p>
              <p className="text-[11px] text-slate-400 mt-2">{stats.monthDone} selesai dari {stats.monthTotal} booking</p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 flex items-center justify-center shrink-0">
              <CheckCircle2 size={26} className="text-emerald-500" />
            </div>
          </div>
        </ACard>
        <ACard>
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tingkat Pembatalan (Bulan Ini)</p>
              <p className="text-[24px] font-extrabold text-rose-500 mt-1.5 leading-none">
                <CountUp end={stats.cancellationRate} suffix="%" duration={1100} />
              </p>
              <p className="text-[11px] text-slate-400 mt-2">termasuk dibatalkan, ditolak & no-show</p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-500/15 flex items-center justify-center shrink-0">
              <XCircle size={26} className="text-rose-500" />
            </div>
          </div>
        </ACard>
      </div>

      <div className="grid gap-4 lg:grid-cols-3 mt-4">
        {/* Grafik pendapatan & booking */}
        <ACard title="Analitik Booking (6 Bulan)" className="lg:col-span-2 min-w-0"
          action={<span className="text-[11px] text-slate-400 font-semibold">Booking vs Terbayar</span>}>
          <BarChart data={stats.bookingsByMonth} labels={['Total Booking', 'Terbayar']} colors={['#6D5DF6', '#22D3EE']} />
        </ACard>

        {/* Donut metode pembayaran */}
        <ACard title="Metode Pembayaran" className="min-w-0">
          <DonutChart
            segments={(stats.paymentMethods || []).map((p) => ({
              label: PAYMENT_METHODS[p.method]?.label || p.method,
              value: p.count,
              color: PM_COLORS[p.method] || '#94A3B8',
            }))}
            centerValue={stats.totalBookings}
            centerLabel="Total"
          />
        </ACard>
      </div>

      <div className="grid gap-4 lg:grid-cols-3 mt-4">
        {/* Booking terbaru */}
        <ACard className="lg:col-span-2 min-w-0" title="Booking Terbaru"
          action={<Link to="/admin/booking" className="text-[11px] font-bold text-admin-primary hover:underline flex items-center gap-1">Semua <ArrowRight size={12} /></Link>}>
          <div className="table-scroll -mx-5 px-5">
            <table className="w-full text-sm min-w-[560px]">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-100">
                  <th className="pb-2.5 font-bold">Kode</th><th className="pb-2.5 font-bold">Pelanggan</th>
                  <th className="pb-2.5 font-bold">Jadwal</th><th className="pb-2.5 font-bold">Total</th><th className="pb-2.5 font-bold">Status</th>
                </tr>
              </thead>
              <tbody>
                {(stats.recentBookings || []).map((b) => (
                  <tr key={b.id} className="border-b border-slate-50">
                    <td className="py-2.5 font-mono font-bold text-admin-primary text-xs">{b.code}</td>
                    <td className="py-2.5 text-slate-600">{b.customer_name}</td>
                    <td className="py-2.5 text-slate-500 text-xs">{b.booking_date} {b.start_time}</td>
                    <td className="py-2.5 font-bold text-slate-700">{formatRupiah(b.total)}</td>
                    <td className="py-2.5"><Pill map={BOOKING_STATUS} value={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ACard>

        {/* Jadwal hari ini */}
        <ACard title="Jadwal Hari Ini" action={<span className="text-[11px] font-bold text-slate-400">{stats.todayCount} booking</span>}>
          <div className="space-y-3 max-h-72 overflow-y-auto admin-scroll">
            {(stats.todayBookings || []).length === 0 && <p className="text-xs text-slate-400 text-center py-8">Belum ada booking hari ini</p>}
            {(stats.todayBookings || []).map((b) => (
              <div key={b.id} className="flex items-center gap-3 rounded-xl bg-slate-50 px-3.5 py-2.5">
                <span className="text-xs font-bold text-admin-primary bg-admin-primary/10 rounded-lg px-2 py-1.5 flex items-center gap-1 shrink-0">
                  <Clock size={11} /> {b.start_time}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-bold text-slate-700 truncate">{b.customer_name}</p>
                  <p className="text-[11px] text-slate-400 truncate">{(b.items || []).map((i) => i.name).join(', ')}</p>
                </div>
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: BOOKING_STATUS[b.status]?.dot }} />
              </div>
            ))}
          </div>
        </ACard>
      </div>

      <div className="grid gap-4 lg:grid-cols-3 mt-4">
        <ACard title="Layanan Terlaris" className="min-w-0">
          <HBars data={(stats.topServices || []).map((s) => ({ label: s.label, value: s.value }))} format={(v) => `${v}x`} />
        </ACard>
        <ACard title="Jam Tersibuk" className="min-w-0">
          <HBars data={stats.busiestHours || []} color="#22D3EE" format={(v) => `${v} booking`} />
        </ACard>
        <ACard title="Kepuasan Pelanggan" className="min-w-0">
          <div className="flex flex-col items-center py-4">
            <div className="relative">
              <svg width="130" height="130">
                <circle cx="65" cy="65" r="52" fill="none" className="stroke-slate-100 dark:stroke-white/10" strokeWidth="14" />
                <circle cx="65" cy="65" r="52" fill="none" stroke="#F59E0B" strokeWidth="14" strokeLinecap="round"
                  strokeDasharray={`${(stats.avgRating / 5) * 326} 326`} className="-rotate-90" style={{ transformOrigin: 'center' }} />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold text-slate-800 flex items-center gap-1"><Star size={18} className="fill-amber-400 text-amber-400" /> {stats.avgRating}</span>
                <span className="text-[10px] text-slate-400 font-semibold">dari 5.0</span>
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-3 text-center">{stats.totalReviews} ulasan disetujui • {stats.totalSubscribers} subscriber newsletter</p>
          </div>
        </ACard>
      </div>
    </div>
  );
}
