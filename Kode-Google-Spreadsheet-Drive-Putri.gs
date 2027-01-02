// =========================================================================
// KODE GOOGLE APPS SCRIPT KHUSUS PSB PUTRI (2 ARAH: GOOGLE FORM <-> WEBSITE)
// Asrama Tahfidz Sunan Bonang Denanyar — Bagian Putri
// =========================================================================
// Urutan kolom disamakan 100% dengan tab "Jawaban Formulir 1" (37 kolom A s.d. AK):
//   - Kolom A (1) s.d. AE (31) sama dengan format standar
//   - Kolom AF (32): NO. HP (WA) WALI
//   - Kolom AG (33): FOTO KARTU KELUARGA (KK)
//   - Kolom AH (34): FOTO KTP AYAH
//   - Kolom AI (35): FOTO KTP IBU
//   - Kolom AJ (36): FOTO 3X4 CALON SANTRI BARU BERWARNA 2 BUAH
//   - Kolom AK (37): FOTO AKTE KELAHIRAN
//
// Fitur 2 Arah:
//   1. WEBSITE -> SPREADSHEET PUTRI & DRIVE (doPost):
//      Pendaftar Perempuan/Putri dari Website otomatis masuk ke 37 kolom
//      "Jawaban Formulir 1" + menyimpan 5 berkas foto ke Google Drive Putri.
//   2. GOOGLE FORM PUTRI -> WEBSITE ADMIN / FIREBASE (onFormSubmitPsbPutri):
//      Pendaftar baru dari Google Form Putri otomatis masuk ke Dashboard Admin
//      Website (no. registrasi GF-PI-YYYY-Rxxxx, tidak pernah bentrok dengan Putra).
//   3. TARIK DATA LAMA PUTRI:
//      Menu "🕌 PSB Putri Sunan Bonang -> 🔄 Sinkronkan Semua Baris Lama Putri".
// =========================================================================

const SHEET_NAME_PSB_PUTRI = "Jawaban Formulir 1";
const NAMA_FOLDER_DRIVE_PUTRI = "Berkas Pendaftaran PSB Putri";
const FIREBASE_PROJECT_ID = "website-utama-asrama";

// Menambahkan menu praktis langsung di Google Spreadsheet Putri
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("🕌 PSB Putri Sunan Bonang")
    .addItem("🔄 Sinkronkan Semua Baris Lama Putri ke Website Admin", "syncSemuaBarisLamaPutriKeWebsite")
    .addItem("⚙️ Pasang Pemicu Otomatis Google Form Putri → Website", "pasangTriggerOtomatisFormPutri")
    .addToUi();
}

