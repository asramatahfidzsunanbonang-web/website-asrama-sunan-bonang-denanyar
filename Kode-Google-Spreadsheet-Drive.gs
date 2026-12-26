// =========================================================================
// KODE GOOGLE APPS SCRIPT: INTEGRASI 2 ARAH PSB (GOOGLE FORM <-> WEBSITE)
// Asrama Tahfidz Sunan Bonang Denanyar
// =========================================================================
// Fitur 2 Arah pada 1 Spreadsheet yang sama ("Form Responses 1", 36 kolom):
//   1. WEBSITE -> SPREADSHEET & DRIVE (fungsi doPost):
//      Setiap pendaftar baru dari Formulir Website otomatis menambah baris
//      pada 36 kolom "Form Responses 1" + menyimpan 5 berkas foto ke Google Drive.
//   2. GOOGLE FORM -> WEBSITE ADMIN / FIREBASE (fungsi onFormSubmitPsb):
//      Setiap pendaftar baru dari link Google Form lama yang sudah tersebar
//      otomatis dikirim ke Firebase (psb_submissions) -> langsung tampil di
//      Dashboard Admin Website lengkap dengan tautan berkas Google Drive!
//   3. TARIK DATA LAMA (menu "PSB Sunan Bonang -> Sinkronkan Semua Baris Lama"):
//      Sekali klik mengirim seluruh pendaftar Google Form yang sudah terlanjur
//      masuk ke Dashboard Admin Website tanpa duplikat.
// =========================================================================

const SHEET_NAME_PSB = "Form Responses 1";
const NAMA_FOLDER_DRIVE = "Berkas Pendaftaran PSB Pesantren";
const FIREBASE_PROJECT_ID = "website-utama-asrama";

// Menambahkan menu praktis langsung di Google Spreadsheet
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("🕌 PSB Sunan Bonang")
    .addItem("🔄 Sinkronkan Semua Baris Lama ke Website Admin", "syncSemuaBarisLamaKeWebsite")
    .addItem("⚙️ Pasang Pemicu Otomatis Google Form → Website", "pasangTriggerOtomatisForm")
    .addToUi();
}

