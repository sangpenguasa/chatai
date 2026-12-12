# NEXUS AI Terminal v1.0

Web chat UI bergaya dark terminal untuk DeepFlash API. Dibuat tanpa dependency frontend eksternal.

## Fitur

- Chat AI dengan streaming Server-Sent Events (SSE).
- Riwayat beberapa percakapan disimpan lokal di browser.
- System instructions / custom persona.
- Copy jawaban dan copy code block.
- Stop generation dan regenerate jawaban terakhir.
- Responsive untuk desktop dan mobile.
- Backend proxy Vercel agar API Key tidak dikirim ke browser.
- Health endpoint untuk memeriksa konfigurasi backend.

## Persyaratan

- Akun Vercel.
- API Key DeepFlash yang valid.
- Browser modern.

## Deploy ke Vercel

1. Ekstrak ZIP project ini.
2. Buat repository baru di GitHub, lalu upload semua isi folder project (`index.html`, `api/`, `vercel.json`, dan file lainnya).
3. Login ke Vercel, pilih **Add New → Project**, lalu import repository tadi.
4. Pada **Project Settings → Environment Variables**, tambahkan:
   - Name: `DEEPFLASH_API_KEY`
   - Value: API Key DeepFlash valid milikmu.
   - Environment: Production, Preview, Development (sesuaikan kebutuhan).
5. Klik **Deploy**. Setelah deploy selesai, buka domain Vercel project.
6. Status di kanan atas akan berubah menjadi **Backend ready** jika environment variable terbaca.

Setelah mengubah Environment Variables, lakukan redeploy agar perubahan aktif.

## Tes konfigurasi

Buka `https://DOMAIN-VERCEL-KAMU/api/health`.

Respons sukses yang diharapkan:

```json
{
  "success": true,
  "app": "NEXUS AI Terminal",
  "provider": "DeepFlash API",
  "model": "deepseek-flash2-v4",
  "api_key_configured": true
}
```

Endpoint health hanya mengecek apakah variable tersedia; tidak melakukan request berbayar ke upstream.

## Catatan API

Backend memanggil:

`https://deepseek-flash4-v2.kz.ci/api/deepflash4v2`

Dengan `POST`, header `Authorization: Bearer <key>`, dan body `{ "query": "...", "stream": true }`.

Sesuai dokumentasi provider, parameter `query` memiliki batas 4.000 karakter. Backend merangkum riwayat percakapan menjadi satu prompt dengan batas tersebut. Streaming diteruskan sebagai SSE.

## Keamanan dan privasi

- Jangan masukkan API Key ke `index.html`, JavaScript frontend, atau repository publik.
- Simpan key hanya di Environment Variables Vercel sebagai `DEEPFLASH_API_KEY`.
- Riwayat chat disimpan di `localStorage` browser pada perangkat yang digunakan. Riwayat tidak otomatis tersinkron ke perangkat lain.
- Jika menggunakan komputer bersama, hapus riwayat melalui **System instructions → Clear all history** dan jangan simpan sesi sensitif.
- API Key DeepFlash dikelola oleh penyedia API. NEXUS tidak membuat atau menerbitkan key tersebut.

## Jalankan lokal (opsional)

Project ini menggunakan Vercel Functions (`/api/*`). Untuk menjalankan lokal, pasang Vercel CLI dan jalankan:

```bash
npm i -g vercel
vercel dev
```

Atur `DEEPFLASH_API_KEY` di environment terminal atau file `.env` lokal (jangan commit file `.env`).

## File utama

- `index.html` — UI dan client-side chat.
- `api/chat.js` — backend proxy dan SSE streaming.
- `api/health.js` — pemeriksaan konfigurasi key.
- `vercel.json` — konfigurasi deploy.
- `.env.example` — contoh nama environment variable.
