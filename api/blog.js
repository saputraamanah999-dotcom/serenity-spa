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
        const { data, error } = await supabase.from('blog_posts').select('*').eq('slug', slug).maybeSingle();
        if (error) throw error;
        return res.status(200).json(data);
      }
      let q = supabase.from('blog_posts').select('*').order('created_at', { ascending: false });
      if (all !== '1') q = q.eq('published', true);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body;
      const { data, error } = await supabase.from('blog_posts').insert({
        title: b.title, slug: b.slug, excerpt: b.excerpt, content: b.content,
        category: b.category || 'Tips', image_url: b.image_url,
        author: b.author || 'Tim Serenity Spa', published: !!b.published,
      }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const b = req.body;
      if (!b.id) return res.status(400).json({ error: 'id wajib diisi' });
      const { id, created_at, ...rest } = b;
      const { data, error } = await supabase.from('blog_posts').update(rest).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('blog_posts').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API blog error:', err);
    res.status(500).json({ error: err.message });
  }
}