// =========================================================================
// ARAH 1: WEBSITE (PUTRI) -> GOOGLE SPREADSHEET ("Jawaban Formulir 1") & DRIVE
// =========================================================================
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME_PSB_PUTRI) || ss.getActiveSheet();

    const folder = getOrCreateFolderPutri(NAMA_FOLDER_DRIVE_PUTRI);
    const cleanNama = String(data.nama || "Santri_Putri").replace(/[^a-zA-Z0-9]/g, "_");
    const regNo = data.noRegistrasi || ("PSB-PI-" + Date.now());

    // Simpan 5 berkas unggahan website ke Google Drive Putri
    let linkKK = "-";
    let linkKtpAyah = "-";
    let linkKtpIbu = "-";
    let linkFotoSantri = "-";
    let linkAkta = "-";

    if (data.fileFotoKK && data.fileFotoKK.indexOf("base64,") !== -1) {
      linkKK = saveBase64ToDrivePutri(folder, data.fileFotoKK, "KK_" + regNo + "_" + cleanNama);
    }
    if (data.fileFotoKTP && data.fileFotoKTP.indexOf("base64,") !== -1) {
      linkKtpAyah = saveBase64ToDrivePutri(folder, data.fileFotoKTP, "KTP_AYAH_" + regNo + "_" + cleanNama);
    }
    if (data.fileFotoKtpIbu && data.fileFotoKtpIbu.indexOf("base64,") !== -1) {
      linkKtpIbu = saveBase64ToDrivePutri(folder, data.fileFotoKtpIbu, "KTP_IBU_" + regNo + "_" + cleanNama);
    }
    if (data.fileFotoSantri && data.fileFotoSantri.indexOf("base64,") !== -1) {
      linkFotoSantri = saveBase64ToDrivePutri(folder, data.fileFotoSantri, "PAS_FOTO_" + regNo + "_" + cleanNama);
    }
    if (data.fileFotoAkta && data.fileFotoAkta.indexOf("base64,") !== -1) {
      linkAkta = saveBase64ToDrivePutri(folder, data.fileFotoAkta, "AKTA_" + regNo + "_" + cleanNama);
    }

    const ttlGabung = [data.tempatLahir || "", data.tanggalLahir || ""].filter(Boolean).join(", ") || "-";

    // Urutan PERSIS 37 kolom (A s.d. AK) di tab "Jawaban Formulir 1" Putri
    sheet.appendRow([
      new Date(),                                        // 1  A: Cap waktu
      data.nik ? "'" + data.nik : "-",                   // 2  B: NOMOR INDUK KELUARGA (NIK)
      data.noKk ? "'" + data.noKk : "-",                 // 3  C: NOMER KARTU KELUARGA (KK)
      data.nama || "-",                                  // 4  D: NAMA LENGKAP
      data.noWaWali ? "'" + data.noWaWali : "-",         // 5  E: NO. HP (WA) ORANG TUA / WALI
      data.nisn ? "'" + data.nisn : "-",                 // 6  F: NOMOR INDUK SISWA NASIONAL (NISN)
      ttlGabung,                                         // 7  G: TRMPAT TANGGAL LAHIR
      "Perempuan",                                       // 8  H: JENIS KELAMIN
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
      data.noHpWaliLain ? "'" + data.noHpWaliLain : "",  // 32 AF: NO. HP (WA) WALI
      linkKK,                                            // 33 AG: FOTO KARTU KELUARGA (KK)
      linkKtpAyah,                                       // 34 AH: FOTO KTP AYAH
      linkKtpIbu,                                        // 35 AI: FOTO KTP IBU
      linkFotoSantri,                                    // 36 AJ: FOTO 3X4 CALON SANTRI BARU BERWARNA 2 BUAH
      linkAkta                                           // 37 AK: FOTO AKTE KELAHIRAN
    ]);

    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      message: "Data PSB Putri & 5 berkas berhasil disimpan ke Jawaban Formulir 1 & Google Drive Putri",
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
// ARAH 2: GOOGLE FORM PUTRI -> FIREBASE (psb_submissions) -> DASHBOARD ADMIN
// =========================================================================
function pasangTriggerOtomatisFormPutri() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "onFormSubmitPsbPutri") {
      ScriptApp.deleteTrigger(t);
    }
  });
  ScriptApp.newTrigger("onFormSubmitPsbPutri")
    .forSpreadsheet(ss)
    .onFormSubmit()
    .create();
  SpreadsheetApp.getUi().alert("✅ Pemicu otomatis PSB Putri aktif! Mulai sekarang setiap pendaftar baru dari Google Form Putri langsung masuk ke Dashboard Admin Website.");
}

function onFormSubmitPsbPutri(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = (e && e.range) ? e.range.getSheet() : (ss.getSheetByName(SHEET_NAME_PSB_PUTRI) || ss.getActiveSheet());
    const rowIdx = (e && e.range) ? e.range.getRow() : sheet.getLastRow();
    if (rowIdx < 2) return;
    const rowValues = sheet.getRange(rowIdx, 1, 1, 37).getValues()[0];
    kirimBarisPutriKeFirebase(rowValues, rowIdx);
  } catch (err) {
    Logger.log("Error onFormSubmitPsbPutri: " + err);
  }
}

