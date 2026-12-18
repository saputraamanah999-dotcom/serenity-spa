import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('newsletter_subscribers').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const { email } = req.body;
      if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        return res.status(400).json({ error: 'Alamat email tidak valid' });
      }
      const { data: existing } = await supabase.from('newsletter_subscribers').select('id').ilike('email', email.trim()).maybeSingle();
      if (existing) return res.status(200).json({ ok: true, message: 'Email sudah terdaftar. Terima kasih!' });
      const { error } = await supabase.from('newsletter_subscribers').insert({ email: email.trim().toLowerCase() });
      if (error) throw error;
      return res.status(201).json({ ok: true, message: 'Berhasil berlangganan! Info promo akan dikirim ke email Bunda.' });
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('newsletter_subscribers').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API newsletter error:', err);
    res.status(500).json({ error: err.message });
  }
}
