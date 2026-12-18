import React, { useState, useEffect } from 'react';
import { Save, Plus, Trash2, Building2, CreditCard, CalendarClock, Megaphone, Search, Palette, Gift } from 'lucide-react';
import { api, cn, uploadImage } from '../../lib/api';
import { useSettings } from '../../context/SettingsContext';
import { ACard, PageTitle } from '../../components/admin';
import { Btn, Field, useToast, adminInputCls } from '../../components/glass';

function Toggle({ value, onChange, label, desc }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3">
      <div>
        <p className="text-sm font-semibold text-slate-700">{label}</p>
        {desc && <p className="text-[11px] text-slate-400 mt-0.5">{desc}</p>}
      </div>
      <button type="button" onClick={() => onChange(!value)}
        className={cn('w-11 h-6 rounded-full relative transition-colors cursor-pointer shrink-0', value ? 'bg-admin-primary' : 'bg-slate-300')}>
        <span className={cn('absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all', value ? 'left-[22px]' : 'left-0.5')} />
      </button>
    </div>
  );
}

function Inp({ label, value, onChange, type = 'text', hint, placeholder }) {
  return (
    <Field label={label} hint={hint}>
      <input type={type} className={adminInputCls} value={value ?? ''} onChange={(e) => onChange(type === 'number' ? Number(e.target.value) : e.target.value)} placeholder={placeholder} />
    </Field>
  );
}

const THEME_SWATCHES = ['#C9A66B', '#D48C9B', '#8E7CC3', '#6B9E8F', '#C77E5E', '#5E8AC7'];

