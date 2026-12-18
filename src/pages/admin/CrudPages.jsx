import React from 'react';
import { CrudPage, Pill } from '../../components/admin';
import { formatRupiah, SERVICE_CATEGORIES } from '../../lib/api';
import { Stars } from '../../components/glass';

const slugify = (s) => String(s || '').toLowerCase().trim()
  .replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');

const TogglePill = ({ value, onLabel = 'Aktif', offLabel = 'Nonaktif' }) => (
  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${value ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>
    {value ? onLabel : offLabel}
  </span>
);

const ImgThumb = ({ src, alt }) => (
  src ? <img src={src} alt={alt || ''} className="w-12 h-12 rounded-xl object-cover" />
    : <div className="w-12 h-12 rounded-xl bg-slate-100" />
);

// ================= LAYANAN =================
export function ServicesAdmin() {
  return (
    <CrudPage
      title="Layanan" singular="Layanan" endpoint="/api/services"
      subtitle="Kelola katalog layanan, harga, durasi & kategori"
      searchKeys={['name', 'category']}
      columns={[
        { label: 'Layanan', render: (r) => <div className="flex items-center gap-3"><ImgThumb src={r.image_url} alt={r.name} /><div><p className="font-semibold text-slate-700">{r.name}</p><p className="text-[11px] text-slate-400">{r.category}</p></div></div> },
        { label: 'Harga', render: (r) => <b>{formatRupiah(r.price)}</b> },
        { label: 'Durasi', render: (r) => `${r.duration_min} mnt` },
        { label: 'Rating', render: (r) => <span className="flex items-center gap-1"><Stars value={Math.round(Number(r.rating) || 5)} size={11} /> {Number(r.rating).toFixed(1)}</span> },
        { label: 'Unggulan', render: (r) => <TogglePill value={r.featured} onLabel="Ya" offLabel="-" /> },
        { label: 'Status', render: (r) => <TogglePill value={r.active} /> },
      ]}
      defaultForm={{ name: '', slug: '', category: 'Massage', description: '', benefits: '', duration_min: 60, price: 100000, image_url: '', rating: 4.9, reviews_count: 0, featured: false, active: true, sort_order: 99 }}
      toPayload={(f) => ({ ...f, slug: f.slug || slugify(f.name) })}
      fields={[
        { name: 'name', label: 'Nama Layanan', required: true },
        { name: 'slug', label: 'Slug URL', hint: 'Kosongkan untuk otomatis dari nama' },
        { name: 'category', label: 'Kategori', type: 'select', options: SERVICE_CATEGORIES },
        { name: 'description', label: 'Deskripsi', type: 'textarea', rows: 3, required: true },
        { name: 'benefits', label: 'Manfaat', type: 'textarea', rows: 3, hint: 'Satu manfaat per baris' },
        { name: 'duration_min', label: 'Durasi (menit)', type: 'number', required: true },
        { name: 'price', label: 'Harga (Rp)', type: 'number', required: true },
        { name: 'image_url', label: 'Foto', type: 'image' },
        { name: 'rating', label: 'Rating awal', type: 'number' },
        { name: 'sort_order', label: 'Urutan tampil', type: 'number' },
        { name: 'featured', label: 'Tampilkan di Beranda (Unggulan)', type: 'toggle' },
        { name: 'active', label: 'Aktif', type: 'toggle' },
      ]}
    />
  );
}

// ================= PAKET =================
export function PackagesAdmin() {
  return (
    <CrudPage
      title="Paket Treatment" singular="Paket" endpoint="/api/packages"
      subtitle="Bundling beberapa layanan dengan harga hemat"
      searchKeys={['name', 'badge']}
      columns={[
        { label: 'Paket', render: (r) => <div className="flex items-center gap-3"><ImgThumb src={r.image_url} alt={r.name} /><div><p className="font-semibold text-slate-700">{r.name}</p><p className="text-[11px] text-slate-400">{(r.items || []).length} treatment • {r.duration_min} mnt</p></div></div> },
        { label: 'Harga', render: (r) => <div><b>{formatRupiah(r.price)}</b>{r.original_price > r.price && <span className="block text-[10px] text-slate-400 line-through">{formatRupiah(r.original_price)}</span>}</div> },
        { label: 'Badge', render: (r) => r.badge ? <span className="text-[10px] font-bold bg-amber-100 text-amber-700 px-2 py-1 rounded-full">{r.badge}</span> : '-' },
        { label: 'Status', render: (r) => <TogglePill value={r.active} /> },
      ]}
      defaultForm={{ name: '', slug: '', description: '', duration_min: 120, price: 250000, original_price: 300000, image_url: '', badge: '', items: [], active: true, sort_order: 99 }}
      toPayload={(f) => ({ ...f, slug: f.slug || slugify(f.name), badge: f.badge || null })}
      fields={[
        { name: 'name', label: 'Nama Paket', required: true },
        { name: 'slug', label: 'Slug URL', hint: 'Kosongkan untuk otomatis' },
        { name: 'description', label: 'Deskripsi', type: 'textarea', rows: 3, required: true },
        { name: 'items', label: 'Isi Paket', type: 'lines', hint: 'Satu treatment per baris' },
        { name: 'duration_min', label: 'Total durasi (menit)', type: 'number' },
        { name: 'price', label: 'Harga paket (Rp)', type: 'number', required: true },
        { name: 'original_price', label: 'Harga coret (Rp)', type: 'number' },
        { name: 'image_url', label: 'Foto', type: 'image' },
        { name: 'badge', label: 'Badge (mis: Best Seller)' },
        { name: 'active', label: 'Aktif', type: 'toggle' },
      ]}
    />
  );
}

// ================= TERAPIS =================
export function TherapistsAdmin() {
  return (
    <CrudPage
      title="Terapis" singular="Terapis" endpoint="/api/therapists"
      subtitle="Profil terapis & jadwal kerja mingguan (mempengaruhi slot booking)"
      searchKeys={['name', 'title', 'specializations']}
      columns={[
        { label: 'Terapis', render: (r) => <div className="flex items-center gap-3"><ImgThumb src={r.photo_url} alt={r.name} /><div><p className="font-semibold text-slate-700">{r.name}</p><p className="text-[11px] text-slate-400">{r.title}</p></div></div> },
        { label: 'Spesialisasi', render: (r) => <span className="text-xs">{r.specializations}</span> },
        { label: 'Jadwal', render: (r) => <span className="text-xs">{(r.therapist_schedules || []).length} hari/minggu</span> },
        { label: 'Rating', render: (r) => Number(r.rating).toFixed(1) },
        { label: 'Status', render: (r) => <TogglePill value={r.active} /> },
      ]}
      defaultForm={{ name: '', title: 'Terapis Spa', specializations: '', bio: '', photo_url: '', rating: 4.9, active: true, schedules: [] }}
      toForm={(r) => ({ ...r, schedules: r.therapist_schedules || [] })}
      fields={[
        { name: 'name', label: 'Nama', required: true },
        { name: 'title', label: 'Jabatan', placeholder: 'Mis: Senior Therapist' },
        { name: 'specializations', label: 'Spesialisasi', hint: 'Pisahkan dengan koma', placeholder: 'Prenatal, Pijat Bayi, Refleksi' },
        { name: 'bio', label: 'Bio singkat', type: 'textarea', rows: 2 },
        { name: 'photo_url', label: 'Foto', type: 'image' },
        { name: 'rating', label: 'Rating', type: 'number' },
        { name: 'schedules', label: 'Jadwal kerja mingguan', type: 'schedules' },
        { name: 'active', label: 'Aktif menerima booking', type: 'toggle' },
      ]}
    />
  );
}

// ================= VOUCHER =================
export function VouchersAdmin() {
  return (
    <CrudPage
      title="Voucher Diskon" singular="Voucher" endpoint="/api/vouchers"
      subtitle="Kode promo yang bisa dipakai pelanggan saat booking"
      searchKeys={['code', 'description']}
      columns={[
        { label: 'Kode', render: (r) => <span className="font-mono font-bold text-admin-primary">{r.code}</span> },
        { label: 'Diskon', render: (r) => <b>{r.discount_type === 'percent' ? `${r.discount_value}%` : formatRupiah(r.discount_value)}</b> },
        { label: 'Min. Transaksi', render: (r) => formatRupiah(r.min_spend || 0) },
        { label: 'Kuota', render: (r) => r.quota ? `${r.used_count || 0}/${r.quota}` : `${r.used_count || 0}/∞` },
        { label: 'Berlaku s.d.', render: (r) => r.valid_until || 'Tanpa batas' },
        { label: 'Status', render: (r) => <TogglePill value={r.active} /> },
      ]}
      defaultForm={{ code: '', description: '', discount_type: 'percent', discount_value: 10, min_spend: 0, quota: 100, valid_until: '', active: true }}
      fields={[
        { name: 'code', label: 'Kode Voucher', required: true, placeholder: 'HEMAT20' },
        { name: 'description', label: 'Deskripsi singkat' },
        { name: 'discount_type', label: 'Jenis diskon', type: 'select', options: [{ value: 'percent', label: 'Persen (%)' }, { value: 'fixed', label: 'Nominal (Rp)' }] },
        { name: 'discount_value', label: 'Nilai diskon', type: 'number', required: true },
        { name: 'min_spend', label: 'Minimal transaksi (Rp)', type: 'number' },
        { name: 'quota', label: 'Kuota pemakaian', type: 'number' },
        { name: 'valid_until', label: 'Berlaku sampai', type: 'date' },
        { name: 'active', label: 'Aktif', type: 'toggle' },
      ]}
    />
  );
}

// ================= PROMO =================
export function PromosAdmin() {
  return (
    <CrudPage
      title="Banner Promo" singular="Promo" endpoint="/api/promos"
      subtitle="Promo tampil di halaman promo & countdown beranda"
      searchKeys={['title', 'code']}
      columns={[
        { label: 'Promo', render: (r) => <div className="flex items-center gap-3"><ImgThumb src={r.image_url} alt={r.title} /><p className="font-semibold text-slate-700 max-w-[220px]">{r.title}</p></div> },
        { label: 'Kode', render: (r) => r.code ? <span className="font-mono font-bold text-admin-primary text-xs">{r.code}</span> : '-' },
        { label: 'Berlaku s.d.', render: (r) => r.valid_until || '-' },
        { label: 'Status', render: (r) => <TogglePill value={r.active} /> },
      ]}
      defaultForm={{ title: '', description: '', image_url: '', code: '', valid_until: '', active: true }}
      fields={[
        { name: 'title', label: 'Judul Promo', required: true },
        { name: 'description', label: 'Deskripsi', type: 'textarea', rows: 3 },
        { name: 'image_url', label: 'Banner', type: 'image' },
        { name: 'code', label: 'Kode promo (opsional)' },
        { name: 'valid_until', label: 'Berlaku sampai', type: 'date' },
        { name: 'active', label: 'Aktif', type: 'toggle' },
      ]}
    />
  );
}

// ================= GALERI =================
export function GalleryAdmin() {
  return (
    <CrudPage
      title="Galeri" singular="Foto" endpoint="/api/gallery"
      subtitle="Foto suasana & fasilitas spa (tampil masonry di halaman galeri)"
      searchKeys={['title', 'category']}
      columns={[
        { label: 'Foto', render: (r) => <ImgThumb src={r.image_url} alt={r.title} /> },
        { label: 'Judul', key: 'title' },
        { label: 'Kategori', key: 'category' },
        { label: 'Urutan', key: 'sort_order' },
      ]}
      defaultForm={{ title: '', image_url: '', category: 'Suasana', sort_order: 99 }}
      fields={[
        { name: 'title', label: 'Judul foto', required: true },
        { name: 'image_url', label: 'Foto', type: 'image' },
        { name: 'category', label: 'Kategori', type: 'select', options: ['Suasana', 'Ruang Treatment', 'Treatment', 'Fasilitas', 'Produk'] },
        { name: 'sort_order', label: 'Urutan', type: 'number' },
      ]}
    />
  );
}

// ================= BLOG =================
export function BlogAdmin() {
  return (
    <CrudPage
      title="Artikel Blog" singular="Artikel" endpoint="/api/blog"
      subtitle="Tulis tips kesehatan & kecantikan untuk SEO lokal"
      searchKeys={['title', 'category', 'author']}
      columns={[
        { label: 'Artikel', render: (r) => <div className="flex items-center gap-3"><ImgThumb src={r.image_url} alt={r.title} /><div><p className="font-semibold text-slate-700 max-w-[240px]">{r.title}</p><p className="text-[11px] text-slate-400">{r.category} • {r.author}</p></div></div> },
        { label: 'Status', render: (r) => <TogglePill value={r.published} onLabel="Terbit" offLabel="Draft" /> },
      ]}
      defaultForm={{ title: '', slug: '', excerpt: '', content: '', category: 'Tips', image_url: '', author: 'Tim Serenity Spa', published: false }}
      toPayload={(f) => ({ ...f, slug: f.slug || slugify(f.title) })}
      fields={[
        { name: 'title', label: 'Judul', required: true },
        { name: 'slug', label: 'Slug URL', hint: 'Kosongkan untuk otomatis' },
        { name: 'excerpt', label: 'Ringkasan', type: 'textarea', rows: 2 },
        { name: 'content', label: 'Isi artikel', type: 'textarea', rows: 10, hint: 'Baris diawali "## " menjadi heading, "- " menjadi list' },
        { name: 'category', label: 'Kategori', type: 'select', options: ['Tips', 'Kesehatan', 'Kecantikan', 'Ibu & Bayi', 'Kehamilan'] },
        { name: 'image_url', label: 'Thumbnail', type: 'image' },
        { name: 'author', label: 'Penulis' },
        { name: 'published', label: 'Terbitkan', type: 'toggle' },
      ]}
    />
  );
}

// ================= FAQ =================
export function FaqsAdmin() {
  return (
    <CrudPage
      title="FAQ" singular="FAQ" endpoint="/api/faqs"
      subtitle="Pertanyaan umum (format Q&A membantu SEO & AI search)"
      searchKeys={['question', 'answer']}
      columns={[
        { label: 'Pertanyaan', render: (r) => <p className="font-semibold text-slate-700 max-w-[340px]">{r.question}</p> },
        { label: 'Kategori', key: 'category' },
        { label: 'Urutan', key: 'sort_order' },
        { label: 'Status', render: (r) => <TogglePill value={r.active} /> },
      ]}
      defaultForm={{ question: '', answer: '', category: 'Umum', sort_order: 99, active: true }}
      fields={[
        { name: 'question', label: 'Pertanyaan', required: true },
        { name: 'answer', label: 'Jawaban', type: 'textarea', rows: 4, required: true },
        { name: 'category', label: 'Kategori', type: 'select', options: ['Umum', 'Booking', 'Pembayaran', 'Treatment', 'Kehamilan'] },
        { name: 'sort_order', label: 'Urutan', type: 'number' },
        { name: 'active', label: 'Aktif', type: 'toggle' },
      ]}
    />
  );
}
