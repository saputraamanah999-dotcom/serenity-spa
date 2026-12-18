import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Search, Plus, MessageCircle, Printer, Check, X, Ban, CheckCheck, AlertTriangle, CalendarClock, Image as ImageIcon } from 'lucide-react';
import { api, formatRupiah, formatDateLong, formatDateTime, waLink, buildWaBookingMessage, BOOKING_STATUS, PAYMENT_STATUS, PAYMENT_METHODS, cn, todayStr } from '../../lib/api';
import { ACard, PageTitle, Pill } from '../../components/admin';
import { Btn, Modal, Field, useToast, adminInputCls } from '../../components/glass';
import { useSettings } from '../../context/SettingsContext';

const NEXT_ACTIONS = {
  menunggu_konfirmasi: [
    { status: 'terkonfirmasi', label: 'Konfirmasi', icon: Check, cls: 'bg-blue-500 text-white hover:bg-blue-600' },
    { status: 'ditolak', label: 'Tolak', icon: X, cls: 'bg-rose-500 text-white hover:bg-rose-600' },
  ],
  terkonfirmasi: [
    { status: 'selesai', label: 'Selesai', icon: CheckCheck, cls: 'bg-emerald-500 text-white hover:bg-emerald-600' },
    { status: 'no_show', label: 'No-Show', icon: AlertTriangle, cls: 'bg-slate-500 text-white hover:bg-slate-600' },
  ],
};

