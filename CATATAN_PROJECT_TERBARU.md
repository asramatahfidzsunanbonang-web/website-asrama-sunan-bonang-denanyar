# Catatan Setup Project — SiTahfidz Asrama Tahfidz Sunan Bonang Denanyar

Ringkasan konfigurasi terbaru (diperbarui 18 Desember 2026) agar mudah dilanjutkan kapan saja jika berpindah PC:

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
- **Koleksi Firestore:**
  - `sitahfidz_data/*` — Data website publik & tahfidz (read publik, write hanya pengguna login Firebase Auth).
  - `sitahfidz_private/*` — Daftar metadata akun pengurus (`auth_config`, tanpa kata sandi) & data pendaftar PSB (`psb_data`), khusus pengurus login (diblokir untuk publik & akun PIN Asatidz).
  - `psb_submissions/*` — Pendaftaran PSB baru dari pengunjung (create publik; read/update/delete khusus pengurus login).
- **Aturan keamanan:** Tersimpan di file `firestore.rules`.
