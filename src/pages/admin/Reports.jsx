import React, { useState, useEffect } from 'react';
import { Download } from 'lucide-react';
import { api, formatRupiah, csvDownload, BOOKING_STATUS, PAYMENT_METHODS, PAYMENT_STATUS } from '../../lib/api';
import { ACard, PageTitle } from '../../components/admin';
import { Btn } from '../../components/glass';
import { AreaChart, BarChart, DonutChart, HBars } from '../../components/charts';

const PM_COLORS = { qris: '#6D5DF6', transfer: '#3B82F6', whatsapp: '#22C55E', cash: '#F59E0B' };

export default function Reports() {
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    api.get('/api/stats').then(setStats).catch(() => {});
    api.get('/api/bookings').then(setBookings).catch(() => {});
  }, []);

  const exportCsv = () => {
    csvDownload(`laporan-booking-${new Date().toISOString().slice(0, 10)}.csv`, [
      ['Kode', 'Tanggal', 'Jam', 'Pelanggan', 'WhatsApp', 'Layanan', 'Terapis', 'Metode', 'Status', 'Pembayaran', 'Subtotal', 'Diskon', 'Total'],
      ...bookings.map((b) => [
        b.code, b.booking_date, `${b.start_time}-${b.end_time}`, b.customer_name, b.phone,
        (b.items || []).map((i) => i.name).join(' | '), b.therapist_name,
        PAYMENT_METHODS[b.payment_method]?.label || b.payment_method,
        BOOKING_STATUS[b.status]?.label || b.status,
        PAYMENT_STATUS[b.payment_status]?.label || b.payment_status,
        b.subtotal, b.discount, b.total,
      ]),
    ]);
  };

  if (!stats) {
    return <div className="grid gap-4 lg:grid-cols-2 mt-4">{[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-64" />)}</div>;
  }

  const completed = bookings.filter((b) => b.status === 'selesai');
  const cancelRate = bookings.length ? Math.round((bookings.filter((b) => ['dibatalkan', 'no_show'].includes(b.status)).length / bookings.length) * 100) : 0;
  const conversion = bookings.length ? Math.round((completed.length / bookings.length) * 100) : 0;

  return (
    <div>
      <PageTitle title="Laporan & Analitik" subtitle="Pantau performa bisnis spa">
        <Btn variant="admin" className="!min-h-[42px] !py-2 !text-[13px]" onClick={exportCsv}>
          <Download size={15} /> Export CSV
        </Btn>
      </PageTitle>

      <div className="grid gap-4 sm:grid-cols-3 mb-4">
        {[
          { label: 'Total Pendapatan (Bulan Ini)', value: formatRupiah(stats.monthRevenue), note: `${stats.monthBookings} booking` },
          { label: 'Tingkat Penyelesaian', value: `${conversion}%`, note: `${completed.length} treatment selesai` },
          { label: 'Tingkat Pembatalan', value: `${cancelRate}%`, note: 'termasuk no-show' },
        ].map((c) => (
          <ACard key={c.label}>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{c.label}</p>
            <p className="text-2xl font-extrabold text-slate-800 mt-2">{c.value}</p>
            <p className="text-[11px] text-slate-400 mt-1">{c.note}</p>
          </ACard>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ACard title="Pendapatan Harian (Bulan Ini)">
          <AreaChart data={stats.dailyRevenue} format={(v) => formatRupiah(v)} />
        </ACard>
        <ACard title="Pendapatan Bulanan (6 Bulan)">
          <BarChart data={(stats.revenueByMonth || []).map((r) => ({ label: r.label, values: [Math.round(r.value / 1000)] }))} labels={['Rp ribu']} colors={['#6D5DF6']} />
        </ACard>
        <ACard title="Layanan Terlaris">
          <HBars data={(stats.topServices || []).map((s) => ({ label: s.label, value: s.revenue }))} format={(v) => formatRupiah(v)} />
        </ACard>
        <ACard title="Distribusi Pembayaran">
          <DonutChart
            segments={(stats.paymentMethods || []).map((p) => ({
              label: PAYMENT_METHODS[p.method]?.label || p.method, value: p.count, color: PM_COLORS[p.method] || '#94A3B8',
            }))}
            centerValue={stats.totalBookings} centerLabel="Transaksi"
          />
        </ACard>
      </div>
    </div>
  );
}
