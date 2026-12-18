// Deteksi negara dari header edge (Vercel/Cloudflare) untuk bahasa otomatis.
// Tidak menyimpan data pribadi; hanya kode negara 2 huruf.
export default function handler(req, res) {
  const country =
    req.headers['x-vercel-ip-country'] ||
    req.headers['cf-ipcountry'] ||
    null;

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ country: country || null });
}
