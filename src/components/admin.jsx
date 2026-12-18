import React, { useState, useEffect, useRef, useCallback } from 'react';
import { NavLink, Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, CalendarCheck, CalendarDays, Users, Gift, HeartHandshake,
  TicketPercent, Tag, Images, BookOpen, MessageSquareHeart, HelpCircle, Inbox, BarChart3,
  Bell, Settings, LogOut, Search, ChevronDown, Plus, Pencil, Trash2, X, Upload, Loader2, Menu,
} from 'lucide-react';
import { cn, api, timeAgo } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast, Field, Modal, Btn, adminInputCls } from './glass';
import Icon, { icon } from './icons';
import { LogoMark } from './logo';
import { ThemeToggle, LangToggle } from './toggles';
import supabase from '../lib/supabase';

// ================= Menu =================
export const ADMIN_MENU = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/booking', icon: CalendarCheck, label: 'Booking' },
  { to: '/admin/kalender', icon: CalendarDays, label: 'Kalender' },
  { to: '/admin/pelanggan', icon: Users, label: 'Pelanggan' },
  { to: '/admin/layanan', icon: icon('lotus'), label: 'Layanan' },
  { to: '/admin/paket', icon: Gift, label: 'Paket' },
  { to: '/admin/terapis', icon: HeartHandshake, label: 'Terapis' },
  { to: '/admin/voucher', icon: TicketPercent, label: 'Voucher' },
  { to: '/admin/promo', icon: Tag, label: 'Promo' },
  { to: '/admin/galeri', icon: Images, label: 'Galeri' },
  { to: '/admin/blog', icon: BookOpen, label: 'Blog' },
  { to: '/admin/testimoni', icon: MessageSquareHeart, label: 'Testimoni' },
  { to: '/admin/faq', icon: HelpCircle, label: 'FAQ' },
  { to: '/admin/pesan', icon: Inbox, label: 'Pesan Masuk' },
  { to: '/admin/laporan', icon: BarChart3, label: 'Laporan' },
  { to: '/admin/pengaturan', icon: Settings, label: 'Pengaturan' },
];