// =========================================================================
// ARAH 1: WEBSITE -> GOOGLE SPREADSHEET ("Form Responses 1") & GOOGLE DRIVE
// =========================================================================
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME_PSB) || ss.getActiveSheet();

    const folder = getOrCreateFolder(NAMA_FOLDER_DRIVE);
    const cleanNama = String(data.nama || "Santri").replace(/[^a-zA-Z0-9]/g, "_");
    const regNo = data.noRegistrasi || ("PSB-" + Date.now());

    // Simpan 5 berkas unggahan website ke Google Drive
    let linkKtpAyah = "-";
    let linkKK = "-";
    let linkKtpIbu = "-";
    let linkAkta = "-";
    let linkFotoSantri = "-";

    if (data.fileFotoKTP && data.fileFotoKTP.indexOf("base64,") !== -1) {
      linkKtpAyah = saveBase64ToDrive(folder, data.fileFotoKTP, "KTP_AYAH_" + regNo + "_" + cleanNama);
    }
    if (data.fileFotoKK && data.fileFotoKK.indexOf("base64,") !== -1) {
      linkKK = saveBase64ToDrive(folder, data.fileFotoKK, "KK_" + regNo + "_" + cleanNama);
    }
    if (data.fileFotoKtpIbu && data.fileFotoKtpIbu.indexOf("base64,") !== -1) {
      linkKtpIbu = saveBase64ToDrive(folder, data.fileFotoKtpIbu, "KTP_IBU_" + regNo + "_" + cleanNama);
    }
    if (data.fileFotoAkta && data.fileFotoAkta.indexOf("base64,") !== -1) {
      linkAkta = saveBase64ToDrive(folder, data.fileFotoAkta, "AKTA_" + regNo + "_" + cleanNama);
    }
    if (data.fileFotoSantri && data.fileFotoSantri.indexOf("base64,") !== -1) {
      linkFotoSantri = saveBase64ToDrive(folder, data.fileFotoSantri, "PAS_FOTO_" + regNo + "_" + cleanNama);
    }

    const ttlGabung = [data.tempatLahir || "", data.tanggalLahir || ""].filter(Boolean).join(", ") || "-";
    const jkTeks = data.jenisKelamin === "P" ? "Perempuan" : "Laki-laki";

    // Urutan PERSIS 36 kolom (A s.d. AJ) di tab "Form Responses 1"
    sheet.appendRow([
      new Date(),                                        // 1  A: Timestamp
      data.nik ? "'" + data.nik : "-",                   // 2  B: NOMOR INDUK KELUARGA (NIK)
      data.noKk ? "'" + data.noKk : "-",                 // 3  C: NOMOR KARTU KELUARGA (KK)
      data.nama || "-",                                  // 4  D: NAMA LENGKAP
      data.noWaWali ? "'" + data.noWaWali : "-",         // 5  E: NO. HP (WA) ORANG TUA / WALI
      data.nisn ? "'" + data.nisn : "-",                 // 6  F: NOMOR INDUK SISWA NASIONAL (NISN)
      ttlGabung,                                         // 7  G: TEMPAT TANGGAL LAHIR
      jkTeks,                                            // 8  H: JENIS KELAMIN
      data.alamat || "-",                                // 9  I: ALAMAT LENGKAP SESUAI KTP / KK
      data.kodePos ? "'" + data.kodePos : "-",           // 10 J: KODE POS
      data.jumlahSaudara || "-",                         // 11 K: JUMLAH SAUDARA
      data.anakKe || "-",                                // 12 L: ANAK KE
      data.sekolahTujuan || data.programPilihan || "-",  // 13 M: PENDIDIKAN FORMAL YANG AKAN DIJALANI
      data.kelasTujuan || "-",                           // 14 N: KELAS YANG AKAN DIJALANI
      data.asalSekolah || "-",                           // 15 O: NAMA SEKOLAH ASAL
      data.alamatSekolahAsal || "-",                     // 16 P: ALAMAT SEKOLAH ASAL
      data.namaAyah || "-",                              // 17 Q: NAMA LENGKAP AYAH
      data.noKtpAyah ? "'" + data.noKtpAyah : "-",       // 18 R: NO. KTP AYAH
      data.noHpAyah ? "'" + data.noHpAyah : "-",         // 19 S: NO. HP (WA) AYAH
      data.pendidikanAyah || "-",                        // 20 T: PENDIDIKAN AYAH
      data.pekerjaanAyah || "-",                         // 21 U: PEKERJAAN AYAH
      data.penghasilanAyah || data.penghasilan || "-",   // 22 V: PENGHASILAN AYAH TIAP BULAN
      data.namaIbu || "-",                               // 23 W: NAMA LENGKAP IBU
      data.noKtpIbu ? "'" + data.noKtpIbu : "-",         // 24 X: NO. KTP IBU
      data.noHpIbu ? "'" + data.noHpIbu : "-",           // 25 Y: NO. HP (WA) IBU
      data.pendidikanIbu || "-",                         // 26 Z: PENDIDIKAN IBU
      data.pekerjaanIbu || "-",                          // 27 AA: PEKERJAAN IBU
      data.penghasilanIbu || "-",                        // 28 AB: PENGHASILAN IBU TIAP BULAN
      data.namaWaliLain || "",                           // 29 AC: NAMA LENGKAP WALI
      data.pekerjaanWali || "",                          // 30 AD: PEKERJAAN WALI
      data.penghasilanWali || "",                        // 31 AE: PENGHASILAN WALI TIAP BULAN
      linkKtpAyah,                                       // 32 AF: FOTO KTP AYAH
      linkKK,                                            // 33 AG: FOTO KARTU KELUARGA (KK)
      linkKtpIbu,                                        // 34 AH: FOTO KTP IBU
      linkAkta,                                          // 35 AI: FOTO AKTE KELAHIRAN
      linkFotoSantri                                     // 36 AJ: FOTO 3X4 CALON SANTRI BARU BERWARNA 2 BUAH
    ]);

    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      message: "Data dan 5 berkas berhasil disimpan ke Form Responses 1 & Google Drive",
      noRegistrasi: regNo
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// =========================================================================
// ARAH 2: GOOGLE FORM -> FIREBASE (psb_submissions) -> DASHBOARD ADMIN WEB
// =========================================================================
function pasangTriggerOtomatisForm() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  // Hapus trigger lama dengan nama sama agar tidak ganda
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "onFormSubmitPsb") {
      ScriptApp.deleteTrigger(t);
    }
  });
  ScriptApp.newTrigger("onFormSubmitPsb")
    .forSpreadsheet(ss)
    .onFormSubmit()
    .create();
  SpreadsheetApp.getUi().alert("✅ Pemicu otomatis aktif! Mulai sekarang setiap pendaftar baru dari Google Form langsung muncul di Dashboard Admin Website.");
}