export default function BookingsAdmin() {
  const { toast } = useToast();
  const { settings } = useSettings();
  const [rows, setRows] = useState(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');
  const [detail, setDetail] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;

  const load = useCallback(() => {
    api.get('/api/bookings').then(setRows).catch(() => setRows([]));
  }, []);
  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    let list = rows || [];
    if (status) list = list.filter((b) => b.status === status);
    if (date) list = list.filter((b) => b.booking_date === date);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((b) =>
        b.code.toLowerCase().includes(q) || b.customer_name.toLowerCase().includes(q) ||
        (b.phone || '').includes(q) || (b.therapist_name || '').toLowerCase().includes(q));
    }
    return list;
  }, [rows, status, date, query]);

  const pages = Math.max(Math.ceil(filtered.length / PER_PAGE), 1);
  const shown = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const updateStatus = async (b, patch, msg) => {
    try {
      await api.put('/api/bookings', { id: b.id, ...patch });
      toast(msg || 'Status diperbarui');
      load();
      if (detail?.id === b.id) setDetail({ ...detail, ...patch });
    } catch (err) { toast(err.message, 'error'); }
  };

  const waCustomer = (b) => {
    const msg = buildWaBookingMessage(settings.templates.wa_booking, {
      spaName: settings.business.name, name: b.customer_name, code: b.code,
      services: (b.items || []).map((i) => i.name).join(', '),
      date: formatDateLong(b.booking_date), time: `${b.start_time} WIB`, total: formatRupiah(b.total),
    });
    window.open(waLink(b.phone, msg), '_blank');
  };

  return (
    <div>
      <PageTitle title="Manajemen Booking" subtitle={`${filtered.length} booking ditemukan`}>
        <Btn variant="admin" onClick={() => setAddOpen(true)} className="!min-h-[42px] !py-2 !text-[13px]"><Plus size={16} /> Booking Manual</Btn>
      </PageTitle>

      <ACard>
        {/* Filter bar */}
        <div className="flex flex-wrap gap-2.5 mb-4">
          <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3.5 py-2.5 flex-1 min-w-[200px]">
            <Search size={15} className="text-slate-400" />
            <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="Cari kode / nama / WA / terapis..."
              className="text-sm outline-none flex-1 bg-transparent text-slate-600 placeholder:text-slate-400" />
          </div>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={cn(adminInputCls, '!w-auto cursor-pointer')}>
            <option value="">Semua Status</option>
            {Object.entries(BOOKING_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <input type="date" value={date} onChange={(e) => { setDate(e.target.value); setPage(1); }} className={cn(adminInputCls, '!w-auto')} />
          {(status || date || query) && (
            <button onClick={() => { setStatus(''); setDate(''); setQuery(''); }}
              className="text-xs font-bold text-rose-500 hover:underline cursor-pointer px-2">Reset</button>
          )}
        </div>

        {rows === null ? (
          <div className="space-y-3">{[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-14" />)}</div>
        ) : shown.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-10">Tidak ada booking yang cocok.</p>
        ) : (
          <div className="overflow-x-auto -mx-5 px-5">
            <table className="w-full text-sm min-w-[820px]">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-100">
                  <th className="pb-3 pr-3 font-bold">Kode</th><th className="pb-3 pr-3 font-bold">Pelanggan</th>
                  <th className="pb-3 pr-3 font-bold">Layanan</th><th className="pb-3 pr-3 font-bold">Jadwal</th>
                  <th className="pb-3 pr-3 font-bold">Terapis</th><th className="pb-3 pr-3 font-bold">Total</th>
                  <th className="pb-3 pr-3 font-bold">Bayar</th><th className="pb-3 font-bold">Status</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((b) => (
                  <tr key={b.id} onClick={() => setDetail(b)} className="border-b border-slate-50 hover:bg-indigo-50/40 cursor-pointer transition-colors">
                    <td className="py-3 pr-3 font-mono font-bold text-admin-primary text-xs">{b.code}</td>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-slate-700">{b.customer_name}</p>
                      <p className="text-[11px] text-slate-400">{b.phone}</p>
                    </td>
                    <td className="py-3 pr-3 text-slate-500 text-xs max-w-[160px] truncate">{(b.items || []).map((i) => i.name).join(', ')}</td>
                    <td className="py-3 pr-3 text-xs text-slate-500 whitespace-nowrap">{b.booking_date}<br /><b className="text-slate-700">{b.start_time}–{b.end_time}</b></td>
                    <td className="py-3 pr-3 text-xs text-slate-500">{b.therapist_name}</td>
                    <td className="py-3 pr-3 font-bold text-slate-700 whitespace-nowrap">{formatRupiah(b.total)}</td>
                    <td className="py-3 pr-3"><Pill map={PAYMENT_STATUS} value={b.payment_status} /></td>
                    <td className="py-3"><Pill map={BOOKING_STATUS} value={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pages > 1 && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
            <p className="text-xs text-slate-400">Halaman {page}/{pages}</p>
            <div className="flex gap-1.5">
              {Array.from({ length: pages }).map((_, i) => (
                <button key={i} onClick={() => setPage(i + 1)}
                  className={cn('w-8 h-8 rounded-lg text-xs font-bold cursor-pointer', page === i + 1 ? 'bg-admin-primary text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200')}>
                  {i + 1}
                </button>
              ))}
            </div>
          </div>
        )}
      </ACard>

      {/* ===== Detail modal ===== */}
      {detail && <DetailModal booking={detail} onClose={() => setDetail(null)} onAction={updateStatus} onWa={waCustomer} settings={settings} reload={load} toast={toast} />}

      {/* ===== Add manual modal ===== */}
      {addOpen && <AddBookingModal onClose={() => setAddOpen(false)} onDone={() => { setAddOpen(false); load(); }} settings={settings} />}
    </div>
  );
}

function DetailModal({ booking: b, onClose, onAction, onWa, settings, reload, toast }) {
  const [resched, setResched] = useState(false);
  const [rDate, setRDate] = useState(b.booking_date);
  const [rTime, setRTime] = useState(b.start_time);

  const doReschedule = async () => {
    try {
      await api.put('/api/bookings', { id: b.id, booking_date: rDate, start_time: rTime });
      toast('Booking berhasil di-reschedule');
      reload(); onClose();
    } catch (err) { toast(err.message, 'error'); }
  };

  const printInvoice = () => window.print();

  return (
    <Modal open onClose={onClose} title={`Booking ${b.code}`} wide>
      <div className="grid sm:grid-cols-2 gap-5 text-sm">
        <div className="space-y-3">
          <div>
            <p className="text-[11px] font-bold text-plum-soft uppercase tracking-wider">Pelanggan</p>
            <p className="font-bold text-plum">{b.customer_name}</p>
            <p className="text-plum-soft text-xs">{b.phone}{b.email ? ` • ${b.email}` : ''}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-plum-soft uppercase tracking-wider">Jadwal</p>
            <p className="font-bold text-plum">{formatDateLong(b.booking_date)}</p>
            <p className="text-plum-soft text-xs">{b.start_time} – {b.end_time} WIB • Terapis: {b.therapist_name}</p>
          </div>
          {b.notes && (
            <div>
              <p className="text-[11px] font-bold text-plum-soft uppercase tracking-wider">Catatan</p>
              <p className="text-plum-soft text-xs bg-amber-50 border border-amber-100 rounded-xl px-3 py-2 mt-1">{b.notes}</p>
            </div>
          )}
          <div>
            <p className="text-[11px] font-bold text-plum-soft uppercase tracking-wider">Dibuat</p>
            <p className="text-xs text-plum-soft">{formatDateTime(b.created_at)}</p>
          </div>
        </div>
        <div>
          <p className="text-[11px] font-bold text-plum-soft uppercase tracking-wider mb-2">Rincian</p>
          <div className="space-y-1.5">
            {(b.items || []).map((it, i) => (
              <div key={i} className="flex justify-between text-[13px]">
                <span className="text-plum">{it.name}</span><span className="text-plum">{formatRupiah(it.price)}</span>
              </div>
            ))}
            <div className="border-t border-dashed border-plum/15 pt-2 space-y-1">
              <div className="flex justify-between text-[13px] text-plum-soft"><span>Subtotal</span><span>{formatRupiah(b.subtotal)}</span></div>
              {b.discount > 0 && <div className="flex justify-between text-[13px] text-emerald-600 font-semibold"><span>Diskon {b.voucher_code && `(${b.voucher_code})`}</span><span>-{formatRupiah(b.discount)}</span></div>}
              <div className="flex justify-between font-display text-lg font-bold text-plum"><span>Total</span><span className="text-gold-deep">{formatRupiah(b.total)}</span></div>
            </div>
          </div>
          <div className="flex gap-2 mt-3">
            <Pill map={PAYMENT_METHODS[b.payment_method] ? { x: { label: PAYMENT_METHODS[b.payment_method].label, badge: 'bg-indigo-100 text-indigo-700 border border-indigo-200' } } : {}} value="x" />
            <Pill map={PAYMENT_STATUS} value={b.payment_status} />
          </div>
          {b.payment_proof_url && (
            <a href={b.payment_proof_url} target="_blank" rel="noreferrer" className="mt-3 flex items-center gap-2 text-xs font-bold text-admin-primary hover:underline">
              <ImageIcon size={14} /> Lihat bukti pembayaran
            </a>
          )}
        </div>
      </div>

      {/* Aksi */}
      <div className="flex flex-wrap gap-2 mt-6 pt-5 border-t border-plum/10">
        {(NEXT_ACTIONS[b.status] || []).map((a) => (
          <button key={a.status} onClick={() => onAction(b, { status: a.status, ...(a.status === 'selesai' ? { payment_status: b.payment_status === 'belum_bayar' ? 'lunas' : b.payment_status } : {}) }, `Booking ${a.label.toLowerCase()}`)}
            className={cn('inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer', a.cls)}>
            <a.icon size={14} /> {a.label}
          </button>
        ))}
        {b.payment_status === 'menunggu_verifikasi' && (
          <button onClick={() => onAction(b, { payment_status: 'lunas' }, 'Pembayaran diverifikasi')}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold bg-emerald-500 text-white hover:bg-emerald-600 cursor-pointer">
            <Check size={14} /> Verifikasi Pembayaran
          </button>
        )}
        {b.payment_status === 'belum_bayar' && b.status !== 'dibatalkan' && (
          <button onClick={() => onAction(b, { payment_status: 'lunas' }, 'Pembayaran dicatat lunas')}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold bg-cyan-500 text-white hover:bg-cyan-600 cursor-pointer">
            <Check size={14} /> Catat Lunas (Manual)
          </button>
        )}
        {!['dibatalkan', 'selesai', 'ditolak'].includes(b.status) && (
          <>
            <button onClick={() => setResched(!resched)}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold bg-indigo-100 text-indigo-700 hover:bg-indigo-200 cursor-pointer">
              <CalendarClock size={14} /> Reschedule
            </button>
            <button onClick={() => onAction(b, { status: 'dibatalkan' }, 'Booking dibatalkan')}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold bg-rose-100 text-rose-600 hover:bg-rose-200 cursor-pointer">
              <Ban size={14} /> Batalkan
            </button>
          </>
        )}
        <button onClick={() => onWa(b)} className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold bg-[#25D366] text-white hover:bg-[#1eb856] cursor-pointer">
          <MessageCircle size={14} /> Chat WA
        </button>
        <button onClick={printInvoice} className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer">
          <Printer size={14} /> Invoice
        </button>
      </div>

      {resched && (
        <div className="mt-4 glass-chip rounded-2xl p-4 flex flex-wrap items-end gap-3">
          <Field label="Tanggal baru">
            <input type="date" className={adminInputCls} value={rDate} min={todayStr()} onChange={(e) => setRDate(e.target.value)} />
          </Field>
          <Field label="Jam baru">
            <input type="time" className={adminInputCls} value={rTime} onChange={(e) => setRTime(e.target.value)} />
          </Field>
          <Btn variant="admin" className="!min-h-[42px] !py-2 !text-xs" onClick={doReschedule}>Simpan Jadwal</Btn>
        </div>
      )}

      {/* Area cetak invoice */}
      <div className="print-area hidden print:block text-black p-8">
        <h1 className="text-2xl font-bold">{settings.business.name}</h1>
        <p className="text-sm">{settings.business.address}, {settings.business.city} • {settings.business.phone}</p>
        <hr className="my-4" />
        <p><b>Invoice:</b> {b.code}</p>
        <p><b>Pelanggan:</b> {b.customer_name} ({b.phone})</p>
        <p><b>Jadwal:</b> {formatDateLong(b.booking_date)} {b.start_time} WIB • Terapis: {b.therapist_name}</p>
        <table className="w-full my-4 text-sm">
          {(b.items || []).map((it, i) => (
            <tr key={i}><td className="py-1">{it.name}</td><td className="text-right">{formatRupiah(it.price)}</td></tr>
          ))}
          <tr className="font-bold border-t"><td className="py-2">TOTAL</td><td className="text-right">{formatRupiah(b.total)}</td></tr>
        </table>
        <p className="text-xs">Status: {BOOKING_STATUS[b.status]?.label} • Pembayaran: {PAYMENT_STATUS[b.payment_status]?.label} ({PAYMENT_METHODS[b.payment_method]?.label})</p>
        <p className="text-xs mt-4">Terima kasih telah memilih {settings.business.name}.</p>
      </div>
    </Modal>
  );
}

function AddBookingModal({ onClose, onDone, settings }) {
  const { toast } = useToast();
  const [services, setServices] = useState([]);
  const [packages, setPackages] = useState([]);
  const [therapists, setTherapists] = useState([]);
  const [sel, setSel] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', date: todayStr(), time: '10:00', therapist_id: '', method: 'cash' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/api/services'), api.get('/api/packages'), api.get('/api/therapists')])
      .then(([s, p, t]) => { setServices(s); setPackages(p); setTherapists(t); });
  }, []);

  const catalog = [
    ...services.map((s) => ({ key: `s-${s.id}`, name: s.name, price: s.price, duration: s.duration_min, type: 'service', ref_id: s.id })),
    ...packages.map((p) => ({ key: `p-${p.id}`, name: `[Paket] ${p.name}`, price: p.price, duration: p.duration_min, type: 'package', ref_id: p.id })),
  ];

  const submit = async () => {
    const item = catalog.find((c) => c.key === sel);
    if (!item) return toast('Pilih layanan dulu', 'error');
    if (!form.name || !form.phone) return toast('Nama & WA wajib diisi', 'error');
    setBusy(true);
    try {
      await api.post('/api/bookings', {
        customer_name: form.name, phone: form.phone,
        booking_date: form.date, start_time: form.time,
        therapist_id: form.therapist_id || null,
        items: [{ type: item.type, ref_id: item.ref_id, name: item.name.replace('[Paket] ', ''), price: item.price, duration: item.duration }],
        payment_method: form.method,
      });
      toast('Booking manual dibuat');
      onDone();
    } catch (err) { toast(err.message, 'error'); }
    finally { setBusy(false); }
  };

  return (
    <Modal open onClose={onClose} title="Booking Manual (Walk-in / Telepon)">
      <div className="space-y-4">
        <Field label="Layanan / Paket" required>
          <select className={adminInputCls} value={sel} onChange={(e) => setSel(e.target.value)}>
            <option value="">Pilih...</option>
            {catalog.map((c) => <option key={c.key} value={c.key}>{c.name} — {formatRupiah(c.price)}</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Nama" required><input className={adminInputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="No. WhatsApp" required><input className={adminInputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Tanggal"><input type="date" className={adminInputCls} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
          <Field label="Jam"><input type="time" className={adminInputCls} value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Terapis">
            <select className={adminInputCls} value={form.therapist_id} onChange={(e) => setForm({ ...form, therapist_id: e.target.value })}>
              <option value="">Otomatis</option>
              {therapists.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </Field>
          <Field label="Pembayaran">
            <select className={adminInputCls} value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
              {Object.entries(PAYMENT_METHODS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </Field>
        </div>
        <Btn variant="admin" className="w-full" onClick={submit} disabled={busy}>{busy ? 'Menyimpan...' : 'Buat Booking'}</Btn>
      </div>
    </Modal>
  );
}
