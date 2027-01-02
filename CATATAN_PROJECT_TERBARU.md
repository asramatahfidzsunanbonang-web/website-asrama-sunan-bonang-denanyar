# Catatan Setup Project — Website & SiTahfidz Asrama Tahfidz Sunan Bonang Denanyar

Ringkasan konfigurasi produksi terbaru (diperbarui **2 Januari 2027** — **Domain Resmi Aktif + Keamanan Terkunci Penuh v3**) agar sangat mudah dilanjutkan kapan saja jika berpindah PC:

## 1. Domain Resmi & Hosting (Cloudflare Workers + Static Assets)
- **Domain Resmi (HTTPS SSL Aktif):**
  - Website Utama: `https://bonangdenanyar.id/`
  - Portal Wali Santri: `https://bonangdenanyar.id/portal-wali`
  - Aplikasi Panel Asatidz (PWA): `https://bonangdenanyar.id/panel-ustadz`
  - Dashboard Admin Pengurus: `https://bonangdenanyar.id/admin-tahfidz`
- **Cloudflare Worker Name:** `sunan-bonang-denanyar` (terhubung otomatis ke GitHub branch `main` via `wrangler.jsonc`).
- **Server-Side Proxy (`worker.js`):**
  - `GET /api/health` — Cek status proxy.
  - `GET /api/public-stats` — Mengirim statistik agregat beranda (`289+` Santri, `29+` Asatidz, cache 5 menit) tanpa membuka data pribadi santri ke publik.
  - `POST /api/wali-login` & `POST /api/wali-session` — Verifikasi No. WA + Password/NIS Wali Santri di sisi server, hanya mengembalikan data 1 santri milik wali tersebut + sesi HMAC-SHA256 12 jam.
  - **Secret di Cloudflare Workers → Settings → Runtime variables and secrets:** `FIREBASE_PROXY_PASSWORD` (terenkripsi Secret, berisi sandi akun read-only `portal-proxy@sunanbonang.pondok.id`).
- **Security Headers (`_headers`) & Proteksi Aset (`.assetsignore`):**
  - `Content-Security-Policy` (CSP), `HSTS`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`.
  - Memblokir akses publik (`404`) ke `worker.js`, `firestore.rules`, `*.gs`, `*.md`, `*.command`, `netlify.toml`, `.git`, `.ssh`.

## 2. Repository GitHub & Cara Lanjut di PC Baru
- **Repo:** `git@github.com:asramatahfidzsunanbonang-web/website-asrama-sunan-bonang-denanyar.git` (branch `main`)
- **Sinkronisasi Otomatis:** Setiap `git push origin main` otomatis deploy ke `https://bonangdenanyar.id` dalam ~35–40 detik.
- **Backup ZIP Lokal:** `sitahfidz-pondok baru.zip` (tanpa `.git`/`.ssh`).
- **Cara lanjut di PC baru:**
  1. Cukup `git clone` dari GitHub (atau ekstrak ZIP backup) lalu buka foldernya sebagai workspace di Antigravity.
  2. Seluruh data pondok, akun pengurus/ustadz, pengaturan PSB, dan secret proxy tersimpan aman di **Cloud (Firebase + Cloudflare + Google Drive)** — tidak hilang saat ganti PC.

## 3. Database & Keamanan (Firebase Spark Gratis — Rules v3 Terkunci Penuh)
- **Proyek Firebase:** `website-utama-asrama`
- **Firestore Security Rules v3 (`firestore.rules`):**
  - **14/14 koleksi sensitif terkunci `403 Forbidden` dari publik:** `sitahfidz_v2_santri`, `setoran`, `absensi`, `absensi_ustadz`, `ujian`, `pelanggaran`, `perizinan`, `ubudiyah_jamaah`, `ubudiyah_ekskul`, `config/ustadz`, `sitahfidz_private/*`, `psb_submissions` (publik hanya boleh `create` dengan validasi panjang & jumlah field), dan arsip v1 `sitahfidz_data`.
  - **Akun Read-Only Proxy (`portal-proxy@sunanbonang.pondok.id`):** Hanya boleh baca untuk melayani Cloudflare Worker Proxy Portal Wali, **dilarang keras menulis/menghapus** koleksi apa pun.
  - **Password Khusus Portal Wali:** Hanya dapat diatur/di-reset oleh **Admin Utama**, dan disimpan terenkripsi **SHA-256 + salt per santri** (`passwordWaliHash`).
- **Data Aktif Saat Ini:** `289 Santri` (`200 Putra` + `89 Putri`) & `29 Asatidz/Asatidzah` unik (31 halaqah; Ust. Fatih Bagus & Ust. Misbahul Mujtahidin mendukung **1 akun pribadi untuk Putra & Putri sekaligus** dengan tombol pindah cepat di Panel Ustadz).

## 4. Integrasi PSB 2 Arah (Google Form & Spreadsheet Putra / Putri Terpisah)
- **PSB Putra:** Script `Kode-Google-Spreadsheet-Drive.gs` (36 kolom, tab `Form Responses 1`, prefix `GF-...`).
- **PSB Putri:** Script `Kode-Google-Spreadsheet-Drive-Putri.gs` (37 kolom, tab `Jawaban Formulir 1`, prefix `GF-PI-...`, pemicu `onFormSubmitPsbPutri` aktif).
- Kedua URL `/exec` sudah tersimpan di **Dashboard Admin → Pendaftaran Santri (PSB) → Integrasi Google Spreadsheet & Drive (Putra & Putri)** — form website otomatis mengirim pendaftar Putra ke Spreadsheet Putra dan pendaftar Putri ke Spreadsheet Putri.
