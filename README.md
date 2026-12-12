# NEXUS AI Terminal v1.0

Web chat UI bergaya dark terminal untuk DeepFlash API.

## Deploy ke Vercel (penting: struktur root)

1. Ekstrak ZIP ini.
2. Upload **isi folder** ke root repository GitHub. Pastikan `index.html`, `api/`, `vercel.json`, dan `package.json` terlihat langsung di halaman utama repository. Jangan upload folder pembungkus tambahan.
3. Di Vercel, import repository tersebut.
4. Pada Project Settings → General, pastikan Root Directory adalah `./` (folder utama repository).
5. Pada Framework Preset pilih `Other`. Build Command dan Output Directory biarkan kosong/default.
6. Pada Settings → Environment Variables, tambahkan `DEEPFLASH_API_KEY` dengan API Key DeepFlash yang valid untuk Production (dan Preview bila diperlukan).
7. Deploy atau Redeploy.

## Tes

Buka `https://DOMAIN-VERCEL-KAMU/`. Untuk cek backend, buka `https://DOMAIN-VERCEL-KAMU/api/health`.

- Jika halaman utama masih 404, periksa bahwa `index.html` terlihat di root repository dan Root Directory Vercel menunjuk ke folder yang memuatnya.
- Jika `/` tampil tetapi `/api/health` gagal, periksa konfigurasi Functions/deployment dan log Vercel.
- `api_key_configured: true` hanya menandakan variable terpasang; belum membuktikan API key valid terhadap provider.

## Environment variable

`DEEPFLASH_API_KEY` — simpan di Vercel Environment Variables, jangan ditaruh di frontend atau repository publik.

## File utama

- `index.html` — UI dan client-side chat.
- `api/chat.js` — backend proxy dan streaming.
- `api/health.js` — pemeriksaan konfigurasi key.
- `vercel.json` — konfigurasi Vercel.
- `package.json` — metadata project.

Riwayat chat disimpan di `localStorage` browser pada perangkat yang digunakan.
