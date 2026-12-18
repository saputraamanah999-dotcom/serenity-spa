import supabase from './db-client.js';

// Terapis + jadwal kerja (therapist_schedules)
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { all } = req.query;
      let q = supabase.from('therapists').select('*, therapist_schedules(*)').order('id', { ascending: true });
      if (all !== '1') q = q.eq('active', true);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body;
      const { data, error } = await supabase.from('therapists').insert({
        name: b.name, title: b.title, specializations: b.specializations, bio: b.bio,
        photo_url: b.photo_url, rating: b.rating ?? 4.9, active: b.active !== false,
      }).select().single();
      if (error) throw error;
      if (Array.isArray(b.schedules) && b.schedules.length) {
        const rows = b.schedules.filter((s) => s.active !== false).map((s) => ({
          therapist_id: data.id, day_of_week: s.day_of_week, start_time: s.start_time, end_time: s.end_time, active: true,
        }));
        if (rows.length) await supabase.from('therapist_schedules').insert(rows);
      }
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const b = req.body;
      if (!b.id) return res.status(400).json({ error: 'id wajib diisi' });
      const { id, created_at, therapist_schedules, schedules, ...rest } = b;
      const { data, error } = await supabase.from('therapists').update(rest).eq('id', id).select().single();
      if (error) throw error;
      if (Array.isArray(schedules)) {
        await supabase.from('therapist_schedules').delete().eq('therapist_id', id);
        const rows = schedules.filter((s) => s.active !== false).map((s) => ({
          therapist_id: id, day_of_week: s.day_of_week, start_time: s.start_time, end_time: s.end_time, active: true,
        }));
        if (rows.length) await supabase.from('therapist_schedules').insert(rows);
      }
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      await supabase.from('therapist_schedules').delete().eq('therapist_id', id);
      const { error } = await supabase.from('therapists').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API therapists error:', err);
    res.status(500).json({ error: err.message });
  }
}