function onFormSubmitPsb(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = (e && e.range) ? e.range.getSheet() : (ss.getSheetByName(SHEET_NAME_PSB) || ss.getActiveSheet());
    const rowIdx = (e && e.range) ? e.range.getRow() : sheet.getLastRow();
    if (rowIdx < 2) return;
    const rowValues = sheet.getRange(rowIdx, 1, 1, 36).getValues()[0];
    kirimBarisKeFirebase(rowValues, rowIdx);
  } catch (err) {
    Logger.log("Error onFormSubmitPsb: " + err);
  }
}

function syncSemuaBarisLamaKeWebsite() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME_PSB) || ss.getActiveSheet();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    SpreadsheetApp.getUi().alert("Belum ada baris data pendaftar di Spreadsheet.");
    return;
  }

  const allRows = sheet.getRange(2, 1, lastRow - 1, 36).getValues();
  let berhasil = 0;
  let sudahAda = 0;
  let gagal = 0;

  for (let i = 0; i < allRows.length; i++) {
    const rowIdx = i + 2;
    const nama = String(allRows[i][3] || "").trim();
    if (!nama) continue;
    const res = kirimBarisKeFirebase(allRows[i], rowIdx);
    if (res === "created") berhasil++;
    else if (res === "exists") sudahAda++;
    else gagal++;
  }

  SpreadsheetApp.getUi().alert(
    "Sinkronisasi Google Form → Website Admin selesai!\n\n" +
    "✅ Baru terkirim: " + berhasil + "\n" +
    "ℹ️ Sudah ada sebelumnya: " + sudahAda + "\n" +
    "⚠️ Gagal: " + gagal + "\n\n" +
    "Silakan buka Dashboard Admin Website (tab PSB) untuk melihat datanya."
  );
}

