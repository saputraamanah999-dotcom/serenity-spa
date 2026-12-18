import React, { useState, useEffect, useCallback } from 'react';
import { Check, Trash2, Star } from 'lucide-react';
import { api, timeAgo, cn } from '../../lib/api';
import { ACard, PageTitle } from '../../components/admin';
import { Stars, useToast } from '../../components/glass';

export default function ReviewsAdmin() {
  const { toast } = useToast();
  const [rows, setRows] = useState(null);
  const [tab, setTab] = useState('pending');

  const load = useCallback(() => {
    api.get('/api/reviews?all=1').then(setRows).catch(() => setRows([]));
  }, []);
  useEffect(() => { load(); }, [load]);

  const approve = async (r) => {
    await api.put('/api/reviews', { id: r.id, approved: true });
    toast('Ulasan disetujui & tampil di website');
    load();
  };
  const remove = async (r) => {
    if (!window.confirm('Hapus ulasan ini?')) return;
    await api.del('/api/reviews', { id: r.id });
    toast('Ulasan dihapus');
    load();
  };

  const list = (rows || []).filter((r) => (tab === 'pending' ? !r.approved : r.approved));
  const pendingCount = (rows || []).filter((r) => !r.approved).length;

  return (
    <div>
      <PageTitle title="Moderasi Testimoni" subtitle="Setujui ulasan pelanggan sebelum tampil di website" />
      <div className="flex gap-2 mb-4">
        {[
          { key: 'pending', label: `Menunggu (${pendingCount})` },
          { key: 'approved', label: 'Disetujui' },
        ].map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={cn('rounded-xl px-4 py-2.5 text-[13px] font-bold transition-all cursor-pointer',
              tab === t.key ? 'bg-admin-primary text-white shadow-md' : 'bg-white text-slate-500 hover:bg-slate-50')}>
            {t.label}
          </button>
        ))}
      </div>
      <ACard>
        {rows === null ? (
          <div className="space-y-3">{[1, 2].map((i) => <div key={i} className="skeleton h-20" />)}</div>
        ) : list.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-10">
            {tab === 'pending' ? 'Tidak ada ulasan menunggu moderasi' : 'Belum ada ulasan disetujui'}
          </p>
        ) : (
          <div className="grid md:grid-cols-2 gap-3">
            {list.map((r) => (
              <div key={r.id} className="rounded-2xl border border-slate-100 p-4.5 p-4 hover:border-admin-primary/25 transition-colors">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-400 text-white text-xs font-bold flex items-center justify-center">
                      {r.name.charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <p className="text-[13px] font-bold text-slate-700">{r.name}</p>
                      <p className="text-[11px] text-slate-400">{r.service_name} • {timeAgo(r.created_at)}</p>
                    </div>
                  </div>
                  <Stars value={r.rating} size={12} />
                </div>
                <p className="text-[13px] text-slate-500 italic mt-3 leading-relaxed">“{r.comment}”</p>
                <div className="flex gap-2 mt-3.5">
                  {!r.approved && (
                    <button onClick={() => approve(r)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold bg-emerald-500 text-white hover:bg-emerald-600 cursor-pointer">
                      <Check size={13} /> Setujui
                    </button>
                  )}
                  <button onClick={() => remove(r)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold bg-rose-50 text-rose-500 hover:bg-rose-100 cursor-pointer">
                    <Trash2 size={13} /> Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </ACard>
    </div>
  );
}
