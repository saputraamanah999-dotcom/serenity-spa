import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { all, slug } = req.query;
      if (slug) {
        const { data, error } = await supabase.from('packages').select('*').eq('slug', slug).maybeSingle();
        if (error) throw error;
        return res.status(200).json(data);
      }
      let q = supabase.from('packages').select('*').order('sort_order', { ascending: true });
      if (all !== '1') q = q.eq('active', true);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body;
      const { data, error } = await supabase.from('packages').insert({
        name: b.name, slug: b.slug, description: b.description, duration_min: b.duration_min,
        price: b.price, original_price: b.original_price, image_url: b.image_url,
        badge: b.badge || null, items: b.items || [], active: b.active !== false, sort_order: b.sort_order ?? 99,
      }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const b = req.body;
      if (!b.id) return res.status(400).json({ error: 'id wajib diisi' });
      const { id, created_at, ...rest } = b;
      const { data, error } = await supabase.from('packages').update(rest).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('packages').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API packages error:', err);
    res.status(500).json({ error: err.message });
  }
}
