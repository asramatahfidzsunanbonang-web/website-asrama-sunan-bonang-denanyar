# Catatan Setup Project — SiTahfidz Asrama Tahfidz Sunan Bonang Denanyar

Ringkasan konfigurasi terbaru (diperbarui 21 Desember 2026 — **Storage v2 aktif**) agar mudah dilanjutkan kapan saja jika berpindah PC:

## 1. Repository GitHub (Sumber Kode Utama)
- **Repo:** `asramatahfidzsunanbonang-web/website-asrama-sunan-bonang-denanyar` (branch `main`)
- **Sinkronisasi:** Setiap `git push origin main` otomatis memperbarui website online di Cloudflare.
- **Cara lanjut di PC baru:** Cukup ekstrak arsip ini (atau `git clone` dari GitHub) lalu buka folder `sitahfidz-pondok` sebagai workspace di Antigravity.

## 2. Hosting Online (Cloudflare Workers Static Assets)
- **Website Utama:** https://sunan-bonang-denanyar.asramatahfidzsunanbonang.workers.dev
- **Panel Admin Pengurus:** https://sunan-bonang-denanyar.asramatahfidzsunanbonang.workers.dev/admin
- **Panel Asatidz:** https://sunan-bonang-denanyar.asramatahfidzsunanbonang.workers.dev/ustadz
- **Portal Wali Santri:** https://sunan-bonang-denanyar.asramatahfidzsunanbonang.workers.dev/wali
- *(Catatan: Hosting Netlify lama sudah tidak dipakai karena batas kredit paket gratis).*

## 3. Database & Keamanan (Firebase — Paket Spark Gratis)
- **Proyek Firebase:** `website-utama-asrama`
- **Authentication (Email/Password):** Aktif.
  - **Admin Utama:** `ghovar20@gmail.com` (dilindungi dari penghapusan/nonaktif).
  - **Pengurus Divisi & Penulis:** Dikelola langsung lewat menu *Pengaturan → Manajemen Akun Pengurus* di Panel Admin (otomatis terdaftar ke Firebase Authentication, sandi minimal 6 karakter, reset sandi via email).
  - **Panel Asatidz (PIN):** Ustadz cukup memasukkan PIN di `/ustadz`; di belakang layar diverifikasi ke akun `asatidz@sunanbonang.pondok.id` di Firebase Auth. Admin Utama dapat membuat/mengganti PIN langsung dari *Pengaturan → Ganti PIN Khusus Asatidz*.
- **Koleksi Firestore (Storage v2 — modular, bebas batas 1 MB, anti saling timpa):**
  - `sitahfidz_meta/schema` — penanda skema `{ version: 2 }`.
  - `sitahfidz_v2_config/{settings, website, ustadz}` — konfigurasi & konten website ringan.
  - `sitahfidz_v2_santri/{chunk_XXX}` — data santri dipecah per 80 santri/dokumen.
  - `sitahfidz_v2_setoran`, `sitahfidz_v2_absensi`, `sitahfidz_v2_absensi_ustadz`, `sitahfidz_v2_ujian`, `sitahfidz_v2_pelanggaran`, `sitahfidz_v2_perizinan`, `sitahfidz_v2_ubudiyah_jamaah`, `sitahfidz_v2_ubudiyah_ekskul` — masing-masing dipecah per bulan (`YYYY-MM`).
  - `sitahfidz_v2_articles/{docId}` & `sitahfidz_v2_gallery/{docId}` — 1 dokumen per artikel / foto galeri (kapasitas foto tak terbatas).
  - `sitahfidz_v2_media/{brand, profil, fac_*, brosur_*}` — media pondok, fasilitas, dan brosur sekolah masing-masing terpisah.
  - `sitahfidz_private/{auth_config, psb_data}` — metadata akun pengurus (tanpa sandi) & data PSB, khusus pengurus login.
  - `psb_submissions/{regNo}` — pendaftaran PSB baru dari pengunjung (create publik; read/update/delete khusus pengurus).
  - `sitahfidz_data/*` — arsip lama v1 (read-only cadangan migrasi).
- **Aturan keamanan:** Tersimpan di file `firestore.rules`.
