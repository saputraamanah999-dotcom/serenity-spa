import supabase from './db-client.js';

// Upload gambar (base64) ke Supabase Storage -> kembalikan public URL.
// Bucket default: media (publik). Bukti bayar: folder proofs/ (tetap dicatat di booking).
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const { fileName, fileBase64, contentType, bucket, folder } = req.body;
    if (!fileName || !fileBase64) return res.status(400).json({ error: 'fileName & fileBase64 wajib diisi' });

    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
    if (!allowed.includes(contentType)) return res.status(400).json({ error: 'Tipe file harus berupa gambar (JPG/PNG/WebP)' });

    const buffer = Buffer.from(fileBase64, 'base64');
    if (buffer.length > 5 * 1024 * 1024) return res.status(400).json({ error: 'Ukuran file maksimal 5MB' });

    const bucketName = bucket === 'proofs' ? 'media' : (bucket || 'media');
    const path = `${folder || (bucket === 'proofs' ? 'proofs' : 'uploads')}/${fileName}`;

    const { error } = await supabase.storage
      .from(bucketName)
      .upload(path, buffer, { contentType, upsert: true });
    if (error) throw error;

    const { data: urlData } = supabase.storage.from(bucketName).getPublicUrl(path);
    return res.status(200).json({ url: urlData.publicUrl });
  } catch (err) {
    console.error('API upload error:', err);
    res.status(500).json({ error: err.message });
  }
}
