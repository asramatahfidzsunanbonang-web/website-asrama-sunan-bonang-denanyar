# 📋 Panduan Integrasi 2 Arah PSB (Google Form ↔ Website ↔ Spreadsheet & Drive)

Dengan skrip baru di [`Kode-Google-Spreadsheet-Drive.gs`](Kode-Google-Spreadsheet-Drive.gs), Anda cukup memasang **1 skrip** di Google Spreadsheet hasil Google Form (`Form Responses 1`) agar:
1. **Google Form lama → Website Admin (Otomatis):** Setiap pendaftar baru yang mengisi link Google Form yang sudah tersebar langsung masuk ke Dashboard Admin Website (Firebase) lengkap dengan tautan 5 berkas Google Drive.
2. **Website → Spreadsheet `Form Responses 1` & Google Drive (Otomatis):** Setiap pendaftar baru dari Formulir Website langsung menambah baris sesuai urutan **36 kolom** `Form Responses 1` + menyimpan 5 foto berkas ke Google Drive.
3. **2 pendaftar lama yang sudah masuk:** Bisa langsung disinkronkan sekali klik tanpa duplikat!

---

### Langkah 1 — Tempel Skrip di Spreadsheet Google Form Anda
1. Buka Google Spreadsheet Anda (`Form Responses 1`).
2. Klik menu atas **Ekstensi (Extensions)** ➔ **Apps Script**.
3. Hapus seluruh isi editor bawaan, lalu **salin & tempel semua isi** file [`Kode-Google-Spreadsheet-Drive.gs`](Kode-Google-Spreadsheet-Drive.gs).
4. Klik ikon **Simpan (💾)**.

### Langkah 2 — Aktifkan Sinkronisasi Google Form → Website & Tarik Data Lama
1. Tutup atau refresh halaman Google Spreadsheet Anda (`F5`) — di menu atas akan muncul menu baru **`🕌 PSB Sunan Bonang`**.
2. Klik **`🕌 PSB Sunan Bonang` ➔ `⚙️ Pasang Pemicu Otomatis Google Form → Website`**.
   - Jika Google meminta izin akses (*Authorization Required*), klik **Lanjutkan → Pilih akun Gmail Anda → Lanjutan (Advanced) → Buka proyek (unsafe) → Izinkan (Allow)**.
3. Klik **`🕌 PSB Sunan Bonang` ➔ `🔄 Sinkronkan Semua Baris Lama ke Website Admin`**.
   - 2 pendaftar lama Anda langsung masuk ke tab **PSB** di Dashboard Admin Website!

### Langkah 3 — Aktifkan Sinkronisasi Website → Spreadsheet & Drive (Deploy Web App)
1. Kembali ke tab **Apps Script**, klik tombol biru **Terapkan (Deploy)** ➔ **Penerapan Baru (New Deployment)**.
2. Klik ikon gerigi (⚙️) di samping *Pilih jenis* ➔ pilih **Aplikasi Web (Web App)**.
3. Atur:
   - **Deskripsi:** `Integrasi PSB 2 Arah`
   - **Jalankan sebagai:** `Saya (asramatahfidzsunanbonang@gmail.com)`
   - **Yang memiliki akses:** **`Siapa saja (Anyone)`** *(wajib agar formulir website bisa mengirim data)*.
4. Klik **Terapkan (Deploy)** ➔ **Salin (Copy) URL Web App** yang berakhiran `/exec`.
5. Buka **Dashboard Admin** (`/admin-tahfidz.html`) ➔ klik tab **Database → Pendaftaran Santri (PSB)** ➔ tempelkan URL tersebut di kotak **Sinkronisasi Otomatis ke Google Spreadsheet & Drive** ➔ klik **💾 Simpan Link Spreadsheet**.

---

### 🎉 Selesai!
- Pendaftar dari **Google Form lama** maupun **Formulir Website** kini bermuara di **1 Spreadsheet (`Form Responses 1`)** dan **1 Dashboard Admin Website**.
- Di Tahun Ajaran baru nanti, cukup matikan Google Form lama dan gunakan formulir website saja (atau ganti 1 link Spreadsheet baru di pengaturan website).
