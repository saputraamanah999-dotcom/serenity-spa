import supabase from './db-client.js';

// Pesan masuk dari form kontak + subscriber newsletter ada di newsletter.js
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('contact_messages').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body;
      if (!b.name || !b.message) return res.status(400).json({ error: 'Nama dan pesan wajib diisi' });
      const { data, error } = await supabase.from('contact_messages').insert({
        name: b.name.trim(), email: (b.email || '').trim(), phone: (b.phone || '').trim(),
        message: b.message.trim(), read: false,
      }).select().single();
      if (error) throw error;
      await supabase.from('notifications').insert({
        type: 'pesan_baru', title: 'Pesan kontak baru',
        message: `${data.name}: ${data.message.slice(0, 90)}`, link: '/admin/pesan',
      });
      return res.status(201).json({ ok: true, message: 'Pesan terkirim. Kami akan segera menghubungi Bunda.' });
    }
    if (req.method === 'PUT') {
      const b = req.body;
      if (!b.id) return res.status(400).json({ error: 'id wajib diisi' });
      const { data, error } = await supabase.from('contact_messages').update({ read: !!b.read }).eq('id', b.id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('contact_messages').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API contact error:', err);
    res.status(500).json({ error: err.message });
  }
}
