import supabase from './db-client.js';

// Review/testimoni: publik membaca yang approved, mengirim baru (moderasi admin).
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { all } = req.query;
      let q = supabase.from('reviews').select('*').order('created_at', { ascending: false });
      if (all !== '1') q = q.eq('approved', true);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body;
      if (!b.name || !b.comment || !b.rating) return res.status(400).json({ error: 'Nama, rating, dan ulasan wajib diisi' });
      const { data, error } = await supabase.from('reviews').insert({
        name: b.name.trim(), service_name: b.service_name || 'Perawatan Spa',
        rating: Math.min(Math.max(parseInt(b.rating, 10) || 5, 1), 5),
        comment: b.comment.trim(), approved: false,
      }).select().single();
      if (error) throw error;
      await supabase.from('notifications').insert({
        type: 'review_baru', title: 'Ulasan baru menunggu moderasi',
        message: `${data.name} memberi ${data.rating} bintang: \u201C${data.comment.slice(0, 80)}\u201D`,
        link: '/admin/testimoni',
      });
      return res.status(201).json({ ok: true, message: 'Terima kasih! Ulasan Bunda akan tampil setelah disetujui admin.' });
    }
    if (req.method === 'PUT') {
      const b = req.body;
      if (!b.id) return res.status(400).json({ error: 'id wajib diisi' });
      const { id, created_at, ...rest } = b;
      const { data, error } = await supabase.from('reviews').update(rest).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('reviews').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API reviews error:', err);
    res.status(500).json({ error: err.message });
  }
}