export default function SettingsPage() {
  const { settings, refresh } = useSettings();
  const { toast } = useToast();
  const [biz, setBiz] = useState(settings.business);
  const [pay, setPay] = useState(settings.payment);
  const [bkg, setBkg] = useState(settings.booking);
  const [addons, setAddons] = useState(settings.addons);
  const [ann, setAnn] = useState(settings.announcement);
  const [seo, setSeo] = useState(settings.seo);
  const [tpl, setTpl] = useState(settings.templates);
  const [holidays, setHolidays] = useState([]);
  const [hol, setHol] = useState({ date: '', name: '' });
  const [saving, setSaving] = useState('');

  useEffect(() => {
    setBiz(settings.business); setPay(settings.payment); setBkg(settings.booking);
    setAddons(settings.addons); setAnn(settings.announcement); setSeo(settings.seo); setTpl(settings.templates);
  }, [settings]);

  useEffect(() => { api.get('/api/holidays').then(setHolidays).catch(() => {}); }, []);

  const save = async (key, value) => {
    setSaving(key);
    try {
      await api.put('/api/settings', { key, value });
      await refresh();
      toast('Pengaturan tersimpan');
    } catch (err) { toast(err.message, 'error'); }
    finally { setSaving(''); }
  };

  const addHoliday = async () => {
    if (!hol.date || !hol.name) return toast('Isi tanggal & nama libur', 'error');
    await api.post('/api/holidays', hol);
    setHol({ date: '', name: '' });
    api.get('/api/holidays').then(setHolidays);
    toast('Hari libur ditambahkan');
  };
  const delHoliday = async (id) => {
    await api.del('/api/holidays', { id });
    api.get('/api/holidays').then(setHolidays);
  };

  const uploadQris = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const url = await uploadImage(f, 'media');
      setPay({ ...pay, qris_image: url });
      toast('QRIS terunggah — jangan lupa Simpan');
    } catch (err) { toast(err.message, 'error'); }
  };

  return (
    <div>
      <PageTitle title="Pengaturan" subtitle="Semua konten & konfigurasi bisnis — tanpa coding" />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* ===== Profil Bisnis ===== */}
        <ACard>
          <h3 className="font-bold text-slate-700 flex items-center gap-2 mb-4"><Building2 size={17} className="text-admin-primary" /> Profil Bisnis</h3>
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <Inp label="Nama Spa" value={biz.name} onChange={(v) => setBiz({ ...biz, name: v })} />
              <Inp label="Tagline" value={biz.tagline} onChange={(v) => setBiz({ ...biz, tagline: v })} />
            </div>
            <Inp label="Alamat" value={biz.address} onChange={(v) => setBiz({ ...biz, address: v })} />
            <div className="grid grid-cols-2 gap-3">
              <Inp label="Kota" value={biz.city} onChange={(v) => setBiz({ ...biz, city: v })} />
              <Inp label="Telepon" value={biz.phone} onChange={(v) => setBiz({ ...biz, phone: v })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Inp label="WhatsApp (62xxx)" value={biz.whatsapp} onChange={(v) => setBiz({ ...biz, whatsapp: v })} />
              <Inp label="Email" value={biz.email} onChange={(v) => setBiz({ ...biz, email: v })} />
            </div>
            <Inp label="Instagram URL" value={biz.instagram} onChange={(v) => setBiz({ ...biz, instagram: v })} />
            <Inp label="Google Maps Embed URL" value={biz.maps_embed} onChange={(v) => setBiz({ ...biz, maps_embed: v })} hint="Dari Google Maps: Share → Embed a map → salin URL pada src" />
            <div className="grid grid-cols-2 gap-3">
              <Inp label="Latitude" value={biz.lat} type="number" onChange={(v) => setBiz({ ...biz, lat: v })} />
              <Inp label="Longitude" value={biz.lng} type="number" onChange={(v) => setBiz({ ...biz, lng: v })} />
            </div>
            <Inp label="Info Parkir" value={biz.parking} onChange={(v) => setBiz({ ...biz, parking: v })} />
            <Inp label="Landmark" value={biz.landmark} onChange={(v) => setBiz({ ...biz, landmark: v })} />
            <Btn variant="admin" className="w-full !text-[13px]" disabled={saving === 'business'} onClick={() => save('business', biz)}>
              <Save size={15} /> {saving === 'business' ? 'Menyimpan...' : 'Simpan Profil'}
            </Btn>
          </div>
        </ACard>

        {/* ===== Pembayaran ===== */}
        <ACard>
          <h3 className="font-bold text-slate-700 flex items-center gap-2 mb-4"><CreditCard size={17} className="text-admin-primary" /> Pembayaran</h3>
          <div className="space-y-3">
            {[
              ['qris', 'QRIS', 'Tampilkan QR statis + upload bukti'],
              ['transfer', 'Transfer Bank', 'Tampilkan rekening + upload bukti'],
              ['whatsapp', 'Konfirmasi WhatsApp', 'Kirim detail booking ke WA admin'],
              ['cash', 'Bayar di Tempat', 'Pelanggan bayar saat datang'],
            ].map(([k, l, d]) => (
              <Toggle key={k} label={l} desc={d} value={pay.methods?.[k] !== false}
                onChange={(v) => setPay({ ...pay, methods: { ...pay.methods, [k]: v } })} />
            ))}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <Inp label="Bank" value={pay.bank_name} onChange={(v) => setPay({ ...pay, bank_name: v })} />
              <Inp label="No. Rekening" value={pay.bank_account} onChange={(v) => setPay({ ...pay, bank_account: v })} />
            </div>
            <Inp label="Atas Nama" value={pay.bank_holder} onChange={(v) => setPay({ ...pay, bank_holder: v })} />
            <div className="grid grid-cols-2 gap-3">
              <Inp label="DP (%)" type="number" value={pay.dp_percent} onChange={(v) => setPay({ ...pay, dp_percent: v })} />
              <Inp label="Pajak/Service (%)" type="number" value={pay.tax_percent} onChange={(v) => setPay({ ...pay, tax_percent: v })} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-600 mb-2">Gambar QRIS Statis</p>
              <div className="flex items-center gap-3">
                <img src={pay.qris_image} alt="QRIS" className="w-20 h-24 object-cover rounded-xl border border-slate-200" />
                <label className="text-xs font-bold text-admin-primary bg-admin-primary/10 rounded-xl px-3.5 py-2.5 cursor-pointer hover:bg-admin-primary/20">
                  Ganti QRIS
                  <input type="file" accept="image/*" className="hidden" onChange={uploadQris} />
                </label>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 bg-slate-50 rounded-xl px-3 py-2.5">{pay.gateway_note}</p>
            <Btn variant="admin" className="w-full !text-[13px]" disabled={saving === 'payment'} onClick={() => save('payment', pay)}>
              <Save size={15} /> Simpan Pembayaran
            </Btn>
          </div>
        </ACard>

        {/* ===== Booking ===== */}
        <ACard>
          <h3 className="font-bold text-slate-700 flex items-center gap-2 mb-4"><CalendarClock size={17} className="text-admin-primary" /> Aturan Booking & Jadwal</h3>
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <Inp label="Jam Buka" type="time" value={bkg.open_time} onChange={(v) => setBkg({ ...bkg, open_time: v })} />
              <Inp label="Jam Tutup" type="time" value={bkg.close_time} onChange={(v) => setBkg({ ...bkg, close_time: v })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Inp label="Interval slot (menit)" type="number" value={bkg.slot_interval} onChange={(v) => setBkg({ ...bkg, slot_interval: v })} />
              <Inp label="Buffer antar treatment (menit)" type="number" value={bkg.buffer_min} onChange={(v) => setBkg({ ...bkg, buffer_min: v })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Inp label="Min. booking (jam sblm)" type="number" value={bkg.lead_hours} onChange={(v) => setBkg({ ...bkg, lead_hours: v })} />
              <Inp label="Maks. booking (hari)" type="number" value={bkg.max_days} onChange={(v) => setBkg({ ...bkg, max_days: v })} />
            </div>
            <Btn variant="admin" className="w-full !text-[13px]" disabled={saving === 'booking'} onClick={() => save('booking', bkg)}>
              <Save size={15} /> Simpan Aturan Booking
            </Btn>

            <div className="pt-3 border-t border-slate-100">
              <p className="text-sm font-semibold text-slate-600 mb-2">Hari Libur Khusus</p>
              <div className="flex gap-2">
                <input type="date" className={adminInputCls} value={hol.date} onChange={(e) => setHol({ ...hol, date: e.target.value })} />
                <input className={adminInputCls} placeholder="Nama libur" value={hol.name} onChange={(e) => setHol({ ...hol, name: e.target.value })} />
                <button onClick={addHoliday} className="w-10 h-10 rounded-xl bg-admin-primary text-white flex items-center justify-center shrink-0 cursor-pointer"><Plus size={16} /></button>
              </div>
              <div className="space-y-1.5 mt-3">
                {holidays.map((h) => (
                  <div key={h.id} className="flex items-center justify-between bg-slate-50 rounded-xl px-3.5 py-2 text-xs">
                    <span className="font-semibold text-slate-600">{h.date} — {h.name}</span>
                    <button onClick={() => delHoliday(h.id)} className="text-rose-400 hover:text-rose-600 cursor-pointer"><Trash2 size={13} /></button>
                  </div>
                ))}
                {holidays.length === 0 && <p className="text-[11px] text-slate-400">Tidak ada hari libur terjadwal.</p>}
              </div>
            </div>
          </div>
        </ACard>

        {/* ===== Add-ons ===== */}
        <ACard>
          <h3 className="font-bold text-slate-700 flex items-center gap-2 mb-4"><Gift size={17} className="text-admin-primary" /> Add-on Treatment</h3>
          <div className="space-y-2.5">
            {addons.map((a, i) => (
              <div key={i} className="flex gap-2">
                <input className={adminInputCls} value={a.name} placeholder="Nama add-on"
                  onChange={(e) => setAddons(addons.map((x, xi) => xi === i ? { ...x, name: e.target.value } : x))} />
                <input type="number" className={cn(adminInputCls, '!w-32')} value={a.price} placeholder="Harga"
                  onChange={(e) => setAddons(addons.map((x, xi) => xi === i ? { ...x, price: Number(e.target.value) } : x))} />
                <button onClick={() => setAddons(addons.filter((_, xi) => xi !== i))}
                  className="w-10 h-10 rounded-xl bg-rose-50 text-rose-400 flex items-center justify-center shrink-0 hover:bg-rose-100 cursor-pointer">
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
            <button onClick={() => setAddons([...addons, { name: '', price: 0 }])}
              className="w-full rounded-xl border-2 border-dashed border-slate-200 py-2.5 text-xs font-bold text-slate-400 hover:border-admin-primary/40 hover:text-admin-primary transition-colors cursor-pointer">
              + Tambah Add-on
            </button>
            <Btn variant="admin" className="w-full !text-[13px]" disabled={saving === 'addons'} onClick={() => save('addons', addons)}>
              <Save size={15} /> Simpan Add-on
            </Btn>
          </div>
        </ACard>

        {/* ===== Pengumuman & Tema ===== */}
        <ACard>
          <h3 className="font-bold text-slate-700 flex items-center gap-2 mb-4"><Megaphone size={17} className="text-admin-primary" /> Pengumuman, Tema & Template</h3>
          <div className="space-y-3.5">
            <Toggle label="Tampilkan banner pengumuman" value={ann.active} onChange={(v) => setAnn({ ...ann, active: v })} />
            <Field label="Teks pengumuman">
              <input className={adminInputCls} value={ann.text} onChange={(e) => setAnn({ ...ann, text: e.target.value })} />
            </Field>
            <Btn variant="admin" className="w-full !text-[13px]" disabled={saving === 'announcement'} onClick={() => save('announcement', ann)}>
              <Save size={15} /> Simpan Pengumuman
            </Btn>

            <div className="pt-3 border-t border-slate-100">
              <p className="text-sm font-semibold text-slate-600 mb-2 flex items-center gap-2"><Palette size={14} /> Template Pesan WhatsApp</p>
              <textarea className={adminInputCls} rows={5} value={tpl.wa_booking} onChange={(e) => setTpl({ ...tpl, wa_booking: e.target.value })} />
              <p className="text-[10px] text-slate-400 mt-1">Variabel: {'{spa_name} {name} {code} {services} {date} {time} {total}'}</p>
              <Btn variant="admin" className="w-full !text-[13px] mt-3" disabled={saving === 'templates'} onClick={() => save('templates', tpl)}>
                <Save size={15} /> Simpan Template
              </Btn>
            </div>
          </div>
        </ACard>

        {/* ===== SEO ===== */}
        <ACard>
          <h3 className="font-bold text-slate-700 flex items-center gap-2 mb-4"><Search size={17} className="text-admin-primary" /> SEO Global</h3>
          <div className="space-y-3.5">
            <Inp label="Meta Title" value={seo.title} onChange={(v) => setSeo({ ...seo, title: v })} />
            <Field label="Meta Description">
              <textarea className={adminInputCls} rows={3} value={seo.description} onChange={(e) => setSeo({ ...seo, description: e.target.value })} />
            </Field>
            <Inp label="Keywords (pisahkan koma)" value={seo.keywords} onChange={(v) => setSeo({ ...seo, keywords: v })} />
            <Btn variant="admin" className="w-full !text-[13px]" disabled={saving === 'seo'} onClick={() => save('seo', seo)}>
              <Save size={15} /> Simpan SEO
            </Btn>
          </div>
        </ACard>
      </div>
    </div>
  );
}