// ================= Admin Layout =================
export function AdminLayout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notifs, setNotifs] = useState([]);
  const [bellOpen, setBellOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const bellRef = useRef(null);
  const location = useLocation();

  const loadNotifs = useCallback(() => {
    api.get('/api/notifications').then(setNotifs).catch(() => {});
  }, []);

  useEffect(() => {
    loadNotifs();
    const iv = setInterval(loadNotifs, 15000);
    return () => clearInterval(iv);
  }, [loadNotifs]);

  useEffect(() => {
    const close = (e) => { if (bellRef.current && !bellRef.current.contains(e.target)) { setBellOpen(false); setUserOpen(false); } };
    document.addEventListener('click', close);
    const esc = (e) => { if (e.key === 'Escape') { setBellOpen(false); setUserOpen(false); setMobileNav(false); } };
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('click', close); document.removeEventListener('keydown', esc); };
  }, []);

  // Tutup drawer mobile saat pindah halaman
  useEffect(() => { setMobileNav(false); setBellOpen(false); }, [location.pathname]);

  const unread = notifs.filter((n) => !n.read).length;

  const markAll = async () => {
    await api.put('/api/notifications', { all: true });
    loadNotifs();
  };

  const logout = async () => {
    await supabase.auth.signOut();
    navigate('/admin/login');
  };

  const sidebar = (
    <div className="flex flex-col h-full">
      <Link to="/admin" className="flex items-center gap-2.5 px-5 pt-6 pb-5">
        <LogoMark size={36} idSuffix="adm" className="shrink-0" />
        <span className="font-display font-bold text-lg text-slate-800">Serenity<span className="text-admin-primary">Admin</span></span>
      </Link>
      <nav className="flex-1 overflow-y-auto admin-scroll px-3 pb-4 space-y-0.5">
        {ADMIN_MENU.map((m) => (
          <NavLink key={m.to} to={m.to} end={m.end} onClick={() => setMobileNav(false)}
            className={({ isActive }) => cn(
              'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold transition-all',
              isActive
                ? 'bg-admin-primary/10 text-admin-primary'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
            )}>
            <m.icon size={17} /> {m.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-3 border-t border-slate-100">
        <Link to="/" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold text-slate-500 hover:bg-slate-100">
          <Icon name="external" size={16} /> Lihat Website
        </Link>
        <button onClick={logout} className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold text-rose-500 hover:bg-rose-50 cursor-pointer">
          <LogOut size={16} /> Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-admin-bg">
      {/* Sidebar desktop */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-[230px] bg-white border-r border-slate-100 z-40">
        {sidebar}
      </aside>

      {/* Sidebar mobile */}
      <AnimatePresence>
        {mobileNav && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/40 z-40 lg:hidden" onClick={() => setMobileNav(false)} />
            <motion.aside initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }}
              transition={{ type: 'spring', damping: 26, stiffness: 300 }}
              className="fixed inset-y-0 left-0 w-[240px] bg-white z-50 lg:hidden shadow-2xl">
              {sidebar}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="lg:pl-[230px] min-w-0">
        <header className="sticky top-0 z-30 bg-admin-bg/85 backdrop-blur-lg px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <button onClick={() => setMobileNav(true)} aria-label="Menu admin"
            className="lg:hidden w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-slate-600 cursor-pointer">
            <Menu size={18} />
          </button>
          <div className="hidden sm:flex items-center gap-2 bg-white rounded-xl px-3.5 py-2.5 shadow-sm w-72 min-w-0">
            <Search size={15} className="text-slate-400" />
            <input placeholder="Cari menu..." className="text-sm outline-none flex-1 text-slate-600 placeholder:text-slate-400"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const q = e.target.value.toLowerCase();
                  const found = ADMIN_MENU.find((m) => m.label.toLowerCase().includes(q));
                  if (found) { navigate(found.to); e.target.value = ''; }
                }
              }} />
          </div>
          <div className="flex items-center gap-2.5" ref={bellRef}>
            <div className="hidden sm:flex items-center gap-2.5">
              <LangToggle />
              <ThemeToggle />
            </div>
            <div className="relative">
              <button onClick={(e) => { e.stopPropagation(); setBellOpen(!bellOpen); setUserOpen(false); }}
                aria-label="Notifikasi"
                className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-slate-500 hover:text-admin-primary transition-colors cursor-pointer relative">
                <Bell size={17} />
                {unread > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {unread > 9 ? '9+' : unread}
                  </span>
                )}
              </button>
              <AnimatePresence>
                {bellOpen && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                    /* Mobile: panel hampir penuh lebar, terpotong tidak mungkin.
                       Desktop (sm+): popover 380px di-clamp ke viewport. */
                    className="fixed inset-x-3 top-16 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2
                      w-auto sm:w-[380px] sm:max-w-[calc(100vw-24px)]
                      max-h-[70dvh] sm:max-h-80 overflow-y-auto admin-scroll
                      bg-white rounded-2xl shadow-2xl border border-slate-100 z-50">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 sticky top-0 bg-white z-10">
                      <p className="font-bold text-sm text-slate-700">Notifikasi</p>
                      <button onClick={markAll} className="text-[11px] font-bold text-admin-primary hover:underline cursor-pointer">Tandai dibaca</button>
                    </div>
                    <div className="">
                      {notifs.length === 0 && <p className="text-xs text-slate-400 text-center py-6">Belum ada notifikasi</p>}
                      {notifs.slice(0, 12).map((n) => (
                        <button key={n.id} onClick={() => { api.put('/api/notifications', { id: n.id }).then(loadNotifs); if (n.link) navigate(n.link); setBellOpen(false); }}
                          className={cn('w-full text-left px-4 py-3 border-b border-slate-50 hover:bg-slate-50 cursor-pointer', !n.read && 'bg-indigo-50/50')}>
                          <p className="text-[13px] font-bold text-slate-700 flex items-start gap-2">
                            {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-admin-primary shrink-0 mt-1.5" />}
                            <span className="min-w-0 break-words">{n.title}</span>
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5 line-clamp-2 break-words">{n.message}</p>
                          <p className="text-[10px] text-slate-400 mt-1">{timeAgo(n.created_at)}</p>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="relative">
              <button onClick={(e) => { e.stopPropagation(); setUserOpen(!userOpen); setBellOpen(false); }}
                className="flex items-center gap-2 bg-white rounded-xl pl-1.5 pr-2.5 py-1.5 shadow-sm cursor-pointer">
                <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-admin-primary to-indigo-400 text-white text-xs font-bold flex items-center justify-center">
                  {(user?.email || 'A').charAt(0).toUpperCase()}
                </span>
                <span className="text-xs font-bold text-slate-600 max-w-[110px] truncate hidden sm:block">{user?.email}</span>
                <ChevronDown size={13} className="text-slate-400" />
              </button>
              <AnimatePresence>
                {userOpen && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                    className="absolute right-0 mt-2 w-44 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50">
                    <p className="px-4 py-3 text-[11px] text-slate-400 border-b border-slate-50 truncate">{user?.email}</p>
                    <button onClick={logout} className="w-full text-left px-4 py-2.5 text-[13px] font-semibold text-rose-500 hover:bg-rose-50 flex items-center gap-2 cursor-pointer">
                      <LogOut size={14} /> Keluar
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="px-4 sm:px-6 pb-10 min-w-0 w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

// ================= Page Title =================
export function PageTitle({ title, subtitle, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-6 mt-2">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

// ================= Admin Card =================
export function ACard({ title, children, className = '', action }) {
  return (
    <div className={cn('bg-white rounded-2xl shadow-[0_2px_16px_rgba(109,93,246,0.07)] p-5', className)}>
      {(title || action) && (
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-slate-700 text-[15px]">{title}</h3>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

// ================= Status Pill =================
export function Pill({ map, value }) {
  const s = map[value] || { label: value, badge: 'bg-slate-100 text-slate-500' };
  return <span className={cn('inline-block text-[11px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap', s.badge)}>{s.label}</span>;
}

// ================= Image Field =================
export function ImageField({ value, onChange, label = 'Gambar' }) {
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();
  const pick = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploading(true);
    try {
      const { uploadImage } = await import('../lib/api');
      const url = await uploadImage(f, 'media');
      onChange(url);
      toast('Gambar terunggah');
    } catch (err) { toast(err.message, 'error'); }
    finally { setUploading(false); }
  };
  return (
    <Field label={label}>
      <div className="flex items-center gap-3">
        {value ? (
          <img src={value} alt="preview" className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0" />
        ) : (
          <div className="w-16 h-16 rounded-xl bg-slate-100 flex items-center justify-center text-slate-300 shrink-0"><Images size={20} /></div>
        )}
        <div className="flex-1 space-y-2">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-admin-primary bg-admin-primary/10 rounded-xl px-3.5 py-2.5 cursor-pointer hover:bg-admin-primary/20 transition-colors">
            {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
            {uploading ? 'Mengunggah...' : 'Upload Gambar'}
            <input type="file" accept="image/*" className="hidden" onChange={pick} disabled={uploading} />
          </label>
          <input className={adminInputCls} value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="atau tempel URL gambar" />
        </div>
      </div>
    </Field>
  );
}

// ================= Schedule Editor (terapis) =================
const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export function ScheduleEditor({ value = [], onChange }) {
  const rows = DAYS.map((_, d) => value.find((s) => s.day_of_week === d) || { day_of_week: d, active: false, start_time: '09:00', end_time: '17:00' });
  const setRow = (d, patch) => {
    const next = rows.map((r) => (r.day_of_week === d ? { ...r, ...patch } : r));
    onChange(next);
  };
  return (
    <div className="space-y-2">
      {rows.map((r) => (
        <div key={r.day_of_week} className={cn('flex items-center gap-2.5 rounded-xl border px-3 py-2', r.active ? 'border-admin-primary/30 bg-indigo-50/40' : 'border-slate-200')}>
          <button type="button" onClick={() => setRow(r.day_of_week, { active: !r.active })}
            className={cn('w-9 h-5 rounded-full relative transition-colors shrink-0 cursor-pointer', r.active ? 'bg-admin-primary' : 'bg-slate-300')}>
            <span className={cn('absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all', r.active ? 'left-[18px]' : 'left-0.5')} />
          </button>
          <span className={cn('text-xs font-bold w-14', r.active ? 'text-slate-700' : 'text-slate-400')}>{DAYS[r.day_of_week]}</span>
          <input type="time" disabled={!r.active} value={r.start_time} onChange={(e) => setRow(r.day_of_week, { start_time: e.target.value })}
            className={cn(adminInputCls, '!py-1.5 !w-[105px] text-xs disabled:opacity-40')} />
          <span className="text-slate-400 text-xs">s.d.</span>
          <input type="time" disabled={!r.active} value={r.end_time} onChange={(e) => setRow(r.day_of_week, { end_time: e.target.value })}
            className={cn(adminInputCls, '!py-1.5 !w-[105px] text-xs disabled:opacity-40')} />
        </div>
      ))}
    </div>
  );
}

// ================= Generic CRUD Page =================
export function CrudPage({
  title, subtitle, endpoint, singular, columns, fields, defaultForm,
  toForm = (r) => ({ ...r }), toPayload = (f) => f, searchKeys = [], canDelete = true,
}) {
  const { toast } = useToast();
  const [rows, setRows] = useState(null);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const PER_PAGE = 9;

  const load = useCallback(() => {
    api.get(`${endpoint}${endpoint.includes('?') ? '&' : '?'}all=1`).then(setRows).catch((e) => { toast(e.message, 'error'); setRows([]); });
  }, [endpoint]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setEditing(null); setForm(defaultForm); setModal(true); };
  const openEdit = (row) => { setEditing(row); setForm(toForm(row)); setModal(true); };

  const save = async () => {
    for (const f of fields) {
      if (f.required && !form[f.name] && form[f.name] !== 0 && form[f.name] !== false) {
        toast(`${f.label} wajib diisi`, 'error');
        return;
      }
    }
    setSaving(true);
    try {
      const payload = toPayload(form);
      if (editing) {
        await api.put(endpoint, { ...payload, id: editing.id });
        toast(`${singular} diperbarui`);
      } else {
        await api.post(endpoint, payload);
        toast(`${singular} ditambahkan`);
      }
      setModal(false);
      load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (row) => {
    if (!window.confirm(`Hapus "${row.name || row.title || row.question || row.code}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    try {
      await api.del(endpoint, { id: row.id });
      toast(`${singular} dihapus`);
      load();
    } catch (err) { toast(err.message, 'error'); }
  };

  const filtered = (rows || []).filter((r) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return searchKeys.some((k) => String(r[k] || '').toLowerCase().includes(q));
  });
  const pages = Math.max(Math.ceil(filtered.length / PER_PAGE), 1);
  const shown = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div>
      <PageTitle title={title} subtitle={subtitle}>
        <Btn variant="admin" onClick={openAdd} className="!min-h-[42px] !py-2 !text-[13px]"><Plus size={16} /> Tambah {singular}</Btn>
      </PageTitle>

      <ACard>
        <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3.5 py-2.5 mb-4 w-full sm:w-80">
          <Search size={15} className="text-slate-400" />
          <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder={`Cari ${singular.toLowerCase()}...`}
            className="text-sm outline-none flex-1 bg-transparent text-slate-600 placeholder:text-slate-400" />
        </div>

        {rows === null ? (
          <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="skeleton h-14" />)}</div>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-10">Belum ada data. Klik “Tambah {singular}” untuk mulai.</p>
        ) : (
          <div className="overflow-x-auto -mx-5 px-5">
            <table className="w-full text-sm min-w-[640px]">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-100">
                  {columns.map((c) => <th key={c.label} className="pb-3 pr-4 font-bold">{c.label}</th>)}
                  <th className="pb-3 font-bold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.id} className="border-b border-slate-50 hover:bg-indigo-50/30 transition-colors">
                    {columns.map((c) => (
                      <td key={c.label} className="py-3 pr-4 text-slate-600">{c.render ? c.render(r) : r[c.key]}</td>
                    ))}
                    <td className="py-3 text-right whitespace-nowrap">
                      <button onClick={() => openEdit(r)} aria-label="Edit"
                        className="p-2 rounded-lg text-slate-400 hover:text-admin-primary hover:bg-admin-primary/10 transition-colors cursor-pointer">
                        <Pencil size={15} />
                      </button>
                      {canDelete && (
                        <button onClick={() => remove(r)} aria-label="Hapus"
                          className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer">
                          <Trash2 size={15} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pages > 1 && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
            <p className="text-xs text-slate-400">{filtered.length} data • halaman {page}/{pages}</p>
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

      {/* Modal form */}
      <AnimatePresence>
        {modal && (
          <motion.div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center sm:p-6"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-slate-900/45 backdrop-blur-sm" onClick={() => setModal(false)} />
            <motion.div
              initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
              transition={{ type: 'spring', damping: 26, stiffness: 300 }}
              className="relative bg-white rounded-t-3xl sm:rounded-3xl w-full sm:max-w-xl max-h-[90vh] overflow-y-auto admin-scroll shadow-2xl"
            >
              <div className="sticky top-0 bg-white/95 backdrop-blur flex items-center justify-between px-6 py-4 border-b border-slate-100 z-10">
                <h3 className="font-bold text-slate-800">{editing ? `Edit ${singular}` : `Tambah ${singular}`}</h3>
                <button onClick={() => setModal(false)} className="p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer" aria-label="Tutup"><X size={17} /></button>
              </div>
              <div className="p-6 space-y-4">
                {fields.map((f) => (
                  <AdminField key={f.name} field={f} form={form} setForm={setForm} />
                ))}
                <div className="flex gap-2.5 pt-2">
                  <Btn variant="ghost" className="!text-slate-500 flex-1" onClick={() => setModal(false)}>Batal</Btn>
                  <Btn variant="admin" className="flex-1" onClick={save} disabled={saving}>
                    {saving ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Tambah'}
                  </Btn>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AdminField({ field: f, form, setForm }) {
  const val = form[f.name];
  const set = (v) => setForm({ ...form, [f.name]: v });

  if (f.type === 'image') return <ImageField label={f.label} value={val} onChange={set} />;
  if (f.type === 'schedules') {
    return <Field label={f.label}><ScheduleEditor value={val || []} onChange={set} /></Field>;
  }
  if (f.type === 'textarea') {
    return (
      <Field label={f.label} required={f.required} hint={f.hint}>
        <textarea className={adminInputCls} rows={f.rows || 3} value={val || ''} onChange={(e) => set(e.target.value)} placeholder={f.placeholder} />
      </Field>
    );
  }
  if (f.type === 'select') {
    return (
      <Field label={f.label} required={f.required}>
        <select className={adminInputCls} value={val ?? ''} onChange={(e) => set(e.target.value)}>
          {f.options.map((o) => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
        </select>
      </Field>
    );
  }
  if (f.type === 'toggle') {
    return (
      <div className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3">
        <span className="text-sm font-semibold text-slate-600">{f.label}</span>
        <button type="button" onClick={() => set(!val)}
          className={cn('w-11 h-6 rounded-full relative transition-colors cursor-pointer', val ? 'bg-admin-primary' : 'bg-slate-300')}>
          <span className={cn('absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all', val ? 'left-[22px]' : 'left-0.5')} />
        </button>
      </div>
    );
  }
  if (f.type === 'lines') {
    return (
      <Field label={f.label} hint={f.hint || 'Satu item per baris'}>
        <textarea className={adminInputCls} rows={4}
          value={Array.isArray(val) ? val.join('\n') : val || ''}
          onChange={(e) => set(e.target.value.split('\n').filter((x) => x.trim()))} />
      </Field>
    );
  }
  return (
    <Field label={f.label} required={f.required} hint={f.hint}>
      <input type={f.type || 'text'} className={adminInputCls} value={val ?? ''}
        onChange={(e) => set(f.type === 'number' ? Number(e.target.value) : e.target.value)} placeholder={f.placeholder} />
    </Field>
  );
}