function syncSemuaBarisLamaPutriKeWebsite() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME_PSB_PUTRI) || ss.getActiveSheet();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    SpreadsheetApp.getUi().alert("Belum ada baris data pendaftar Putri di Spreadsheet.");
    return;
  }

  const allRows = sheet.getRange(2, 1, lastRow - 1, 37).getValues();
  let berhasil = 0;
  let sudahAda = 0;
  let gagal = 0;

  for (let i = 0; i < allRows.length; i++) {
    const rowIdx = i + 2;
    const nama = String(allRows[i][3] || "").trim();
    if (!nama) continue;
    const res = kirimBarisPutriKeFirebase(allRows[i], rowIdx);
    if (res === "created") berhasil++;
    else if (res === "exists") sudahAda++;
    else gagal++;
  }

  SpreadsheetApp.getUi().alert(
    "Sinkronisasi Google Form Putri → Website Admin selesai!\n\n" +
    "✅ Baru terkirim: " + berhasil + "\n" +
    "ℹ️ Sudah ada sebelumnya: " + sudahAda + "\n" +
    "⚠️ Gagal: " + gagal + "\n\n" +
    "Silakan buka Dashboard Admin Website (tab PSB) untuk melihat datanya."
  );
}

function kirimBarisPutriKeFirebase(row, rowIdx) {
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
  // Prefix khusus GF-PI- agar tidak pernah bentrok dengan Spreadsheet Putra (GF-)
  const regNo = "GF-PI-" + tahun + "-R" + String(rowIdx).padStart(4, "0");

  const ttlRaw = str(row[6]);
  let tempatLahir = ttlRaw;
  let tanggalLahir = "";
  if (ttlRaw.indexOf(",") !== -1) {
    const parts = ttlRaw.split(",");
    tempatLahir = parts[0].trim();
    tanggalLahir = parts.slice(1).join(",").trim();
  }

  // Urutan foto KHUSUS Spreadsheet Putri (kolom AG s.d. AK = index 32 s.d. 36)
  const noHpWaliLain = str(row[31]); // AF
  const linkKK = str(row[32]);       // AG
  const linkKtpAyah = str(row[33]);  // AH
  const linkKtpIbu = str(row[34]);   // AI
  const linkFotoSantri = str(row[35]); // AJ
  const linkAkta = str(row[36]);     // AK

  const docFields = {
    noRegistrasi: { stringValue: regNo },
    sumberDaftar: { stringValue: "Google Form Putri" },
    tanggalDaftar: { stringValue: tglDaftar },
    status: { stringValue: "Menunggu Seleksi" },
    nik: { stringValue: str(row[1]) },
    noKk: { stringValue: str(row[2]) },
    nama: { stringValue: nama },
    namaPanggilan: { stringValue: nama.split(" ")[0] || nama },
    noWaWali: { stringValue: str(row[4]) || noHpWaliLain },
    nisn: { stringValue: str(row[5]) },
    ttlLengkap: { stringValue: ttlRaw },
    tempatLahir: { stringValue: tempatLahir },
    tanggalLahir: { stringValue: tanggalLahir },
    jenisKelamin: { stringValue: "P" },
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
    noHpWaliLain: { stringValue: noHpWaliLain },
    namaWali: { stringValue: str(row[28]) || str(row[16]) || str(row[22]) || "Orang Tua / Wali" },
    adaBerkas: { booleanValue: Boolean(linkKK || linkKtpAyah || linkKtpIbu || linkFotoSantri || linkAkta) },
    fotoKK: { stringValue: linkKK },
    fotoKTP: { stringValue: linkKtpAyah },
    fotoKtpIbu: { stringValue: linkKtpIbu },
    fotoSantri: { stringValue: linkFotoSantri },
    fotoAkta: { stringValue: linkAkta }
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
  Logger.log("Firestore REST Putri error (" + code + ") baris " + rowIdx + ": " + response.getContentText());
  return "error";
}

// =========================================================================
// HELPER GOOGLE DRIVE PUTRI
// =========================================================================
function getOrCreateFolderPutri(folderName) {
  const folders = DriveApp.getFoldersByName(folderName);
  if (folders.hasNext()) return folders.next();
  return DriveApp.createFolder(folderName);
}

function saveBase64ToDrivePutri(folder, base64String, fileName) {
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
