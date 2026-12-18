import React, { useState, useEffect, useCallback } from 'react';
import { BellRing, CheckCheck, Trash2 } from 'lucide-react';
import { api, timeAgo, cn } from '../../lib/api';
import { ACard, PageTitle } from '../../components/admin';
import { Btn, useToast } from '../../components/glass';

const TYPE_COLORS = {
  booking_baru: 'bg-indigo-100 text-indigo-600',
  status_booking: 'bg-blue-100 text-blue-600',
  review_baru: 'bg-amber-100 text-amber-600',
  pesan_baru: 'bg-emerald-100 text-emerald-600',
};

export default function NotificationsPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState(null);

  const load = useCallback(() => {
    api.get('/api/notifications').then(setRows).catch(() => setRows([]));
  }, []);
  useEffect(() => { load(); }, [load]);

  const markAll = async () => {
    await api.put('/api/notifications', { all: true });
    toast('Semua notifikasi ditandai dibaca');
    load();
  };
  const remove = async (id) => {
    await api.del('/api/notifications', { id });
    load();
  };

  return (
    <div>
      <PageTitle title="Notifikasi" subtitle="Aktivitas terbaru di website">
        <Btn variant="admin" className="!min-h-[42px] !py-2 !text-[13px]" onClick={markAll}>
          <CheckCheck size={15} /> Tandai Semua Dibaca
        </Btn>
      </PageTitle>
      <ACard>
        {rows === null ? (
          <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="skeleton h-16" />)}</div>
        ) : rows.length === 0 ? (
          <div className="text-center py-12">
            <BellRing size={34} className="mx-auto text-slate-300 mb-3" />
            <p className="text-sm text-slate-400">Belum ada notifikasi.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {rows.map((n) => (
              <div key={n.id} className={cn('flex items-start gap-3 rounded-2xl border p-4 transition-colors',
                n.read ? 'border-slate-100' : 'border-admin-primary/25 bg-indigo-50/40')}>
                <span className={cn('w-9 h-9 rounded-xl flex items-center justify-center shrink-0', TYPE_COLORS[n.type] || 'bg-slate-100 text-slate-500')}>
                  <BellRing size={15} />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-bold text-slate-700">{n.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{n.message}</p>
                  <p className="text-[10px] text-slate-400 mt-1">{timeAgo(n.created_at)}</p>
                </div>
                <button onClick={() => remove(n.id)} aria-label="Hapus" className="p-2 rounded-lg text-slate-300 hover:text-rose-500 hover:bg-rose-50 cursor-pointer">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </ACard>
    </div>
  );
}
