import React, { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { api, BOOKING_STATUS, cn, MONTH_NAMES, DAY_NAMES, formatRupiah } from '../../lib/api';
import { ACard, PageTitle, Pill } from '../../components/admin';

export default function CalendarPage() {
  const [bookings, setBookings] = useState([]);
  const [cursor, setCursor] = useState(() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; });
  const [selected, setSelected] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });

  useEffect(() => { api.get('/api/bookings').then(setBookings).catch(() => {}); }, []);

  const byDate = useMemo(() => {
    const map = {};
    bookings.forEach((b) => {
      if (!map[b.booking_date]) map[b.booking_date] = [];
      map[b.booking_date].push(b);
    });
    Object.values(map).forEach((arr) => arr.sort((a, b) => a.start_time.localeCompare(b.start_time)));
    return map;
  }, [bookings]);

  const { y, m } = cursor;
  const firstDay = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const nav = (dir) => {
    const nd = new Date(y, m + dir, 1);
    setCursor({ y: nd.getFullYear(), m: nd.getMonth() });
  };

  const dateStr = (d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const dayBookings = byDate[selected] || [];

  return (
    <div>
      <PageTitle title="Kalender Booking" subtitle="Klik tanggal untuk melihat jadwal" />
      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <ACard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-700">{MONTH_NAMES[m]} {y}</h3>
            <div className="flex gap-1.5">
              <button onClick={() => nav(-1)} aria-label="Bulan sebelumnya" className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 cursor-pointer"><ChevronLeft size={15} /></button>
              <button onClick={() => nav(1)} aria-label="Bulan berikutnya" className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 cursor-pointer"><ChevronRight size={15} /></button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center">
            {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((d) => (
              <div key={d} className="text-[10px] font-bold text-slate-400 uppercase py-1">{d}</div>
            ))}
            {cells.map((d, i) => {
              if (!d) return <div key={`e${i}`} />;
              const key = dateStr(d);
              const list = byDate[key] || [];
              const isSel = key === selected;
              const isToday = key === todayKey;
              return (
                <button key={key} onClick={() => setSelected(key)}
                  className={cn(
                    'relative rounded-xl py-2 text-sm font-semibold transition-all cursor-pointer min-h-[52px] flex flex-col items-center justify-start pt-1.5',
                    isSel ? 'bg-admin-primary text-white shadow-lg shadow-indigo-200' :
                    isToday ? 'bg-indigo-50 text-admin-primary' :
                    list.length ? 'bg-slate-50 text-slate-700 hover:bg-indigo-50' : 'text-slate-400 hover:bg-slate-50'
                  )}>
                  {d}
                  {list.length > 0 && (
                    <span className={cn('mt-0.5 text-[9px] font-bold rounded-full px-1.5 py-px',
                      isSel ? 'bg-white/25 text-white' : 'bg-admin-primary/10 text-admin-primary')}>
                      {list.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </ACard>

        <ACard title={`Jadwal ${selected.split('-').reverse().join('/')}`}>
          <div className="space-y-3 max-h-[480px] overflow-y-auto admin-scroll">
            {dayBookings.length === 0 && <p className="text-xs text-slate-400 text-center py-10">Tidak ada booking di tanggal ini</p>}
            {dayBookings.map((b) => (
              <div key={b.id} className="rounded-xl border border-slate-100 p-3.5 hover:border-admin-primary/30 transition-colors">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-admin-primary flex items-center gap-1"><Clock size={11} /> {b.start_time}–{b.end_time}</span>
                  <Pill map={BOOKING_STATUS} value={b.status} />
                </div>
                <p className="text-[13px] font-bold text-slate-700 mt-1.5">{b.customer_name}</p>
                <p className="text-[11px] text-slate-400">{(b.items || []).map((i) => i.name).join(', ')}</p>
                <p className="text-[11px] text-slate-400">Terapis: {b.therapist_name} • {formatRupiah(b.total)}</p>
              </div>
            ))}
          </div>
        </ACard>
      </div>
    </div>
  );
}
