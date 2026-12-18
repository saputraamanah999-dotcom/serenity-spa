import React, { useState, useEffect, useCallback } from 'react';
import { Mail, MailOpen, Trash2, MessageCircle } from 'lucide-react';
import { api, timeAgo, waLink, cn } from '../../lib/api';
import { ACard, PageTitle } from '../../components/admin';
import { useToast } from '../../components/glass';

export default function MessagesAdmin() {
  const { toast } = useToast();
  const [rows, setRows] = useState(null);

  const load = useCallback(() => {
    api.get('/api/contact').then(setRows).catch(() => setRows([]));
  }, []);
  useEffect(() => { load(); }, [load]);

  const toggleRead = async (m) => {
    await api.put('/api/contact', { id: m.id, read: !m.read });
    load();
  };
  const remove = async (m) => {
    if (!window.confirm('Hapus pesan ini?')) return;
    await api.del('/api/contact', { id: m.id });
    toast('Pesan dihapus');
    load();
  };

  return (
    <div>
      <PageTitle title="Pesan Masuk" subtitle="Pesan dari form kontak website" />
      <ACard>
        {rows === null ? (
          <div className="space-y-3">{[1, 2].map((i) => <div key={i} className="skeleton h-20" />)}</div>
        ) : rows.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-10">Belum ada pesan masuk.</p>
        ) : (
          <div className="space-y-2.5">
            {rows.map((m) => (
              <div key={m.id} className={cn('rounded-2xl border p-4 transition-colors', m.read ? 'border-slate-100' : 'border-admin-primary/30 bg-indigo-50/40')}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-slate-700 flex items-center gap-2">
                      {m.read ? <MailOpen size={14} className="text-slate-400" /> : <Mail size={14} className="text-admin-primary" />}
                      {m.name}
                      <span className="text-[10px] font-semibold text-slate-400">{timeAgo(m.created_at)}</span>
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">{m.phone || '-'} {m.email && `• ${m.email}`}</p>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{m.message}</p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    {m.phone && (
                      <a href={waLink(m.phone, `Halo ${m.name}, terima kasih sudah menghubungi kami. Menanggapi pesan Anda: "${m.message.slice(0, 60)}..."`)} target="_blank" rel="noreferrer"
                        aria-label="Balas via WA"
                        className="p-2 rounded-lg text-emerald-500 hover:bg-emerald-50 transition-colors">
                        <MessageCircle size={15} />
                      </a>
                    )}
                    <button onClick={() => toggleRead(m)} aria-label="Tandai baca/belum" className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 transition-colors cursor-pointer">
                      {m.read ? <Mail size={15} /> : <MailOpen size={15} />}
                    </button>
                    <button onClick={() => remove(m)} aria-label="Hapus" className="p-2 rounded-lg text-rose-400 hover:bg-rose-50 transition-colors cursor-pointer">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </ACard>
    </div>
  );
}