function kirimBarisKeFirebase(row, rowIdx) {
  const str = function (v) {
    if (v === null || v === undefined) return "";
    if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone() || "Asia/Jakarta", "yyyy-MM-dd");
    return String(v).trim();
  };

  const nama = str(row[3]);
  if (!nama) return "skip";

  const tglDaftar = (row[0] instanceof Date)
    ? Utilities.formatDate(row[0], Session.getScriptTimeZone() || "Asia/Jakarta", "yyyy-MM-dd")
    : Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd");
  const tahun = tglDaftar.substring(0, 4) || String(new Date().getFullYear());
  const regNo = "GF-" + tahun + "-R" + String(rowIdx).padStart(4, "0");

  const jkRaw = str(row[7]).toLowerCase();
  const jk = (jkRaw.indexOf("perempuan") !== -1 || jkRaw.indexOf("putri") !== -1 || jkRaw === "p") ? "P" : "L";

  const ttlRaw = str(row[6]);
  let tempatLahir = ttlRaw;
  let tanggalLahir = "";
  if (ttlRaw.indexOf(",") !== -1) {
    const parts = ttlRaw.split(",");
    tempatLahir = parts[0].trim();
    tanggalLahir = parts.slice(1).join(",").trim();
  }

  const linkKtpAyah = str(row[31]);
  const linkKK = str(row[32]);
  const linkKtpIbu = str(row[33]);
  const linkAkta = str(row[34]);
  const linkFotoSantri = str(row[35]);

  const docFields = {
    noRegistrasi: { stringValue: regNo },
    sumberDaftar: { stringValue: "Google Form" },
    tanggalDaftar: { stringValue: tglDaftar },
    status: { stringValue: "Menunggu Seleksi" },
    nik: { stringValue: str(row[1]) },
    noKk: { stringValue: str(row[2]) },
    nama: { stringValue: nama },
    namaPanggilan: { stringValue: nama.split(" ")[0] || nama },
    noWaWali: { stringValue: str(row[4]) },
    nisn: { stringValue: str(row[5]) },
    ttlLengkap: { stringValue: ttlRaw },
    tempatLahir: { stringValue: tempatLahir },
    tanggalLahir: { stringValue: tanggalLahir },
    jenisKelamin: { stringValue: jk },
    alamat: { stringValue: str(row[8]) },
    kodePos: { stringValue: str(row[9]) },
    jumlahSaudara: { stringValue: str(row[10]) },
    anakKe: { stringValue: str(row[11]) },
    sekolahTujuan: { stringValue: str(row[12]) },
    programPilihan: { stringValue: str(row[12]) },
    kelasTujuan: { stringValue: str(row[13]) },
    asalSekolah: { stringValue: str(row[14]) },
    alamatSekolahAsal: { stringValue: str(row[15]) },
    statusDaftarSekolah: { stringValue: "-" },
    riwayatHafalan: { stringValue: "-" },
    riwayatPenyakit: { stringValue: "" },
    namaAyah: { stringValue: str(row[16]) },
    noKtpAyah: { stringValue: str(row[17]) },
    noHpAyah: { stringValue: str(row[18]) },
    pendidikanAyah: { stringValue: str(row[19]) },
    pekerjaanAyah: { stringValue: str(row[20]) },
    penghasilanAyah: { stringValue: str(row[21]) },
    penghasilan: { stringValue: str(row[21]) },
    namaIbu: { stringValue: str(row[22]) },
    noKtpIbu: { stringValue: str(row[23]) },
    noHpIbu: { stringValue: str(row[24]) },
    pendidikanIbu: { stringValue: str(row[25]) },
    pekerjaanIbu: { stringValue: str(row[26]) },
    penghasilanIbu: { stringValue: str(row[27]) },
    namaWaliLain: { stringValue: str(row[28]) },
    pekerjaanWali: { stringValue: str(row[29]) },
    penghasilanWali: { stringValue: str(row[30]) },
    namaWali: { stringValue: str(row[28]) || str(row[16]) || str(row[22]) || "Orang Tua / Wali" },
    adaBerkas: { booleanValue: Boolean(linkKtpAyah || linkKK || linkKtpIbu || linkAkta || linkFotoSantri) },
    fotoKTP: { stringValue: linkKtpAyah },
    fotoKK: { stringValue: linkKK },
    fotoKtpIbu: { stringValue: linkKtpIbu },
    fotoAkta: { stringValue: linkAkta },
    fotoSantri: { stringValue: linkFotoSantri }
  };

  const url = "https://firestore.googleapis.com/v1/projects/" + FIREBASE_PROJECT_ID +
    "/databases/(default)/documents/psb_submissions?documentId=" + encodeURIComponent(regNo);

  const response = UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify({ fields: docFields }),
    muteHttpExceptions: true
  });

  const code = response.getResponseCode();
  if (code >= 200 && code < 300) return "created";
  if (code === 409) return "exists";
  Logger.log("Firestore REST error (" + code + ") baris " + rowIdx + ": " + response.getContentText());
  return "error";
}

// =========================================================================
// HELPER GOOGLE DRIVE
// =========================================================================
function getOrCreateFolder(folderName) {
  const folders = DriveApp.getFoldersByName(folderName);
  if (folders.hasNext()) return folders.next();
  return DriveApp.createFolder(folderName);
}

function saveBase64ToDrive(folder, base64String, fileName) {
  try {
    const parts = base64String.split(",");
    const contentType = parts[0].split(";")[0].replace("data:", "") || "image/jpeg";
    const decodedBytes = Utilities.base64Decode(parts[1]);
    const blob = Utilities.newBlob(decodedBytes, contentType, fileName + ".jpg");
    const file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return file.getUrl();
  } catch (err) {
    return "Gagal menyimpan berkas: " + err.toString();
  }
}
