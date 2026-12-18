import supabase from './db-client.js';

// Voucher: GET ?code=X&subtotal=N untuk validasi publik; CRUD admin.
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { code, subtotal, all } = req.query;
      if (code) {
        const { data: v, error } = await supabase.from('vouchers').select('*').ilike('code', String(code).trim()).eq('active', true).maybeSingle();
        if (error) throw error;
        if (!v) return res.status(404).json({ error: 'Kode voucher tidak ditemukan atau tidak aktif' });
        const today = new Date().toISOString().slice(0, 10);
        if (v.valid_until && v.valid_until < today) return res.status(400).json({ error: 'Voucher sudah kedaluwarsa' });
        if (v.quota != null && (v.used_count || 0) >= v.quota) return res.status(400).json({ error: 'Kuota voucher habis' });
        const sub = Number(subtotal) || 0;
        if (sub < (v.min_spend || 0)) {
          return res.status(400).json({ error: `Minimal transaksi Rp${(v.min_spend || 0).toLocaleString('id-ID')} untuk voucher ini` });
        }
        const discount = v.discount_type === 'percent'
          ? Math.round((sub * Number(v.discount_value)) / 100)
          : Math.min(Number(v.discount_value), sub || Number(v.discount_value));
        return res.status(200).json({ valid: true, voucher: v, discount });
      }
      let q = supabase.from('vouchers').select('*').order('id', { ascending: false });
      if (all !== '1') q = q.eq('active', true);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body;
      const { data, error } = await supabase.from('vouchers').insert({
        code: String(b.code || '').toUpperCase().trim(),
        description: b.description, discount_type: b.discount_type || 'percent',
        discount_value: b.discount_value, min_spend: b.min_spend ?? 0,
        quota: b.quota, used_count: 0, valid_until: b.valid_until || null, active: b.active !== false,
      }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const b = req.body;
      if (!b.id) return res.status(400).json({ error: 'id wajib diisi' });
      const { id, created_at, ...rest } = b;
      if (rest.code) rest.code = String(rest.code).toUpperCase().trim();
      const { data, error } = await supabase.from('vouchers').update(rest).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('vouchers').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API vouchers error:', err);
    res.status(500).json({ error: err.message });
  }
}
