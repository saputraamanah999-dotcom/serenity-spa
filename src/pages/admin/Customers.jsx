import React, { useState, useEffect, useMemo } from 'react';
import { Search, Crown, UserX } from 'lucide-react';
import Icon from '../../components/icons';
import { api, formatRupiah, formatDateShort, BOOKING_STATUS, cn, csvDownload } from '../../lib/api';
import { ACard, PageTitle, Pill } from '../../components/admin';
import { Modal } from '../../components/glass';
import { Btn } from '../../components/glass';

// Pelanggan diturunkan dari data booking (digabung per nomor WA)
export default function Customers() {
  const [bookings, setBookings] = useState(null);
  const [query, setQuery] = useState('');
  const [detail, setDetail] = useState(null);

  useEffect(() => { api.get('/api/bookings').then(setBookings).catch(() => setBookings([])); }, []);

  const customers = useMemo(() => {
    const map = new Map();
    (bookings || []).forEach((b) => {
      if (!b.phone) return;
      const cur = map.get(b.phone) || { phone: b.phone, name: b.customer_name, email: b.email, count: 0, spend: 0, last: '', list: [] };
      cur.count += 1;
      if (!['dibatalkan', 'ditolak'].includes(b.status)) cur.spend += Number(b.total) || 0;
      if (b.booking_date > cur.last) { cur.last = b.booking_date; cur.name = b.customer_name; }
      if (b.email && !cur.email) cur.email = b.email;
      cur.list.push(b);
      map.set(b.phone, cur);
    });
    return [...map.values()].map((c) => ({
      ...c,
      tags: [c.spend >= 2000000 ? 'VIP' : null, c.count === 1 ? 'Baru' : null,
        c.last && (Date.now() - new Date(c.last).getTime()) > 90 * 86400000 ? 'Tidak Aktif' : null].filter(Boolean),
    })).sort((a, b) => b.spend - a.spend);
  }, [bookings]);

  const filtered = customers.filter((c) =>
    !query.trim() || c.name.toLowerCase().includes(query.toLowerCase()) || c.phone.includes(query));

  const tagStyle = { VIP: 'bg-amber-100 text-amber-700', Baru: 'bg-emerald-100 text-emerald-700', 'Tidak Aktif': 'bg-slate-100 text-slate-500' };

  const exportCsv = () => {
    csvDownload('pelanggan.csv', [
      ['Nama', 'WhatsApp', 'Email', 'Jumlah Booking', 'Total Belanja', 'Kunjungan Terakhir', 'Tag'],
      ...filtered.map((c) => [c.name, c.phone, c.email || '', c.count, c.spend, c.last, c.tags.join('|')]),
    ]);
  };

  return (
    <div>
      <PageTitle title="Pelanggan & CRM" subtitle={`${customers.length} pelanggan terdaftar dari riwayat booking`}>
        <Btn variant="admin" className="!min-h-[42px] !py-2 !text-[13px]" onClick={exportCsv}>Export CSV</Btn>
      </PageTitle>
      <ACard>
        <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3.5 py-2.5 mb-4 w-full sm:w-80">
          <Search size={15} className="text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama / nomor WA..."
            className="text-sm outline-none flex-1 bg-transparent text-slate-600" />
        </div>
        {customers.length === 0 && bookings === null ? (
          <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="skeleton h-14" />)}</div>
        ) : (
          <div className="overflow-x-auto -mx-5 px-5">
            <table className="w-full text-sm min-w-[720px]">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-100">
                  <th className="pb-3 pr-3 font-bold">Pelanggan</th><th className="pb-3 pr-3 font-bold">Kontak</th>
                  <th className="pb-3 pr-3 font-bold">Booking</th><th className="pb-3 pr-3 font-bold">Total Belanja</th>
                  <th className="pb-3 pr-3 font-bold">Terakhir</th><th className="pb-3 font-bold">Segmentasi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.phone} onClick={() => setDetail(c)} className="border-b border-slate-50 hover:bg-indigo-50/40 cursor-pointer">
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-admin-primary to-indigo-400 text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {c.name.charAt(0).toUpperCase()}
                        </span>
                        <span className="font-semibold text-slate-700">{c.name}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-xs text-slate-500">{c.phone}{c.email && <><br />{c.email}</>}</td>
                    <td className="py-3 pr-3 font-bold text-slate-700">{c.count}x</td>
                    <td className="py-3 pr-3 font-bold text-slate-700">{formatRupiah(c.spend)}</td>
                    <td className="py-3 pr-3 text-xs text-slate-500">{formatDateShort(c.last)}</td>
                    <td className="py-3">
                      <div className="flex gap-1 flex-wrap">
                        {c.tags.map((t) => (
                          <span key={t} className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1', tagStyle[t])}>
                            {t === 'VIP' && <Crown size={9} />}{t === 'Baru' && <Icon name="lotus" size={9} />}{t === 'Tidak Aktif' && <UserX size={9} />}{t}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ACard>

      {detail && (
        <Modal open onClose={() => setDetail(null)} title={detail.name} wide>
          <div className="grid grid-cols-3 gap-3 mb-5 text-center">
            <div className="glass-chip rounded-2xl p-3"><p className="text-lg font-extrabold text-plum">{detail.count}</p><p className="text-[10px] text-plum-soft font-bold uppercase">Booking</p></div>
            <div className="glass-chip rounded-2xl p-3"><p className="text-lg font-extrabold text-plum">{formatRupiah(detail.spend)}</p><p className="text-[10px] text-plum-soft font-bold uppercase">Belanja</p></div>
            <div className="glass-chip rounded-2xl p-3"><p className="text-lg font-extrabold text-plum">{formatDateShort(detail.last)}</p><p className="text-[10px] text-plum-soft font-bold uppercase">Terakhir</p></div>
          </div>
          <p className="text-xs font-bold text-plum-soft uppercase tracking-wider mb-2">Riwayat</p>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {detail.list.map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-3 glass-chip rounded-xl px-4 py-2.5">
                <div className="min-w-0">
                  <p className="text-[13px] font-bold text-plum font-mono">{b.code}</p>
                  <p className="text-[11px] text-plum-soft truncate">{formatDateShort(b.booking_date)} • {(b.items || []).map((i) => i.name).join(', ')}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[13px] font-bold text-gold-deep">{formatRupiah(b.total)}</p>
                  <Pill map={BOOKING_STATUS} value={b.status} />
                </div>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}
