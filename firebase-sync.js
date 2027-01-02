// =========================================================================
// SiTahfidz - Sinkronisasi Cloud Multi-Device v2 (Firebase Firestore)
// Proyek Resmi: website-utama-asrama
// Arsitektur Storage v2:
//   - sitahfidz_meta/schema            : Penanda versi skema (version: 2)
//   - sitahfidz_v2_config/{doc}        : settings, website, ustadz
//   - sitahfidz_v2_santri/{chunk_XXX}  : Data santri terpecah per 80 santri
//   - sitahfidz_v2_setoran/{YYYY-MM}   : Setoran hafalan per bulan
//   - sitahfidz_v2_absensi/{YYYY-MM}   : Presensi halaqah per bulan
//   - sitahfidz_v2_absensi_ustadz/{MM} : Presensi asatidz per bulan
//   - sitahfidz_v2_ujian/{YYYY-MM}     : Ujian semester per bulan
//   - sitahfidz_v2_pelanggaran/{MM}    : Pelanggaran keamanan per bulan
//   - sitahfidz_v2_perizinan/{YYYY-MM} : Perizinan santri per bulan
//   - sitahfidz_v2_ubudiyah_jamaah/{M} : Shalat jamaah per bulan
//   - sitahfidz_v2_ubudiyah_ekskul/{M} : Ekstrakurikuler per bulan
//   - sitahfidz_v2_articles/{docId}    : 1 dokumen per artikel (+ foto sampul)
//   - sitahfidz_v2_gallery/{docId}     : 1 dokumen per foto galeri
//   - sitahfidz_v2_media/{docId}       : brand, profil, fac_*, brosur_*
//   - sitahfidz_private/{docId}        : auth_config, psb_data (khusus pengurus)
//   - psb_submissions/{regNo}          : Pendaftaran PSB online (1 doc/pendaftar)
// Fallback read-only v1 (sitahfidz_data/*) & migrasi otomatis v1 -> v2
// =========================================================================

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAdFsegVP0K-HsOf1lX1ZTgHDIf7GMihR4",
  authDomain: "website-utama-asrama.firebaseapp.com",
  projectId: "website-utama-asrama",
  storageBucket: "website-utama-asrama.firebasestorage.app",
  messagingSenderId: "876519451002",
  appId: "1:876519451002:web:b8cf5486d665c52ed00ec3",
  measurementId: "G-KT6T0TTKJV"
};

const CLOUD_COLLECTION = 'sitahfidz_data';
const CLOUD_DOC_ID = 'main';
const PRIVATE_COLLECTION = 'sitahfidz_private';
const PRIVATE_AUTH_DOC = 'auth_config';
const PRIVATE_PSB_DOC = 'psb_data';
const META_COLLECTION = 'sitahfidz_meta';
const META_SCHEMA_DOC = 'schema';
const USTADZ_SHARED_AUTH_EMAIL_SYNC = 'asatidz@sunanbonang.pondok.id';
const USTADZ_PERSONAL_EMAIL_DOMAIN = '@ustadz.sunanbonang.pondok.id';
const SENSITIVE_SETTING_KEYS = ['pengurusAccounts', 'accessPin', 'pendidikanPin', 'keamananPin', 'ubudiyahPin', 'ustadzPin'];

const V2_COLS = {
  CONFIG: 'sitahfidz_v2_config',
  SANTRI: 'sitahfidz_v2_santri',
  SETORAN: 'sitahfidz_v2_setoran',
  ABSENSI: 'sitahfidz_v2_absensi',
  ABSENSI_USTADZ: 'sitahfidz_v2_absensi_ustadz',
  UJIAN: 'sitahfidz_v2_ujian',
  PELANGGARAN: 'sitahfidz_v2_pelanggaran',
  PERIZINAN: 'sitahfidz_v2_perizinan',
  UBUDIYAH_JAMAAH: 'sitahfidz_v2_ubudiyah_jamaah',
  UBUDIYAH_EKSKUL: 'sitahfidz_v2_ubudiyah_ekskul',
  ARTICLES: 'sitahfidz_v2_articles',
  GALLERY: 'sitahfidz_v2_gallery',
  MEDIA: 'sitahfidz_v2_media'
};

const PROFIL_MEDIA_KEYS = [
  'fotoProfilPesantren',
  'fotoBinnadzor',
  'fotoMaqbul',
  'fotoTahfidz',
  'fotoPascaTahfidz'
];

const SANTRI_CHUNK_SIZE = 80;

// ================= TOMBSTONE (ID TERHAPUS PERMANEN) =================
function getDeletedSantriIds() {
  try { return JSON.parse(localStorage.getItem('sitahfidz_deleted_santri_ids') || '[]') || []; } catch (e) { return []; }
}
function recordDeletedSantriId(id) {
  if (!id) return;
  try {
    const list = getDeletedSantriIds();
    if (!list.includes(id)) { list.push(id); localStorage.setItem('sitahfidz_deleted_santri_ids', JSON.stringify(list)); }
  } catch (e) {}
}
function unrecordDeletedSantriId(id) {
  if (!id) return;
  try {
    const list = getDeletedSantriIds();
    const idx = list.indexOf(id);
    if (idx !== -1) { list.splice(idx, 1); localStorage.setItem('sitahfidz_deleted_santri_ids', JSON.stringify(list)); }
  } catch (e) {}
}
function getDeletedArticleIds() {
  try { return JSON.parse(localStorage.getItem('sitahfidz_deleted_article_ids') || '[]') || []; } catch (e) { return []; }
}
function recordDeletedArticleId(id) {
  if (!id) return;
  try {
    const list = getDeletedArticleIds();
    if (!list.includes(id)) { list.push(id); localStorage.setItem('sitahfidz_deleted_article_ids', JSON.stringify(list)); }
  } catch (e) {}
}
function getDeletedGalleryIds() {
  try { return JSON.parse(localStorage.getItem('sitahfidz_deleted_gallery_ids') || '[]') || []; } catch (e) { return []; }
}
function recordDeletedGalleryId(id) {
  if (!id) return;
  try {
    const list = getDeletedGalleryIds();
    if (!list.includes(id)) { list.push(id); localStorage.setItem('sitahfidz_deleted_gallery_ids', JSON.stringify(list)); }
  } catch (e) {}
}

if (typeof window !== 'undefined') {
  window.getDeletedSantriIds = getDeletedSantriIds;
  window.recordDeletedSantriId = recordDeletedSantriId;
  window.unrecordDeletedSantriId = unrecordDeletedSantriId;
  window.getDeletedArticleIds = getDeletedArticleIds;
  window.recordDeletedArticleId = recordDeletedArticleId;
  window.getDeletedGalleryIds = getDeletedGalleryIds;
  window.recordDeletedGalleryId = recordDeletedGalleryId;
}

// ================= STATE INTERNAL CLOUD SYNC =================
let cloudDb = null;
let cloudAuth = null;
let currentFirebaseUser = null;
let firebaseAuthReady = false;
let isFirebaseInitialized = false;
let isSyncingToCloud = false;
let isSavingPrivateAuth = false;
let isApplyingCloudUpdate = false;
let isMigratingToV2 = false;
let activeSchemaVersion = 0; // 0 = belum diketahui, 1 = legacy v1, 2 = Storage v2
let cloudDebounceTimer = null;
let uiRefreshTimer = null;
let secondaryAuthApp = null;

// Listener unsubscribe handles
let v1Unsubs = [];
let v2Unsubs = [];
let unsubPrivateAuth = null;
let unsubPrivatePsb = null;
let unsubPsbSubmissions = null;

// Dirty-hash cache (mencegah tulis ulang dokumen yang tidak berubah -> hemat kuota & anti timpa antar divisi)
const v2PushedHashes = new Map();
const v2KnownDocIds = {
  santri: new Set(),
  setoran: new Set(),
  absensi: new Set(),
  absensiUstadz: new Set(),
  ujian: new Set(),
  pelanggaran: new Set(),
  perizinan: new Set(),
  ubudiyahJamaah: new Set(),
  ubudiyahEkskul: new Set(),
  articles: new Set(),
  gallery: new Set(),
  facMedia: new Set(),
  brosurMedia: new Set()
};

// Cache media v1 (hanya dipakai saat fallback v1)
let latestCloudGaleriMedia = null;
let latestCloudArtikelMedia = null;
let hasLoadedGaleriMediaSnapshot = false;
let hasLoadedArtikelMediaSnapshot = false;

// ================= UTILITAS UMUM & IN-MEMORY MIRROR (ANTI QUOTA CRASH) =================
if (typeof window !== 'undefined' && !window.__SITAHFIDZ_MEM__) {
  window.__SITAHFIDZ_MEM__ = {};
}

function cloneJsonSafe(val, fallback) {
  try { return JSON.parse(JSON.stringify(val)); } catch (e) { return fallback; }
}

function safeLocalParse(key, fallback) {
  try {
    if (typeof window !== 'undefined' && window.__SITAHFIDZ_MEM__ && Object.prototype.hasOwnProperty.call(window.__SITAHFIDZ_MEM__, key)) {
      return cloneJsonSafe(window.__SITAHFIDZ_MEM__[key], fallback);
    }
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function stripHeavyBase64ForLocalCache(key, value) {
  const isHeavyImg = (v) => typeof v === 'string' && v.startsWith('data:') && v.length > 20000;
  if (key === 'sitahfidz_settings' && value && typeof value === 'object') {
    const slim = { ...value };
    ['heroBannerPhoto', 'customBackground', 'fotoPengasuh', 'logoPondok'].forEach(k => {
      if (isHeavyImg(slim[k])) slim[k] = '';
    });
    return slim;
  }
  if (key === 'sitahfidz_website_content' && value && typeof value === 'object') {
    const slim = { ...value };
    PROFIL_MEDIA_KEYS.forEach(k => { if (isHeavyImg(slim[k])) slim[k] = ''; });
    return slim;
  }
  if (key === 'sitahfidz_sekolah_formal' && Array.isArray(value)) {
    return value.map(s => s ? {
      ...s,
      image: '',
      brosurImage: isHeavyImg(s.brosurImage) ? '' : (s.brosurImage || ''),
      brosurImage2: isHeavyImg(s.brosurImage2) ? '' : (s.brosurImage2 || '')
    } : s);
  }
  if (key === 'sitahfidz_web_facilities' && Array.isArray(value)) {
    return value.map(f => f ? { ...f, image: isHeavyImg(f.image) ? '' : (f.image || '') } : f);
  }
  if ((key === 'pondok_gallery_data' || key === 'pondok_articles_data') && Array.isArray(value)) {
    return value.map(it => {
      if (!it) return it;
      const slimItem = { ...it, image: isHeavyImg(it.image) ? '' : (it.image || '') };
      if (Array.isArray(slimItem.blocks)) {
        slimItem.blocks = slimItem.blocks.map(b => {
          if (!b || typeof b !== 'object') return b;
          const sb = { ...b };
          if (isHeavyImg(sb.src)) sb.src = '';
          if (isHeavyImg(sb.src1)) sb.src1 = '';
          if (isHeavyImg(sb.src2)) sb.src2 = '';
          return sb;
        });
      }
      return slimItem;
    });
  }
  if (key === 'sitahfidz_brosur_pondok' && value && typeof value === 'object') {
    return {
      ...value,
      page1: isHeavyImg(value.page1) ? '' : (value.page1 || ''),
      page2: isHeavyImg(value.page2) ? '' : (value.page2 || '')
    };
  }
  if (key === 'psb_pendaftar_list' && Array.isArray(value)) {
    return value.map(p => p ? {
      ...p,
      fotoSantri: isHeavyImg(p.fotoSantri) ? 'ada' : (p.fotoSantri || ''),
      fotoKK: isHeavyImg(p.fotoKK) ? 'ada' : (p.fotoKK || ''),
      fotoKTP: isHeavyImg(p.fotoKTP) ? 'ada' : (p.fotoKTP || ''),
      fotoKtpIbu: isHeavyImg(p.fotoKtpIbu) ? 'ada' : (p.fotoKtpIbu || ''),
      fotoAkta: isHeavyImg(p.fotoAkta) ? 'ada' : (p.fotoAkta || '')
    } : p);
  }
  return null;
}

function safeLocalWrite(key, value) {
  // 1. Selalu simpan versi penuh tanpa kehilangan gambar di RAM agar UI & Cloud Push tidak pernah kehilangan data
  if (typeof window !== 'undefined' && window.__SITAHFIDZ_MEM__) {
    window.__SITAHFIDZ_MEM__[key] = cloneJsonSafe(value, value);
  }
  // 2. Coba simpan penuh ke localStorage
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    // 3. Jika kuota localStorage (5 MB) penuh, simpan versi teks rampingnya agar nomor HP, profil, dll. tetap aman!
    try {
      const slim = stripHeavyBase64ForLocalCache(key, value);
      if (slim !== null) {
        localStorage.setItem(key, JSON.stringify(slim));
        return true;
      }
    } catch (e2) {}
    console.warn(`[Storage] Kuota localStorage penuh untuk ${key}; data penuh tetap aman di memori & Cloud.`);
    return false;
  }
}

if (typeof window !== 'undefined') {
  window.safeLocalParse = safeLocalParse;
  window.safeLocalWrite = safeLocalWrite;
}

function fastHashStr(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36) + '_' + s.length;
}

function makeSafeDocId(raw, prefix = 'doc') {
  const cleaned = String(raw || '').trim().replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 90);
  return cleaned || (prefix + '_' + Math.random().toString(36).slice(2, 10));
}

function getMonthKeyFromItem(item) {
  if (!item || typeof item !== 'object') return 'other';
  const candidates = [item.tanggal, item.tgl, item.date, item.tanggalIzin, item.tanggalPulang, item.tanggalMulai, item.createdAt, item.waktu];
  for (const c of candidates) {
    if (!c) continue;
    const m = String(c).match(/^(\d{4})-(\d{2})/);
    if (m) return `${m[1]}-${m[2]}`;
  }
  if (item.tahun && item.bulan) {
    const b = String(item.bulan).padStart(2, '0');
    if (/^\d{4}$/.test(String(item.tahun)) && /^\d{2}$/.test(b)) return `${item.tahun}-${b}`;
  }
  return 'other';
}

function detectPageMode() {
  const path = (typeof window !== 'undefined' && window.location && window.location.pathname)
    ? window.location.pathname.toLowerCase() : '';
  if (path.includes('admin')) return 'admin';
  if (path.includes('ustadz')) return 'ustadz';
  if (path.includes('wali')) return 'wali';
  if (typeof AppState !== 'undefined') return 'admin';
  if (typeof UstadzState !== 'undefined') return 'ustadz';
  if (typeof initPortalSettings === 'function') return 'wali';
  return 'public';
}

function isDummyAbsUstadzRecord(r) {
  if (!r) return true;
  if (r.id && (r.id.startsWith('ABSUST-00') || r.id.startsWith('ABSUST-01'))) return true;
  if (r.ustadzNama && (
    r.ustadzNama.includes('Muhammad Ridwan') ||
    r.ustadzNama.includes('Zainal Abidin') ||
    r.ustadzNama.includes('Miftah Faridl') ||
    r.ustadzNama.includes('Maryam Ulfah') ||
    r.ustadzNama.includes('Wildan') ||
    r.ustadzNama.includes('Nurul Hidayah')
  )) return true;
  return false;
}

function sanitizePengurusAccounts(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter(acc => acc && acc.email)
    .map(acc => ({
      id: acc.id || ('ACC-' + Date.now()),
      nama: String(acc.nama || 'Pengurus').trim(),
      email: String(acc.email || '').toLowerCase().trim(),
      role: acc.role || 'PENDIDIKAN',
      status: acc.status === 'Nonaktif' ? 'Nonaktif' : 'Aktif',
      divisi: String(acc.divisi || '').trim()
    }));
}

// ================= FIREBASE AUTHENTICATION HELPERS =================
function getFirebaseAuthUser() {
  return (cloudAuth && cloudAuth.currentUser) ? cloudAuth.currentUser : currentFirebaseUser;
}

function isUstadzFirebaseEmail(email) {
  const e = String(email || '').trim().toLowerCase();
  return e === USTADZ_SHARED_AUTH_EMAIL_SYNC || e.endsWith(USTADZ_PERSONAL_EMAIL_DOMAIN);
}

function isPortalProxyFirebaseEmail(email) {
  return String(email || '').trim().toLowerCase() === 'portal-proxy@sunanbonang.pondok.id';
}

function isPengurusFirebaseUser() {
  const u = getFirebaseAuthUser();
  return Boolean(u && u.email && !isUstadzFirebaseEmail(u.email) && !isPortalProxyFirebaseEmail(u.email));
}

function isFirebaseAuthReady() {
  return firebaseAuthReady;
}

function getStorageSchemaVersion() {
  return activeSchemaVersion;
}

async function signInFirebaseEmail(email, password, remember = true) {
  if (!cloudAuth) {
    throw { code: 'auth/unavailable', message: 'Layanan Firebase Authentication belum termuat.' };
  }
  const persistence = remember
    ? firebase.auth.Auth.Persistence.LOCAL
    : firebase.auth.Auth.Persistence.SESSION;
  try { await cloudAuth.setPersistence(persistence); } catch (e) {}
  const cred = await cloudAuth.signInWithEmailAndPassword(String(email || '').trim().toLowerCase(), String(password || ''));
  currentFirebaseUser = cred.user || cloudAuth.currentUser;
  return cred;
}

async function signOutFirebaseAuth() {
  stopPrivateCloudListeners();
  currentFirebaseUser = null;
  if (cloudAuth && cloudAuth.currentUser) {
    await cloudAuth.signOut();
  }
}

async function registerFirebaseAuthUser(email, password) {
  if (typeof firebase === 'undefined' || typeof firebase.auth !== 'function') {
    return { ok: false, code: 'auth/unavailable', message: 'Firebase Auth SDK belum dimuat.' };
  }
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPass = String(password || '');
  if (cleanPass.length < 6) {
    return { ok: false, code: 'auth/weak-password', message: 'Kata sandi minimal 6 karakter.' };
  }
  try {
    if (!secondaryAuthApp) {
      const existing = (firebase.apps || []).find(a => a.name === 'AdminAccountCreator');
      secondaryAuthApp = existing || firebase.initializeApp(FIREBASE_CONFIG, 'AdminAccountCreator');
    }
    const secAuth = secondaryAuthApp.auth();
    const cred = await secAuth.createUserWithEmailAndPassword(cleanEmail, cleanPass);
    const uid = cred && cred.user ? cred.user.uid : '';
    try { await secAuth.signOut(); } catch (e) {}
    return { ok: true, uid, alreadyExists: false };
  } catch (err) {
    if (err && err.code === 'auth/email-already-in-use') {
      return { ok: true, alreadyExists: true, code: err.code };
    }
    return { ok: false, code: err?.code || 'auth/error', message: err?.message || 'Gagal mendaftarkan akun di Firebase Auth.' };
  }
}

async function updateUstadzPinInFirebase(oldPin, newPin) {
  if (typeof firebase === 'undefined' || typeof firebase.auth !== 'function') {
    return { ok: false, message: 'Firebase Auth SDK belum dimuat.' };
  }
  const cleanOld = String(oldPin || '').trim();
  const cleanNew = String(newPin || '').trim();
  if (cleanNew.length < 6) {
    return { ok: false, message: 'PIN Asatidz baru minimal 6 karakter/angka.' };
  }
  try {
    if (!secondaryAuthApp) {
      const existing = (firebase.apps || []).find(a => a.name === 'AdminAccountCreator');
      secondaryAuthApp = existing || firebase.initializeApp(FIREBASE_CONFIG, 'AdminAccountCreator');
    }
    const secAuth = secondaryAuthApp.auth();
    if (!cleanOld) {
      try {
        await secAuth.createUserWithEmailAndPassword(USTADZ_SHARED_AUTH_EMAIL_SYNC, cleanNew);
        try { await secAuth.signOut(); } catch (e) {}
        return { ok: true, created: true };
      } catch (errCreate) {
        if (errCreate && errCreate.code === 'auth/email-already-in-use') {
          return { ok: false, message: 'Akun PIN Asatidz sudah aktif. Masukkan PIN Lama terlebih dahulu untuk menggantinya.' };
        }
        return { ok: false, message: errCreate?.message || 'Gagal membuat PIN Asatidz di Firebase Auth.' };
      }
    }
    const cred = await secAuth.signInWithEmailAndPassword(USTADZ_SHARED_AUTH_EMAIL_SYNC, cleanOld);
    await cred.user.updatePassword(cleanNew);
    try { await secAuth.signOut(); } catch (e) {}
    return { ok: true, created: false };
  } catch (err) {
    let msg = err?.message || 'Gagal mengganti PIN Asatidz.';
    if (err && (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential')) {
      msg = 'PIN Asatidz lama salah. Pastikan PIN lama sesuai yang berlaku saat ini.';
    } else if (err && err.code === 'auth/too-many-requests') {
      msg = 'Terlalu banyak percobaan. Coba beberapa menit lagi.';
    }
    return { ok: false, message: msg };
  }
}

async function updatePersonalUstadzPinInFirebase(username, oldPin, newPin) {
  if (typeof firebase === 'undefined' || typeof firebase.auth !== 'function') {
    return { ok: false, message: 'Firebase Auth SDK belum dimuat.' };
  }
  const cleanUser = String(username || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
  const cleanOld = String(oldPin || '').trim();
  const cleanNew = String(newPin || '').trim();
  if (!cleanUser || cleanUser.length < 3) {
    return { ok: false, message: 'Kode nama ustadz minimal 3 karakter (huruf/angka).' };
  }
  if (cleanNew.length < 6) {
    return { ok: false, message: 'PIN pribadi ustadz minimal 6 digit/karakter.' };
  }
  const targetEmail = cleanUser + USTADZ_PERSONAL_EMAIL_DOMAIN;
  try {
    if (!secondaryAuthApp) {
      const existing = (firebase.apps || []).find(a => a.name === 'AdminAccountCreator');
      secondaryAuthApp = existing || firebase.initializeApp(FIREBASE_CONFIG, 'AdminAccountCreator');
    }
    const secAuth = secondaryAuthApp.auth();
    if (!cleanOld) {
      try {
        await secAuth.createUserWithEmailAndPassword(targetEmail, cleanNew);
        try { await secAuth.signOut(); } catch (e) {}
        return { ok: true, created: true, email: targetEmail };
      } catch (errCreate) {
        if (errCreate && errCreate.code === 'auth/email-already-in-use') {
          return { ok: false, code: 'auth/email-already-in-use', message: `Kode "${cleanUser}" sudah pernah didaftarkan di Firebase. Masukkan PIN Lama untuk menggantinya, atau gunakan kode lain (misal ${cleanUser}2).` };
        }
        return { ok: false, message: errCreate?.message || 'Gagal mendaftarkan akun ustadz di Firebase Auth.' };
      }
    }
    const cred = await secAuth.signInWithEmailAndPassword(targetEmail, cleanOld);
    await cred.user.updatePassword(cleanNew);
    try { await secAuth.signOut(); } catch (e) {}
    return { ok: true, created: false, email: targetEmail };
  } catch (err) {
    let msg = err?.message || 'Gagal memperbarui PIN ustadz.';
    if (err && (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential')) {
      msg = 'PIN lama tidak cocok. Pastikan PIN lama sesuai yang berlaku.';
    } else if (err && err.code === 'auth/too-many-requests') {
      msg = 'Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.';
    }
    return { ok: false, message: msg };
  }
}

if (typeof window !== 'undefined') {
  window.USTADZ_PERSONAL_EMAIL_DOMAIN = USTADZ_PERSONAL_EMAIL_DOMAIN;
  window.isUstadzFirebaseEmail = isUstadzFirebaseEmail;
  window.updatePersonalUstadzPinInFirebase = updatePersonalUstadzPinInFirebase;
}

async function sendFirebasePasswordReset(email) {
  if (!cloudAuth) throw { code: 'auth/unavailable', message: 'Firebase Auth belum siap.' };
  return cloudAuth.sendPasswordResetEmail(String(email || '').trim().toLowerCase());
}

async function savePrivateAuthConfigNow(pengurusAccounts, rolePermissions, isPinProtected = true) {
  if (!cloudDb || !isPengurusFirebaseUser()) {
    return { ok: false, message: 'Belum terhubung sebagai Pengurus di Firebase Auth.' };
  }
  isSavingPrivateAuth = true;
  try {
    const sanitized = sanitizePengurusAccounts(pengurusAccounts);
    const payload = {
      pengurusAccounts: sanitized,
      isPinProtected: isPinProtected !== false,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    if (rolePermissions && typeof rolePermissions === 'object') {
      payload.rolePermissions = rolePermissions;
    }
    await cloudDb.collection(PRIVATE_COLLECTION).doc(PRIVATE_AUTH_DOC).set(payload, { merge: true });
    return { ok: true, count: sanitized.length };
  } catch (err) {
    console.warn('Gagal menyimpan auth_config privat:', err);
    return { ok: false, code: err?.code || 'firestore/error', message: err?.message || 'Gagal menyimpan daftar akun ke Firestore.' };
  } finally {
    setTimeout(() => { isSavingPrivateAuth = false; }, 800);
  }
}

if (typeof window !== 'undefined') {
  window.sanitizePengurusAccounts = sanitizePengurusAccounts;
  window.getFirebaseAuthUser = getFirebaseAuthUser;
  window.isFirebaseAuthReady = isFirebaseAuthReady;
  window.getStorageSchemaVersion = getStorageSchemaVersion;
  window.signInFirebaseEmail = signInFirebaseEmail;
  window.signOutFirebaseAuth = signOutFirebaseAuth;
  window.registerFirebaseAuthUser = registerFirebaseAuthUser;
  window.updateUstadzPinInFirebase = updateUstadzPinInFirebase;
  window.sendFirebasePasswordReset = sendFirebasePasswordReset;
  window.savePrivateAuthConfigNow = savePrivateAuthConfigNow;
}

// ================= STATUS BADGE UI =================
function updateSyncStatusBadge(status, text) {
  const badge = document.getElementById('cloudSyncBadge');
  const txt = document.getElementById('syncText');
  const cardBadge = document.getElementById('cloudStatusBadgeCard');
  const cardLastSync = document.getElementById('cloudLastSyncText');
  const verSuffix = activeSchemaVersion === 2 ? ' v2' : '';
  const displayText = text || ('Cloud Sync' + verSuffix);

  if (txt) txt.textContent = displayText;
  if (badge) {
    badge.title = `Status Sinkronisasi Cloud${verSuffix}: ${displayText}`;
    if (status === 'online') {
      badge.style.background = '#ecfdf5';
      badge.style.color = '#047857';
      badge.style.borderColor = '#bbf7d0';
    } else if (status === 'syncing') {
      badge.style.background = '#fffbeb';
      badge.style.color = '#b45309';
      badge.style.borderColor = '#fde68a';
    } else {
      badge.style.background = '#fef2f2';
      badge.style.color = '#b91c1c';
      badge.style.borderColor = '#fca5a5';
    }
  }
  if (cardBadge) {
    if (status === 'online') {
      cardBadge.style.background = '#ecfdf5';
      cardBadge.style.color = '#047857';
      cardBadge.innerHTML = activeSchemaVersion === 2
        ? '🟢 Tersinkron Cloud v2 (Modular)'
        : '🟢 Terhubung ke Cloud (v1)';
    } else if (status === 'syncing') {
      cardBadge.style.background = '#fffbeb';
      cardBadge.style.color = '#b45309';
      cardBadge.innerHTML = '🟡 Menyinkronkan...';
    } else {
      cardBadge.style.background = '#fef2f2';
      cardBadge.style.color = '#b91c1c';
      cardBadge.innerHTML = '🔴 Belum Terhubung (Offline)';
    }
  }
  if (cardLastSync && status === 'online') {
    const modeLabel = activeSchemaVersion === 2 ? 'Storage v2 aktif (anti-limit 1 MB & anti-timpa)' : 'Storage v1 aktif';
    cardLastSync.textContent = `${modeLabel} • Terakhir sinkron pukul ${new Date().toLocaleTimeString('id-ID')}`;
  }
}

// ================= REFRESH UI AMAN (DEBOUNCED) =================
function schedulePageUIRefresh() {
  clearTimeout(uiRefreshTimer);
  uiRefreshTimer = setTimeout(() => {
    try {
      const isUserTyping = document.activeElement &&
        (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA' || document.activeElement.tagName === 'SELECT');
      const hasOpenModal = Array.from(document.querySelectorAll('.modal-overlay.active')).some(el => el.id !== 'pinLockOverlay');
      const hasPendingDraft = (typeof window.hasPendingAbsensiDraft === 'function') && window.hasPendingAbsensiDraft();
      const prevScrollY = window.scrollY;

      if (typeof AppState !== 'undefined') {
        const latestSet = safeLocalParse('sitahfidz_settings', null);
        if (latestSet) AppState.settings = { ...(AppState.settings || {}), ...latestSet };
      }

      if (typeof initStorage === 'function' && typeof renderAll === 'function' && typeof AppState !== 'undefined' && !isUserTyping && !hasOpenModal && !hasPendingDraft) {
        initStorage();
        renderAll();
        if (typeof initHeader === 'function') initHeader();
        window.scrollTo(0, prevScrollY);
      }

      if (typeof initUstadzStorage === 'function' && typeof renderUstadzAll === 'function' && !isUserTyping && !hasPendingDraft) {
        initUstadzStorage();
        renderUstadzAll();
        window.scrollTo(0, prevScrollY);
      }

      if (typeof initPortalSettings === 'function' && !isUserTyping) {
        initPortalSettings();
        if (typeof refreshActivePortalWaliView === 'function') {
          refreshActivePortalWaliView();
        } else if (typeof cariDataSantriWali === 'function') {
          cariDataSantriWali();
        }
      }

      if (typeof WebState !== 'undefined') {
        if (typeof initStorage === 'function') initStorage();
        if (typeof initPondokIdentity === 'function') initPondokIdentity();
        if (typeof renderDynamicWebContent === 'function') renderDynamicWebContent();
        if (typeof renderFormalSchools === 'function') renderFormalSchools();
        if (typeof renderEkstrakurikuler === 'function') renderEkstrakurikuler();
        if (typeof renderWebsitePembayaran === 'function') renderWebsitePembayaran();
        if (typeof renderArticles === 'function') renderArticles();
        if (typeof renderWebsitePhotoSlider === 'function') renderWebsitePhotoSlider();
        if (typeof renderGallery === 'function') renderGallery();
        if (typeof updateHeroStats === 'function') updateHeroStats();
      }
    } catch (e) {
      console.warn('[CloudSync] UI refresh notice:', e);
    }
  }, 120);
}

// ================= LISTENER DATA PRIVAT (PENGURUS) =================
function stopPrivateCloudListeners() {
  if (typeof unsubPrivateAuth === 'function') { try { unsubPrivateAuth(); } catch (e) {} unsubPrivateAuth = null; }
  if (typeof unsubPrivatePsb === 'function') { try { unsubPrivatePsb(); } catch (e) {} unsubPrivatePsb = null; }
  if (typeof unsubPsbSubmissions === 'function') { try { unsubPsbSubmissions(); } catch (e) {} unsubPsbSubmissions = null; }
}

function applyPrivateAuthConfigToLocal(authData) {
  if (!authData || typeof authData !== 'object') return;
  try {
    const localSettings = safeLocalParse('sitahfidz_settings', {});
    let changed = false;
    if (Array.isArray(authData.pengurusAccounts) && authData.pengurusAccounts.length > 0) {
      const sanitized = sanitizePengurusAccounts(authData.pengurusAccounts);
      if (JSON.stringify(localSettings.pengurusAccounts || []) !== JSON.stringify(sanitized)) {
        localSettings.pengurusAccounts = sanitized;
        changed = true;
      }
    }
    if (authData.rolePermissions && typeof authData.rolePermissions === 'object') {
      if (JSON.stringify(localSettings.rolePermissions || {}) !== JSON.stringify(authData.rolePermissions)) {
        localSettings.rolePermissions = authData.rolePermissions;
        changed = true;
      }
    }
    if (typeof authData.isPinProtected === 'boolean') {
      localSettings.isPinProtected = authData.isPinProtected;
    }
    localSettings.pengurusAuthV2Migrated = true;
    safeLocalWrite('sitahfidz_settings', localSettings);
    if (typeof AppState !== 'undefined') {
      AppState.settings = { ...(AppState.settings || {}), ...localSettings };
      if (changed && typeof renderPengurusAccountsTable === 'function') renderPengurusAccountsTable();
    }
  } catch (e) {
    console.warn('Error menerapkan auth_config privat:', e);
  }
}

function mergePsbIntoLocal(incomingItems, replaceBase = false) {
  if (!Array.isArray(incomingItems)) return;
  try {
    const existing = safeLocalParse('psb_pendaftar_list', []);
    const baseList = Array.isArray(existing) ? existing : [];
    const byKey = new Map();

    const makeLight = (item) => {
      if (!item || typeof item !== 'object') return null;
      return {
        ...item,
        fotoSantri: (item.fotoSantri && String(item.fotoSantri).startsWith('data:')) ? 'ada' : (item.fotoSantri || ''),
        fotoKK: (item.fotoKK && String(item.fotoKK).startsWith('data:')) ? 'ada' : (item.fotoKK || ''),
        fotoKTP: (item.fotoKTP && String(item.fotoKTP).startsWith('data:')) ? 'ada' : (item.fotoKTP || ''),
        fotoKtpIbu: (item.fotoKtpIbu && String(item.fotoKtpIbu).startsWith('data:')) ? 'ada' : (item.fotoKtpIbu || ''),
        fotoAkta: (item.fotoAkta && String(item.fotoAkta).startsWith('data:')) ? 'ada' : (item.fotoAkta || '')
      };
    };

    if (!replaceBase) {
      baseList.forEach(item => {
        if (!item) return;
        const k = item.noRegistrasi || `${item.nama || ''}_${item.tanggalDaftar || ''}`;
        if (k) byKey.set(k, item);
      });
    }

    incomingItems.forEach(item => {
      const light = makeLight(item);
      if (!light) return;
      const k = light.noRegistrasi || `${light.nama || ''}_${light.tanggalDaftar || ''}`;
      if (!k) return;
      const prev = byKey.get(k);
      byKey.set(k, prev ? { ...prev, ...light } : light);
    });

    const merged = Array.from(byKey.values());
    const oldRaw = localStorage.getItem('psb_pendaftar_list');
    const mergedRaw = JSON.stringify(merged);
    if (oldRaw !== mergedRaw) {
      safeLocalWrite('psb_pendaftar_list', merged);
      if (typeof AppState !== 'undefined') {
        AppState.psbPendaftar = merged;
        if (typeof renderPsbTable === 'function') { try { renderPsbTable(); } catch (e) {} }
      }
    }
  } catch (e) {
    console.warn('Error menggabungkan data PSB:', e);
  }
}

function startPrivateCloudListeners() {
  if (!cloudDb || !isPengurusFirebaseUser()) return;
  stopPrivateCloudListeners();

  unsubPrivateAuth = cloudDb.collection(PRIVATE_COLLECTION).doc(PRIVATE_AUTH_DOC).onSnapshot((doc) => {
    if (isSyncingToCloud || isSavingPrivateAuth) return;
    if (doc.exists) applyPrivateAuthConfigToLocal(doc.data());
  }, (err) => {
    console.warn('Firestore private auth_config notice:', err?.code || err);
  });

  unsubPrivatePsb = cloudDb.collection(PRIVATE_COLLECTION).doc(PRIVATE_PSB_DOC).onSnapshot((doc) => {
    if (isSyncingToCloud) return;
    if (doc.exists) {
      const d = doc.data();
      if (d && Array.isArray(d.psbPendaftar)) mergePsbIntoLocal(d.psbPendaftar, true);
    }
  }, (err) => {
    console.warn('Firestore private psb_data notice:', err?.code || err);
  });

  unsubPsbSubmissions = cloudDb.collection('psb_submissions').onSnapshot((snap) => {
    const items = [];
    snap.forEach(doc => {
      const d = doc.data();
      if (d && (d.noRegistrasi || doc.id)) items.push({ ...d, noRegistrasi: d.noRegistrasi || doc.id });
    });
    if (items.length > 0) mergePsbIntoLocal(items, false);
  }, (err) => {
    console.warn('Firestore psb_submissions listener notice:', err?.code || err);
  });
}

// ================= STOP LISTENERS =================
function stopV1Listeners() {
  v1Unsubs.forEach(fn => { try { fn(); } catch (e) {} });
  v1Unsubs = [];
}

function stopV2Listeners() {
  v2Unsubs.forEach(fn => { try { fn(); } catch (e) {} });
  v2Unsubs = [];
}

// ================= APPLY MEDIA HELPERS (V1 & V2) =================
function applyMediaToLocal(media) {
  if (!media) return;
  try {
    const s = safeLocalParse('sitahfidz_settings', {});
    let sChanged = false;
    ['logoPondok', 'heroBannerPhoto', 'fotoPengasuh'].forEach(k => {
      if (media[k] && s[k] !== media[k]) { s[k] = media[k]; sChanged = true; }
    });
    if (sChanged) safeLocalWrite('sitahfidz_settings', s);
    if (typeof AppState !== 'undefined' && AppState.settings) {
      ['logoPondok', 'heroBannerPhoto', 'fotoPengasuh'].forEach(k => { if (media[k]) AppState.settings[k] = media[k]; });
    }
    if (typeof WebState !== 'undefined' && WebState.settings) {
      ['logoPondok', 'heroBannerPhoto', 'fotoPengasuh'].forEach(k => { if (media[k]) WebState.settings[k] = media[k]; });
    }
    if (sChanged) {
      if (typeof renderHeaderLogo === 'function') renderHeaderLogo();
      if (typeof renderPengaturanLogoPreview === 'function') renderPengaturanLogoPreview();
      if (typeof renderPengaturanHeroBannerPreview === 'function') renderPengaturanHeroBannerPreview();
      if (typeof renderPengaturanFotoPengasuhPreview === 'function') renderPengaturanFotoPengasuhPreview();
      if (typeof initPondokIdentity === 'function') initPondokIdentity();
      if (typeof initUstadzHeader === 'function') initUstadzHeader();
      if (typeof initPortalSettings === 'function') initPortalSettings();
    }
  } catch (e) {}
}

function applyProfilMediaToLocal(media) {
  if (!media) return;
  try {
    const wc = safeLocalParse('sitahfidz_website_content', {});
    let changed = false;
    PROFIL_MEDIA_KEYS.forEach(k => {
      if (media[k] !== undefined && wc[k] !== media[k]) { wc[k] = media[k]; changed = true; }
    });
    if (changed) {
      safeLocalWrite('sitahfidz_website_content', wc);
      if (typeof loadAdminWebsiteSettings === 'function') loadAdminWebsiteSettings();
      if (typeof renderDynamicWebContent === 'function') renderDynamicWebContent();
    }
  } catch (e) {}
}

function applyFasilitasMediaToLocal(data) {
  if (!data || !Array.isArray(data.fasilitasMedia)) return;
  try {
    let facilities = safeLocalParse('sitahfidz_web_facilities', []);
    if (!Array.isArray(facilities) || facilities.length === 0) {
      if (typeof DEFAULT_WEB_FACILITIES !== 'undefined') facilities = JSON.parse(JSON.stringify(DEFAULT_WEB_FACILITIES));
      else return;
    }
    let changed = false;
    data.fasilitasMedia.forEach((m) => {
      if (!m) return;
      const fac = facilities.find((f, idx) => (m.id && f.id === m.id) || (m.title && f.title === m.title) || idx === m.index);
      if (fac && m.image !== undefined && fac.image !== m.image) { fac.image = m.image; changed = true; }
    });
    if (changed) {
      safeLocalWrite('sitahfidz_web_facilities', facilities);
      if (typeof renderWebFacilitiesAdmin === 'function') renderWebFacilitiesAdmin();
      if (typeof renderWebsiteFacilities === 'function') renderWebsiteFacilities();
      if (typeof renderDynamicWebContent === 'function') renderDynamicWebContent();
    }
  } catch (e) {}
}

function applyBrosurPondokToLocal(page1Doc, page2Doc) {
  try {
    const cur = safeLocalParse('sitahfidz_brosur_pondok', {
      page1: '', page1Name: '', page1Type: '',
      page2: '', page2Name: '', page2Type: ''
    });
    const next = { ...cur };
    if (page1Doc !== undefined) {
      next.page1 = (page1Doc && page1Doc.data) ? page1Doc.data : '';
      next.page1Name = (page1Doc && page1Doc.name) ? page1Doc.name : '';
      next.page1Type = (page1Doc && page1Doc.type) ? page1Doc.type : '';
    }
    if (page2Doc !== undefined) {
      next.page2 = (page2Doc && page2Doc.data) ? page2Doc.data : '';
      next.page2Name = (page2Doc && page2Doc.name) ? page2Doc.name : '';
      next.page2Type = (page2Doc && page2Doc.type) ? page2Doc.type : '';
    }
    if (JSON.stringify(cur) !== JSON.stringify(next)) {
      safeLocalWrite('sitahfidz_brosur_pondok', next);
      if (typeof renderAdminBrosurPondok === 'function') { try { renderAdminBrosurPondok(); } catch (e) {} }
      if (typeof renderPublicBrosurPondokCard === 'function') { try { renderPublicBrosurPondokCard(); } catch (e) {} }
    }
  } catch (e) {}
}

function applyBrosurSekolahToLocal(data) {
  if (!data || !Array.isArray(data.brosurList)) return;
  try {
    let schools = safeLocalParse('sitahfidz_sekolah_formal', []);
    if (!Array.isArray(schools) || schools.length === 0) {
      if (typeof DEFAULT_FORMAL_SCHOOLS !== 'undefined') schools = JSON.parse(JSON.stringify(DEFAULT_FORMAL_SCHOOLS));
      else return;
    }
    let changed = false;
    data.brosurList.forEach((b) => {
      if (!b) return;
      const sch = schools.find((s, idx) => (b.id && s.id === b.id) || (b.name && s.name === b.name) || idx === b.index);
      if (sch && b.brosurImage !== undefined && sch.brosurImage !== b.brosurImage) { sch.brosurImage = b.brosurImage; changed = true; }
      if (sch && b.brosurImage2 !== undefined && sch.brosurImage2 !== b.brosurImage2) { sch.brosurImage2 = b.brosurImage2; changed = true; }
    });
    if (changed) {
      safeLocalWrite('sitahfidz_sekolah_formal', schools);
      const activeEl = document.activeElement;
      const isEditingSchoolInput = activeEl && typeof activeEl.id === 'string' && activeEl.id.startsWith('sch_');
      if (!isEditingSchoolInput && typeof renderAdminFormalSchools === 'function') renderAdminFormalSchools();
      if (typeof renderFormalSchools === 'function') renderFormalSchools();
    }
  } catch (e) {}
}

function applyGaleriMediaToLocal(data) {
  if (!data || !Array.isArray(data.galleryMedia)) return;
  latestCloudGaleriMedia = data.galleryMedia;
  try {
    const gallery = safeLocalParse('pondok_gallery_data', []);
    if (!Array.isArray(gallery) || gallery.length === 0) return;
    let changed = false;
    data.galleryMedia.forEach((m) => {
      if (!m || !m.image) return;
      const item = gallery.find((g, idx) => (m.id && g && g.id === m.id) || (m.title && g && g.title === m.title) || idx === m.index);
      if (item && item.image !== m.image) { item.image = m.image; changed = true; }
    });
    if (changed) {
      safeLocalWrite('pondok_gallery_data', gallery);
      if (typeof WebState !== 'undefined') WebState.gallery = gallery;
      if (typeof renderAdminGalleryGrid === 'function') renderAdminGalleryGrid();
      if (typeof renderWebsitePhotoSlider === 'function') renderWebsitePhotoSlider();
      if (typeof renderGallery === 'function') renderGallery();
    }
  } catch (e) {}
}

function applyArtikelMediaToLocal(data) {
  if (!data || !Array.isArray(data.articleMedia)) return;
  latestCloudArtikelMedia = data.articleMedia;
  try {
    const articles = safeLocalParse('pondok_articles_data', []);
    if (!Array.isArray(articles) || articles.length === 0) return;
    let changed = false;
    data.articleMedia.forEach((m) => {
      if (!m || !m.image) return;
      const item = articles.find((a, idx) => (m.id && a && a.id === m.id) || (m.title && a && a.title === m.title) || idx === m.index);
      if (item && item.image !== m.image) { item.image = m.image; changed = true; }
    });
    if (changed) {
      safeLocalWrite('pondok_articles_data', articles);
      if (typeof WebState !== 'undefined') WebState.articles = articles;
      if (typeof renderWebArticlesTable === 'function') renderWebArticlesTable();
      if (typeof renderArticles === 'function') renderArticles();
    }
  } catch (e) {}
}

// ================= APPLY STORAGE V2 SNAPSHOTS =================
function startV2Listeners() {
  if (!cloudDb) return;
  stopV1Listeners();
  stopV2Listeners();
  activeSchemaVersion = 2;

  const pageMode = detectPageMode();
  updateSyncStatusBadge('online', 'Tersinkron Cloud v2');

  // Helper: pasang listener koleksi ber-shard (chunk/bulanan -> digabung menjadi 1 array lokal)
  const watchShardedArray = (colName, localKey, knownSetKey, postFilter = null) => {
    const unsub = cloudDb.collection(colName).onSnapshot((snap) => {
      if (isSyncingToCloud) return;
      const allItems = [];
      const docIds = new Set();
      const sortedDocs = [];
      snap.forEach(doc => { docIds.add(doc.id); sortedDocs.push({ id: doc.id, data: doc.data() }); });
      sortedDocs.sort((a, b) => a.id.localeCompare(b.id));
      sortedDocs.forEach(entry => {
        if (entry.data && Array.isArray(entry.data.items)) {
          entry.data.items.forEach(it => { if (it) allItems.push(it); });
          const seedObj = colName === V2_COLS.SANTRI
            ? { chunkIndex: entry.data.chunkIndex ?? 0, items: entry.data.items }
            : { month: entry.id, items: entry.data.items };
          v2PushedHashes.set(`${colName}/${entry.id}`, fastHashStr(JSON.stringify(seedObj)));
        }
      });
      v2KnownDocIds[knownSetKey] = docIds;

      const finalItems = postFilter ? postFilter(allItems) : allItems;
      const prevRaw = localStorage.getItem(localKey);
      const nextRaw = JSON.stringify(finalItems);
      if (prevRaw !== nextRaw) {
        safeLocalWrite(localKey, finalItems);
        schedulePageUIRefresh();
      }
      updateSyncStatusBadge('online', 'Tersinkron Cloud v2');
    }, (err) => {
      console.warn(`[CloudSync v2] Listener ${colName} notice:`, err?.code || err);
    });
    v2Unsubs.push(unsub);
  };

  // 1. Config per-dokumen (settings & website publik; ustadz hanya saat login agar aman saat rules terkunci)
  const isSignedInNow = Boolean(getFirebaseAuthUser());

  v2Unsubs.push(
    cloudDb.collection(V2_COLS.CONFIG).doc('settings').onSnapshot((doc) => {
      if (isSyncingToCloud || !doc.exists) return;
      const d = doc.data();
      if (!d || !d.settings || typeof d.settings !== 'object') return;
      const localSet = safeLocalParse('sitahfidz_settings', {});
      const merged = { ...localSet, ...d.settings };
      ['logoPondok', 'heroBannerPhoto', 'fotoPengasuh'].forEach(k => {
        if (!merged[k] && localSet[k]) merged[k] = localSet[k];
      });
      if (Array.isArray(localSet.pengurusAccounts) && localSet.pengurusAccounts.length > 0) {
        merged.pengurusAccounts = sanitizePengurusAccounts(localSet.pengurusAccounts);
      }
      if (localSet.rolePermissions && !merged.rolePermissions) {
        merged.rolePermissions = localSet.rolePermissions;
      }
      if (JSON.stringify(localSet) !== JSON.stringify(merged)) {
        safeLocalWrite('sitahfidz_settings', merged);
        schedulePageUIRefresh();
      }
      updateSyncStatusBadge('online', 'Tersinkron Cloud v2');
    }, (err) => {
      if (err?.code !== 'permission-denied') console.warn('[CloudSync v2] Settings listener notice:', err?.code || err);
    })
  );

  if (pageMode === 'admin' || pageMode === 'public') {
    v2Unsubs.push(
      cloudDb.collection(V2_COLS.CONFIG).doc('website').onSnapshot((doc) => {
        if (isSyncingToCloud || !doc.exists) return;
        const d = doc.data();
        if (!d) return;
        let changed = false;
        if (d.websiteContent && typeof d.websiteContent === 'object') {
          const localWc = safeLocalParse('sitahfidz_website_content', {});
          const mergedWc = { ...d.websiteContent };
          PROFIL_MEDIA_KEYS.forEach(k => { if (!mergedWc[k] && localWc[k]) mergedWc[k] = localWc[k]; });
          if (JSON.stringify(localWc) !== JSON.stringify(mergedWc)) {
            safeLocalWrite('sitahfidz_website_content', mergedWc);
            changed = true;
          }
        }
        if (Array.isArray(d.webFacilities)) {
          const localFac = safeLocalParse('sitahfidz_web_facilities', []);
          const mergedFac = d.webFacilities.map((f, idx) => {
            const lf = localFac.find((x, i) => (x && f.id && x.id === f.id) || (x && f.title && x.title === f.title) || i === idx);
            return { ...f, image: f.image || (lf && lf.image) || '' };
          });
          if (JSON.stringify(localFac) !== JSON.stringify(mergedFac)) {
            safeLocalWrite('sitahfidz_web_facilities', mergedFac);
            changed = true;
          }
        }
        if (Array.isArray(d.sekolahFormal)) {
          const localSch = safeLocalParse('sitahfidz_sekolah_formal', []);
          const mergedSch = d.sekolahFormal.map((s, idx) => {
            const ls = localSch.find((x, i) => (x && s.id && x.id === s.id) || (x && s.name && x.name === s.name) || i === idx);
            return { ...s, image: '', brosurImage: s.brosurImage || (ls && ls.brosurImage) || '', brosurImage2: s.brosurImage2 || (ls && ls.brosurImage2) || '' };
          });
          if (JSON.stringify(localSch) !== JSON.stringify(mergedSch)) {
            safeLocalWrite('sitahfidz_sekolah_formal', mergedSch);
            changed = true;
          }
        }
        if (Array.isArray(d.ekstrakurikuler)) {
          if (localStorage.getItem('sitahfidz_ekstrakurikuler') !== JSON.stringify(d.ekstrakurikuler)) {
            safeLocalWrite('sitahfidz_ekstrakurikuler', d.ekstrakurikuler);
            changed = true;
          }
        }
        if (Array.isArray(d.biaya)) {
          if (localStorage.getItem('sitahfidz_web_biaya') !== JSON.stringify(d.biaya)) {
            safeLocalWrite('sitahfidz_web_biaya', d.biaya);
            changed = true;
          }
        }
        if (Array.isArray(d.rekening)) {
          if (localStorage.getItem('sitahfidz_web_rekening') !== JSON.stringify(d.rekening)) {
            safeLocalWrite('sitahfidz_web_rekening', d.rekening);
            changed = true;
          }
        }
        if (changed) schedulePageUIRefresh();
      }, (err) => {
        if (err?.code !== 'permission-denied') console.warn('[CloudSync v2] Website config listener notice:', err?.code || err);
      })
    );
  }

  if (isSignedInNow || pageMode === 'wali') {
    v2Unsubs.push(
      cloudDb.collection(V2_COLS.CONFIG).doc('ustadz').onSnapshot((doc) => {
        if (isSyncingToCloud || !doc.exists) return;
        const d = doc.data();
        if (!d) return;
        let changed = false;
        if (Array.isArray(d.ustadz)) {
          if (localStorage.getItem('sitahfidz_ustadz') !== JSON.stringify(d.ustadz)) {
            safeLocalWrite('sitahfidz_ustadz', d.ustadz);
            changed = true;
          }
        }
        if (Array.isArray(d.deletedSantriIds)) {
          const merged = Array.from(new Set([...getDeletedSantriIds(), ...d.deletedSantriIds]));
          safeLocalWrite('sitahfidz_deleted_santri_ids', merged);
        }
        if (Array.isArray(d.deletedArticleIds)) {
          const merged = Array.from(new Set([...getDeletedArticleIds(), ...d.deletedArticleIds]));
          safeLocalWrite('sitahfidz_deleted_article_ids', merged);
        }
        if (Array.isArray(d.deletedGalleryIds)) {
          const merged = Array.from(new Set([...getDeletedGalleryIds(), ...d.deletedGalleryIds]));
          safeLocalWrite('sitahfidz_deleted_gallery_ids', merged);
        }
        if (changed) schedulePageUIRefresh();
      }, (err) => {
        if (err?.code !== 'permission-denied') console.warn('[CloudSync v2] Ustadz config listener notice:', err?.code || err);
      })
    );
  }

  // 2. Media v2 (brand, profil, fac_*, brosur_*)
  if (pageMode === 'admin' || pageMode === 'public') {
    v2Unsubs.push(
      cloudDb.collection(V2_COLS.MEDIA).onSnapshot((snap) => {
        if (isSyncingToCloud) return;
        const facList = [];
        const brosurList = [];
        const facIds = new Set();
        const brosurIds = new Set();
        let pondokBrosur1 = undefined;
        let pondokBrosur2 = undefined;
        snap.forEach(doc => {
          const d = doc.data();
          if (!d) return;
          if (doc.id === 'brand') applyMediaToLocal(d);
          else if (doc.id === 'profil') applyProfilMediaToLocal(d);
          else if (doc.id === 'pondok_brosur_1') pondokBrosur1 = d;
          else if (doc.id === 'pondok_brosur_2') pondokBrosur2 = d;
          else if (doc.id.startsWith('fac_')) { facIds.add(doc.id); facList.push(d); }
          else if (doc.id.startsWith('brosur_')) { brosurIds.add(doc.id); brosurList.push(d); }
        });
        v2KnownDocIds.facMedia = facIds;
        v2KnownDocIds.brosurMedia = brosurIds;
        if (pondokBrosur1 !== undefined || pondokBrosur2 !== undefined) {
          applyBrosurPondokToLocal(pondokBrosur1, pondokBrosur2);
        }
        if (facList.length > 0) applyFasilitasMediaToLocal({ fasilitasMedia: facList });
        if (brosurList.length > 0) applyBrosurSekolahToLocal({ brosurList });
      }, (err) => {
        console.warn('[CloudSync v2] Media listener notice:', err?.code || err);
      })
    );
  } else {
    // Ustadz & Portal Wali hanya butuh logo/brand
    v2Unsubs.push(
      cloudDb.collection(V2_COLS.MEDIA).doc('brand').onSnapshot((doc) => {
        if (doc.exists) applyMediaToLocal(doc.data());
      }, () => {})
    );
  }

  // 3. Artikel & Galeri v2 (1 dokumen per item, bebas batas 1 MB!) — hanya halaman publik & admin
  if (pageMode === 'admin' || pageMode === 'public') {
    v2Unsubs.push(
      cloudDb.collection(V2_COLS.ARTICLES).onSnapshot((snap) => {
        if (isSyncingToCloud) return;
        const deletedIds = getDeletedArticleIds();
        const items = [];
        const ids = new Set();
        snap.forEach(doc => {
          ids.add(doc.id);
          const d = doc.data();
          if (d && (!d.id || !deletedIds.includes(d.id))) items.push(d);
        });
        v2KnownDocIds.articles = ids;
        items.sort((a, b) => (a._order ?? 9999) - (b._order ?? 9999));
        let clean = items.map(({ _order, _updatedAt, ...rest }) => rest);
        if (typeof window !== 'undefined' && typeof window.mergeOfficialPsbArticle === 'function') {
          clean = window.mergeOfficialPsbArticle(clean, deletedIds);
        }
        if (localStorage.getItem('pondok_articles_data') !== JSON.stringify(clean)) {
          safeLocalWrite('pondok_articles_data', clean);
          if (typeof WebState !== 'undefined') WebState.articles = clean;
          if (typeof renderWebArticlesTable === 'function') { try { renderWebArticlesTable(); } catch (e) {} }
          if (typeof renderArticles === 'function') { try { renderArticles(); } catch (e) {} }
        }
      }, (err) => { console.warn('[CloudSync v2] Articles listener notice:', err?.code || err); })
    );

    v2Unsubs.push(
      cloudDb.collection(V2_COLS.GALLERY).onSnapshot((snap) => {
        if (isSyncingToCloud) return;
        const deletedIds = getDeletedGalleryIds();
        const items = [];
        const ids = new Set();
        snap.forEach(doc => {
          ids.add(doc.id);
          const d = doc.data();
          if (d && (!d.id || !deletedIds.includes(d.id))) items.push(d);
        });
        v2KnownDocIds.gallery = ids;
        items.sort((a, b) => (a._order ?? 9999) - (b._order ?? 9999));
        const clean = items.map(({ _order, _updatedAt, ...rest }) => rest);
        if (localStorage.getItem('pondok_gallery_data') !== JSON.stringify(clean)) {
          safeLocalWrite('pondok_gallery_data', clean);
          if (typeof WebState !== 'undefined') WebState.gallery = clean;
          if (typeof renderAdminGalleryGrid === 'function') { try { renderAdminGalleryGrid(); } catch (e) {} }
          if (typeof renderWebsitePhotoSlider === 'function') { try { renderWebsitePhotoSlider(); } catch (e) {} }
          if (typeof renderGallery === 'function') { try { renderGallery(); } catch (e) {} }
        }
      }, (err) => { console.warn('[CloudSync v2] Gallery listener notice:', err?.code || err); })
    );
  }

  // 4. Data Santri & Operasional (terkunci untuk user login; halaman publik ambil agregat dari /api/public-stats)
  if (isSignedInNow || pageMode === 'wali') {
    watchShardedArray(V2_COLS.SANTRI, 'sitahfidz_santri', 'santri', (list) => {
      const deleted = getDeletedSantriIds();
      return list.filter(s => s && s.id && !deleted.includes(s.id));
    });
  }

  // 5. Data Operasional Tahfidz & Presensi — TIDAK perlu diunduh halaman publik index.html!
  if ((isSignedInNow && (pageMode === 'admin' || pageMode === 'ustadz')) || pageMode === 'wali') {
    watchShardedArray(V2_COLS.SETORAN, 'sitahfidz_setoran', 'setoran');
    watchShardedArray(V2_COLS.ABSENSI, 'sitahfidz_absensi', 'absensi');
  }

  if (isSignedInNow && (pageMode === 'admin' || pageMode === 'ustadz')) {
    watchShardedArray(V2_COLS.ABSENSI_USTADZ, 'sitahfidz_absensi_ustadz', 'absensiUstadz', (list) => {
      return list.filter(r => r && r.id && !isDummyAbsUstadzRecord(r));
    });
  }

  if ((isSignedInNow && pageMode === 'admin') || pageMode === 'wali') {
    watchShardedArray(V2_COLS.UJIAN, 'sitahfidz_ujian_semester', 'ujian');
    watchShardedArray(V2_COLS.PELANGGARAN, 'sitahfidz_pelanggaran', 'pelanggaran');
    watchShardedArray(V2_COLS.PERIZINAN, 'sitahfidz_perizinan', 'perizinan');
    watchShardedArray(V2_COLS.UBUDIYAH_JAMAAH, 'sitahfidz_ubudiyah_jamaah', 'ubudiyahJamaah');
    watchShardedArray(V2_COLS.UBUDIYAH_EKSKUL, 'sitahfidz_ubudiyah_ekskul', 'ubudiyahEkskul');
  }
}

// ================= FALLBACK LISTENER V1 (READ-ONLY SEBELUM MIGRASI V2) =================
function applyCloudDataToLocal(cloudData) {
  if (!cloudData) return;
  isApplyingCloudUpdate = true;
  try {
    let hasChanges = false;
    if (Array.isArray(cloudData.deletedSantriIds)) {
      safeLocalWrite('sitahfidz_deleted_santri_ids', Array.from(new Set([...getDeletedSantriIds(), ...cloudData.deletedSantriIds])));
    }
    if (Array.isArray(cloudData.deletedArticleIds)) {
      safeLocalWrite('sitahfidz_deleted_article_ids', Array.from(new Set([...getDeletedArticleIds(), ...cloudData.deletedArticleIds])));
    }
    if (Array.isArray(cloudData.deletedGalleryIds)) {
      safeLocalWrite('sitahfidz_deleted_gallery_ids', Array.from(new Set([...getDeletedGalleryIds(), ...cloudData.deletedGalleryIds])));
    }

    const syncMap = {
      settings: 'sitahfidz_settings',
      santri: 'sitahfidz_santri',
      setoran: 'sitahfidz_setoran',
      absensi: 'sitahfidz_absensi',
      ustadz: 'sitahfidz_ustadz',
      absensiUstadz: 'sitahfidz_absensi_ustadz',
      ujianSemester: 'sitahfidz_ujian_semester',
      pelanggaran: 'sitahfidz_pelanggaran',
      perizinan: 'sitahfidz_perizinan',
      ubudiyahJamaah: 'sitahfidz_ubudiyah_jamaah',
      ubudiyahEkskul: 'sitahfidz_ubudiyah_ekskul',
      websiteContent: 'sitahfidz_website_content',
      webFacilities: 'sitahfidz_web_facilities',
      sekolahFormal: 'sitahfidz_sekolah_formal',
      ekstrakurikuler: 'sitahfidz_ekstrakurikuler',
      biaya: 'sitahfidz_web_biaya',
      rekening: 'sitahfidz_web_rekening',
      articles: 'pondok_articles_data',
      gallery: 'pondok_gallery_data',
      psbPendaftar: 'psb_pendaftar_list'
    };

    for (const [cloudKey, localKey] of Object.entries(syncMap)) {
      if (cloudData[cloudKey] === undefined) continue;
      let incomingData = cloudData[cloudKey];
      const localRaw = localStorage.getItem(localKey);

      if (cloudKey === 'santri' && Array.isArray(incomingData)) {
        const del = getDeletedSantriIds();
        incomingData = incomingData.filter(s => s && s.id && !del.includes(s.id));
      }
      if (cloudKey === 'absensiUstadz' && Array.isArray(incomingData)) {
        incomingData = incomingData.filter(r => r && r.id && !isDummyAbsUstadzRecord(r));
      }
      if (cloudKey === 'settings' && incomingData && typeof incomingData === 'object') {
        const localSettings = safeLocalParse('sitahfidz_settings', {});
        ['logoPondok', 'heroBannerPhoto', 'fotoPengasuh'].forEach(k => {
          if (!incomingData[k] && localSettings[k]) incomingData[k] = localSettings[k];
        });
        if (Array.isArray(localSettings.pengurusAccounts) && localSettings.pengurusAccounts.length > 0) {
          incomingData.pengurusAccounts = sanitizePengurusAccounts(localSettings.pengurusAccounts);
        } else if (Array.isArray(incomingData.pengurusAccounts) && incomingData.pengurusAccounts.length > 0) {
          incomingData.pengurusAccounts = sanitizePengurusAccounts(incomingData.pengurusAccounts);
        }
        if (localSettings.rolePermissions && !incomingData.rolePermissions) {
          incomingData.rolePermissions = localSettings.rolePermissions;
        }
      }
      if (cloudKey === 'websiteContent' && incomingData && typeof incomingData === 'object') {
        const localWc = safeLocalParse('sitahfidz_website_content', {});
        PROFIL_MEDIA_KEYS.forEach(k => { if (!incomingData[k] && localWc[k]) incomingData[k] = localWc[k]; });
      }
      if (cloudKey === 'sekolahFormal' && Array.isArray(incomingData)) {
        const localSchools = safeLocalParse('sitahfidz_sekolah_formal', []);
        incomingData.forEach((s, idx) => {
          if (!s) return;
          s.image = '';
          const ls = localSchools.find((x, i) => (x && s.id && x.id === s.id) || (x && s.name && x.name === s.name) || i === idx);
          s.brosurImage = s.brosurImage || (ls && ls.brosurImage) || '';
          s.brosurImage2 = s.brosurImage2 || (ls && ls.brosurImage2) || '';
        });
      }
      if (cloudKey === 'webFacilities' && Array.isArray(incomingData)) {
        const localFacs = safeLocalParse('sitahfidz_web_facilities', []);
        incomingData.forEach((f, idx) => {
          const lf = localFacs.find((x, i) => (x && f.id && x.id === f.id) || (x && f.title && x.title === f.title) || i === idx);
          if (lf && !f.image && lf.image) f.image = lf.image;
        });
      }
      if (cloudKey === 'gallery' && Array.isArray(incomingData)) {
        const delG = getDeletedGalleryIds();
        incomingData = incomingData.filter(g => g && (!g.id || !delG.includes(g.id)));
        const localGal = safeLocalParse('pondok_gallery_data', []);
        const cloudGalMedia = Array.isArray(latestCloudGaleriMedia) ? latestCloudGaleriMedia : [];
        incomingData.forEach((g, idx) => {
          if (!g || g.image) return;
          const cm = cloudGalMedia.find(m => m && m.image && ((m.id && g.id && m.id === g.id) || (m.title && g.title && m.title === g.title) || m.index === idx));
          if (cm) { g.image = cm.image; return; }
          const lg = localGal.find((x, i) => (x && g.id && x.id === g.id) || (x && g.title && x.title === g.title) || i === idx);
          if (lg && lg.image) g.image = lg.image;
        });
      }
      if (cloudKey === 'articles' && Array.isArray(incomingData)) {
        const delA = getDeletedArticleIds();
        incomingData = incomingData.filter(a => a && (!a.id || !delA.includes(a.id)));
        const localArt = safeLocalParse('pondok_articles_data', []);
        const cloudArtMedia = Array.isArray(latestCloudArtikelMedia) ? latestCloudArtikelMedia : [];
        incomingData.forEach((a, idx) => {
          if (!a || a.image) return;
          const cm = cloudArtMedia.find(m => m && m.image && ((m.id && a.id && m.id === a.id) || (m.title && a.title && m.title === a.title) || m.index === idx));
          if (cm) { a.image = cm.image; return; }
          const la = localArt.find((x, i) => (x && a.id && x.id === a.id) || (x && a.title && x.title === a.title) || i === idx);
          if (la && la.image) a.image = la.image;
        });
      }

      const cloudRaw = JSON.stringify(incomingData);
      if (localRaw !== cloudRaw) {
        const isCloudEmpty = Array.isArray(incomingData) ? incomingData.length === 0 : (incomingData && typeof incomingData === 'object' && Object.keys(incomingData).length === 0);
        const hasLocalPopulated = localRaw && localRaw !== '[]' && localRaw !== '{}' && localRaw !== 'null';
        if (isCloudEmpty && hasLocalPopulated && cloudKey !== 'articles' && cloudKey !== 'gallery') continue;
        safeLocalWrite(localKey, incomingData);
        hasChanges = true;
      }
    }
    if (hasChanges) schedulePageUIRefresh();
  } catch (err) {
    console.error('Error menerapkan data cloud v1 ke lokal:', err);
  } finally {
    isApplyingCloudUpdate = false;
  }
}

function startV1FallbackListeners() {
  if (!cloudDb) return;
  stopV1Listeners();
  activeSchemaVersion = 1;

  v1Unsubs.push(
    cloudDb.collection(CLOUD_COLLECTION).doc(CLOUD_DOC_ID).onSnapshot((doc) => {
      if (isSyncingToCloud || activeSchemaVersion === 2) return;
      if (doc.exists) {
        applyCloudDataToLocal(doc.data());
        updateSyncStatusBadge('online', 'Tersinkron Cloud (v1)');
      } else {
        updateSyncStatusBadge('online', 'Terhubung Cloud');
      }
    }, (error) => {
      console.warn('Firestore v1 snapshot notice:', error);
      updateSyncStatusBadge('offline', 'Koneksi Cloud Terputus');
    })
  );
  v1Unsubs.push(cloudDb.collection(CLOUD_COLLECTION).doc('media').onSnapshot(d => { if (d.exists && activeSchemaVersion !== 2) applyMediaToLocal(d.data()); }, () => {}));
  v1Unsubs.push(cloudDb.collection(CLOUD_COLLECTION).doc('media_profil').onSnapshot(d => { if (d.exists && activeSchemaVersion !== 2) applyProfilMediaToLocal(d.data()); }, () => {}));
  v1Unsubs.push(cloudDb.collection(CLOUD_COLLECTION).doc('media_fasilitas').onSnapshot(d => { if (d.exists && activeSchemaVersion !== 2) applyFasilitasMediaToLocal(d.data()); }, () => {}));
  v1Unsubs.push(cloudDb.collection(CLOUD_COLLECTION).doc('brosur_sekolah').onSnapshot(d => { if (d.exists && activeSchemaVersion !== 2) applyBrosurSekolahToLocal(d.data()); }, () => {}));
  v1Unsubs.push(cloudDb.collection(CLOUD_COLLECTION).doc('brosur_sekolah_index').onSnapshot(async (idxDoc) => {
    if (!idxDoc.exists || activeSchemaVersion === 2 || isSyncingToCloud) return;
    const docIds = idxDoc.data()?.docIds;
    if (!Array.isArray(docIds) || docIds.length === 0) return;
    try {
      const snaps = await Promise.all(docIds.map(id => cloudDb.collection(CLOUD_COLLECTION).doc(id).get().catch(() => null)));
      const brosurList = snaps.filter(s => s && s.exists).map(s => s.data());
      if (brosurList.length > 0) applyBrosurSekolahToLocal({ brosurList });
    } catch (e) {}
  }, () => {}));
  v1Unsubs.push(cloudDb.collection(CLOUD_COLLECTION).doc('pondok_brosur_1').onSnapshot(d => { if (d.exists && activeSchemaVersion !== 2) applyBrosurPondokToLocal(d.data(), undefined); }, () => {}));
  v1Unsubs.push(cloudDb.collection(CLOUD_COLLECTION).doc('pondok_brosur_2').onSnapshot(d => { if (d.exists && activeSchemaVersion !== 2) applyBrosurPondokToLocal(undefined, d.data()); }, () => {}));
  v1Unsubs.push(cloudDb.collection(CLOUD_COLLECTION).doc('media_galeri').onSnapshot(d => { hasLoadedGaleriMediaSnapshot = true; if (d.exists && activeSchemaVersion !== 2) applyGaleriMediaToLocal(d.data()); }, () => {}));
  v1Unsubs.push(cloudDb.collection(CLOUD_COLLECTION).doc('media_artikel').onSnapshot(d => { hasLoadedArtikelMediaSnapshot = true; if (d.exists && activeSchemaVersion !== 2) applyArtikelMediaToLocal(d.data()); }, () => {}));
}

// ================= MIGRASI OTOMATIS V1 -> V2 (TANPA KEHILANGAN DATA) =================
async function migrateV1ToV2IfNeeded() {
  if (!cloudDb || !isPengurusFirebaseUser() || isMigratingToV2 || activeSchemaVersion === 2) return;
  isMigratingToV2 = true;
  try {
    // 1. Cek apakah sitahfidz_meta/schema sudah v2
    let metaSnap = null;
    try {
      metaSnap = await cloudDb.collection(META_COLLECTION).doc(META_SCHEMA_DOC).get();
    } catch (permErr) {
      // Rules v2 belum di-publish di Firebase Console -> tetap berjalan aman di v1
      console.info('[CloudSync] Firestore Rules v2 belum aktif di Firebase Console, tetap berjalan di v1.');
      return;
    }

    if (metaSnap && metaSnap.exists && metaSnap.data() && metaSnap.data().version === 2) {
      startV2Listeners();
      return;
    }

    // 2. Tarik seluruh data v1 terbaru dari Firestore agar migrasi 100% utuh
    updateSyncStatusBadge('syncing', 'Migrasi ke Cloud v2...');
    const [mainDoc, mediaDoc, profilDoc, facDoc, brosurDoc, brosurIdxDoc, pondokB1Doc, pondokB2Doc, galDoc, artDoc] = await Promise.all([
      cloudDb.collection(CLOUD_COLLECTION).doc(CLOUD_DOC_ID).get().catch(() => null),
      cloudDb.collection(CLOUD_COLLECTION).doc('media').get().catch(() => null),
      cloudDb.collection(CLOUD_COLLECTION).doc('media_profil').get().catch(() => null),
      cloudDb.collection(CLOUD_COLLECTION).doc('media_fasilitas').get().catch(() => null),
      cloudDb.collection(CLOUD_COLLECTION).doc('brosur_sekolah').get().catch(() => null),
      cloudDb.collection(CLOUD_COLLECTION).doc('brosur_sekolah_index').get().catch(() => null),
      cloudDb.collection(CLOUD_COLLECTION).doc('pondok_brosur_1').get().catch(() => null),
      cloudDb.collection(CLOUD_COLLECTION).doc('pondok_brosur_2').get().catch(() => null),
      cloudDb.collection(CLOUD_COLLECTION).doc('media_galeri').get().catch(() => null),
      cloudDb.collection(CLOUD_COLLECTION).doc('media_artikel').get().catch(() => null)
    ]);

    if (galDoc && galDoc.exists) latestCloudGaleriMedia = galDoc.data()?.galleryMedia || [];
    if (artDoc && artDoc.exists) latestCloudArtikelMedia = artDoc.data()?.articleMedia || [];
    if (mainDoc && mainDoc.exists) applyCloudDataToLocal(mainDoc.data());
    if (mediaDoc && mediaDoc.exists) applyMediaToLocal(mediaDoc.data());
    if (profilDoc && profilDoc.exists) applyProfilMediaToLocal(profilDoc.data());
    if (facDoc && facDoc.exists) applyFasilitasMediaToLocal(facDoc.data());
    if (brosurDoc && brosurDoc.exists) applyBrosurSekolahToLocal(brosurDoc.data());
    if (brosurIdxDoc && brosurIdxDoc.exists && Array.isArray(brosurIdxDoc.data()?.docIds)) {
      const snaps = await Promise.all(brosurIdxDoc.data().docIds.map(id => cloudDb.collection(CLOUD_COLLECTION).doc(id).get().catch(() => null)));
      const extraBrosur = snaps.filter(s => s && s.exists).map(s => s.data());
      if (extraBrosur.length > 0) applyBrosurSekolahToLocal({ brosurList: extraBrosur });
    }
    if ((pondokB1Doc && pondokB1Doc.exists) || (pondokB2Doc && pondokB2Doc.exists)) {
      applyBrosurPondokToLocal(pondokB1Doc?.exists ? pondokB1Doc.data() : undefined, pondokB2Doc?.exists ? pondokB2Doc.data() : undefined);
    }
    if (galDoc && galDoc.exists) applyGaleriMediaToLocal(galDoc.data());
    if (artDoc && artDoc.exists) applyArtikelMediaToLocal(artDoc.data());

    // 3. Tulis seluruh data yang sudah digabung ke koleksi Storage v2
    v2PushedHashes.clear();
    await pushLocalToCloudV2Internal(true);

    // 4. Tandai skema v2 resmi aktif di sitahfidz_meta/schema
    const u = getFirebaseAuthUser();
    await cloudDb.collection(META_COLLECTION).doc(META_SCHEMA_DOC).set({
      version: 2,
      migratedAt: firebase.firestore.FieldValue.serverTimestamp(),
      migratedBy: (u && u.email) ? u.email : 'admin',
      source: 'v1_auto_migration'
    }, { merge: true });

    startV2Listeners();
    if (typeof showToast === 'function') {
      showToast('✅ Penyimpanan Cloud berhasil ditingkatkan ke Storage v2 (bebas batas 1 MB & anti-timpa)!', 'success');
    }
  } catch (err) {
    console.warn('[CloudSync] Migrasi v2 tertunda (akan dicoba ulang setelah Rules v2 aktif):', err?.code || err);
  } finally {
    isMigratingToV2 = false;
  }
}

// ================= PUSH KE CLOUD V2 (DIRTY-HASH DIFFING PER MODUL/BULAN/ITEM) =================
function getLiveArray(localKey, appStateProp = null, ustadzStateProp = null) {
  if (appStateProp && typeof AppState !== 'undefined' && Array.isArray(AppState[appStateProp])) {
    return AppState[appStateProp];
  }
  if (ustadzStateProp && typeof UstadzState !== 'undefined' && Array.isArray(UstadzState[ustadzStateProp])) {
    return UstadzState[ustadzStateProp];
  }
  const parsed = safeLocalParse(localKey, []);
  return Array.isArray(parsed) ? parsed : [];
}

async function writeIfChanged(docRef, hashKey, dataObj, forceAll = false) {
  // Bersihkan seluruh properti undefined secara mendalam agar Firebase Firestore tidak pernah menolak .set()
  const serialized = JSON.stringify(dataObj);
  const hash = fastHashStr(serialized);
  if (!forceAll && v2PushedHashes.get(hashKey) === hash) return false;
  const cleanData = JSON.parse(serialized);
  await docRef.set({
    ...cleanData,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  }, { merge: false });
  v2PushedHashes.set(hashKey, hash);
  return true;
}

async function syncShardedByMonth(colName, knownSetKey, items, forceAll = false) {
  const buckets = new Map();
  (Array.isArray(items) ? items : []).forEach(it => {
    if (!it) return;
    const mk = getMonthKeyFromItem(it);
    if (!buckets.has(mk)) buckets.set(mk, []);
    buckets.get(mk).push(it);
  });

  const ops = [];
  for (const [monthKey, arr] of buckets.entries()) {
    const docRef = cloudDb.collection(colName).doc(monthKey);
    ops.push(writeIfChanged(docRef, `${colName}/${monthKey}`, { month: monthKey, items: arr }, forceAll));
  }

  // Hapus bulan yang sebelumnya ada di cloud tapi sekarang kosong semua
  const prevIds = v2KnownDocIds[knownSetKey] || new Set();
  for (const oldId of prevIds) {
    if (!buckets.has(oldId)) {
      ops.push(
        cloudDb.collection(colName).doc(oldId).delete().then(() => {
          v2PushedHashes.delete(`${colName}/${oldId}`);
        }).catch(() => {})
      );
    }
  }
  v2KnownDocIds[knownSetKey] = new Set(buckets.keys());
  await Promise.all(ops);
}

async function syncShardedByChunk(colName, knownSetKey, items, chunkSize, forceAll = false) {
  const arr = Array.isArray(items) ? items : [];
  const nextIds = new Set();
  const ops = [];

  for (let i = 0; i < arr.length; i += chunkSize) {
    const chunkIdx = Math.floor(i / chunkSize);
    const chunkId = 'chunk_' + String(chunkIdx).padStart(3, '0');
    nextIds.add(chunkId);
    const slice = arr.slice(i, i + chunkSize);
    ops.push(writeIfChanged(
      cloudDb.collection(colName).doc(chunkId),
      `${colName}/${chunkId}`,
      { chunkIndex: chunkIdx, items: slice },
      forceAll
    ));
  }

  // Jika array santri kosong sama sekali, bersihkan chunk lama
  const prevIds = v2KnownDocIds[knownSetKey] || new Set();
  for (const oldId of prevIds) {
    if (!nextIds.has(oldId)) {
      ops.push(
        cloudDb.collection(colName).doc(oldId).delete().then(() => {
          v2PushedHashes.delete(`${colName}/${oldId}`);
        }).catch(() => {})
      );
    }
  }
  v2KnownDocIds[knownSetKey] = nextIds;
  await Promise.all(ops);
}

async function syncPerItemCollection(colName, knownSetKey, items, idPrefix, forceAll = false) {
  const arr = Array.isArray(items) ? items : [];
  const nextIds = new Set();
  const ops = [];

  arr.forEach((item, idx) => {
    if (!item || typeof item !== 'object') return;
    const docId = makeSafeDocId(item.id || `${idPrefix}_${idx}`, idPrefix);
    nextIds.add(docId);
    const payload = { ...item, id: item.id || docId, _order: idx };
    ops.push(writeIfChanged(
      cloudDb.collection(colName).doc(docId),
      `${colName}/${docId}`,
      payload,
      forceAll
    ));
  });

  const prevIds = v2KnownDocIds[knownSetKey] || new Set();
  for (const oldId of prevIds) {
    if (!nextIds.has(oldId)) {
      ops.push(
        cloudDb.collection(colName).doc(oldId).delete().then(() => {
          v2PushedHashes.delete(`${colName}/${oldId}`);
        }).catch(() => {})
      );
    }
  }
  v2KnownDocIds[knownSetKey] = nextIds;
  await Promise.all(ops);
}

async function pushLocalToCloudV2Internal(forceAll = false) {
  const isPengurus = isPengurusFirebaseUser();
  const deletedSantriIds = getDeletedSantriIds();
  const cleanSantriList = getLiveArray('sitahfidz_santri', 'santri', 'santri')
    .filter(s => s && s.id && !deletedSantriIds.includes(s.id));

  const setoranList = getLiveArray('sitahfidz_setoran', 'setoran', 'setoran');
  const absensiList = getLiveArray('sitahfidz_absensi', 'absensi', 'absensi');
  const absensiUstadzList = getLiveArray('sitahfidz_absensi_ustadz', 'absensiUstadz', null)
    .filter(r => r && r.id && !isDummyAbsUstadzRecord(r));

  // Tugas yang boleh dijalankan baik oleh Pengurus maupun Akun PIN Asatidz
  const tasks = [
    syncShardedByChunk(V2_COLS.SANTRI, 'santri', cleanSantriList, SANTRI_CHUNK_SIZE, forceAll),
    syncShardedByMonth(V2_COLS.SETORAN, 'setoran', setoranList, forceAll),
    syncShardedByMonth(V2_COLS.ABSENSI, 'absensi', absensiList, forceAll),
    syncShardedByMonth(V2_COLS.ABSENSI_USTADZ, 'absensiUstadz', absensiUstadzList, forceAll)
  ];

  // Tugas khusus Pengurus & Admin (tidak boleh ditulis oleh akun PIN Asatidz)
  if (isPengurus) {
    const storedSettings = safeLocalParse('sitahfidz_settings', {});
    const rawSettings = (typeof AppState !== 'undefined' && AppState.settings && typeof AppState.settings === 'object')
      ? { ...storedSettings, ...AppState.settings }
      : storedSettings;

    const sanitizedAccounts = sanitizePengurusAccounts(rawSettings.pengurusAccounts);
    const lightSettings = { ...rawSettings };
    SENSITIVE_SETTING_KEYS.forEach(k => { delete lightSettings[k]; });

    const brandMedia = {};
    ['logoPondok', 'heroBannerPhoto', 'fotoPengasuh'].forEach(k => {
      if (rawSettings[k] && typeof rawSettings[k] === 'string' && rawSettings[k].startsWith('data:')) {
        brandMedia[k] = rawSettings[k];
        lightSettings[k] = '';
      }
    });

    const rawWebsiteContent = safeLocalParse('sitahfidz_website_content', {});
    const lightWebsiteContent = { ...rawWebsiteContent };
    const profilMedia = {};
    let hasProfilMedia = false;
    PROFIL_MEDIA_KEYS.forEach(k => {
      const val = rawWebsiteContent[k];
      if (typeof val === 'string') {
        if (val.startsWith('data:')) {
          profilMedia[k] = val;
          lightWebsiteContent[k] = '';
          hasProfilMedia = true;
        } else if (val === '') {
          profilMedia[k] = '';
        }
      }
    });

    const rawWebFacilities = safeLocalParse('sitahfidz_web_facilities', []);
    const lightWebFacilities = (Array.isArray(rawWebFacilities) ? rawWebFacilities : []).map(f => ({
      ...f,
      image: (f && f.image && String(f.image).startsWith('data:')) ? '' : (f?.image || '')
    }));

    const rawSekolahFormal = safeLocalParse('sitahfidz_sekolah_formal', []);
    const cleanSekolahFormal = (Array.isArray(rawSekolahFormal) ? rawSekolahFormal : []).map(s => ({
      ...s,
      image: '',
      brosurImage: '',
      brosurImage2: ''
    }));

    const deletedArtIds = getDeletedArticleIds();
    const deletedGalIds = getDeletedGalleryIds();
    const rawArticles = safeLocalParse('pondok_articles_data', []).filter(a => a && (!a.id || !deletedArtIds.includes(a.id)));
    const rawGallery = safeLocalParse('pondok_gallery_data', []).filter(g => g && (!g.id || !deletedGalIds.includes(g.id)));

    const rawPsbList = getLiveArray('psb_pendaftar_list', 'psbPendaftar', null);
    const lightPsbList = rawPsbList.map(p => ({
      ...p,
      fotoSantri: (p && p.fotoSantri && String(p.fotoSantri).startsWith('data:')) ? 'ada' : (p?.fotoSantri || ''),
      fotoKK: (p && p.fotoKK && String(p.fotoKK).startsWith('data:')) ? 'ada' : (p?.fotoKK || ''),
      fotoKTP: (p && p.fotoKTP && String(p.fotoKTP).startsWith('data:')) ? 'ada' : (p?.fotoKTP || ''),
      fotoKtpIbu: (p && p.fotoKtpIbu && String(p.fotoKtpIbu).startsWith('data:')) ? 'ada' : (p?.fotoKtpIbu || ''),
      fotoAkta: (p && p.fotoAkta && String(p.fotoAkta).startsWith('data:')) ? 'ada' : (p?.fotoAkta || '')
    }));

    // Config docs
    tasks.push(writeIfChanged(
      cloudDb.collection(V2_COLS.CONFIG).doc('settings'),
      `${V2_COLS.CONFIG}/settings`,
      { settings: lightSettings },
      forceAll
    ));
    tasks.push(writeIfChanged(
      cloudDb.collection(V2_COLS.CONFIG).doc('website'),
      `${V2_COLS.CONFIG}/website`,
      {
        websiteContent: lightWebsiteContent,
        webFacilities: lightWebFacilities,
        sekolahFormal: cleanSekolahFormal,
        ekstrakurikuler: safeLocalParse('sitahfidz_ekstrakurikuler', []),
        biaya: safeLocalParse('sitahfidz_web_biaya', []),
        rekening: safeLocalParse('sitahfidz_web_rekening', [])
      },
      forceAll
    ));
    tasks.push(writeIfChanged(
      cloudDb.collection(V2_COLS.CONFIG).doc('ustadz'),
      `${V2_COLS.CONFIG}/ustadz`,
      {
        ustadz: getLiveArray('sitahfidz_ustadz', 'ustadz', 'ustadz'),
        deletedSantriIds,
        deletedArticleIds: deletedArtIds,
        deletedGalleryIds: deletedGalIds
      },
      forceAll
    ));

    // Modul Pendidikan / Keamanan / Ubudiyah (sharded per bulan)
    tasks.push(syncShardedByMonth(V2_COLS.UJIAN, 'ujian', getLiveArray('sitahfidz_ujian_semester', 'ujianSemester', null), forceAll));
    tasks.push(syncShardedByMonth(V2_COLS.PELANGGARAN, 'pelanggaran', getLiveArray('sitahfidz_pelanggaran', 'pelanggaran', null), forceAll));
    tasks.push(syncShardedByMonth(V2_COLS.PERIZINAN, 'perizinan', getLiveArray('sitahfidz_perizinan', 'perizinan', null), forceAll));
    tasks.push(syncShardedByMonth(V2_COLS.UBUDIYAH_JAMAAH, 'ubudiyahJamaah', getLiveArray('sitahfidz_ubudiyah_jamaah', 'ubudiyahJamaah', null), forceAll));
    tasks.push(syncShardedByMonth(V2_COLS.UBUDIYAH_EKSKUL, 'ubudiyahEkskul', getLiveArray('sitahfidz_ubudiyah_ekskul', 'ubudiyahEkskul', null), forceAll));

    // Artikel & Galeri (1 doc per item + foto sampul/galeri langsung di dalam doc item tersebut)
    tasks.push(syncPerItemCollection(V2_COLS.ARTICLES, 'articles', rawArticles, 'art', forceAll));
    tasks.push(syncPerItemCollection(V2_COLS.GALLERY, 'gallery', rawGallery, 'gal', forceAll));

    // Media terpisah (brand, profil, 1 doc per fasilitas, 1 doc per brosur sekolah)
    if (Object.keys(brandMedia).length > 0) {
      tasks.push(writeIfChanged(cloudDb.collection(V2_COLS.MEDIA).doc('brand'), `${V2_COLS.MEDIA}/brand`, brandMedia, forceAll));
    }
    if (hasProfilMedia) {
      tasks.push(writeIfChanged(cloudDb.collection(V2_COLS.MEDIA).doc('profil'), `${V2_COLS.MEDIA}/profil`, profilMedia, forceAll));
    }
    (Array.isArray(rawWebFacilities) ? rawWebFacilities : []).forEach((f, idx) => {
      if (f && f.image && String(f.image).startsWith('data:')) {
        const docId = 'fac_' + makeSafeDocId(f.id || idx, 'fac');
        v2KnownDocIds.facMedia.add(docId);
        tasks.push(writeIfChanged(
          cloudDb.collection(V2_COLS.MEDIA).doc(docId),
          `${V2_COLS.MEDIA}/${docId}`,
          { id: f.id || `fac_${idx}`, title: f.title || '', index: idx, image: f.image },
          forceAll
        ));
      }
    });
    (Array.isArray(rawSekolahFormal) ? rawSekolahFormal : []).forEach((s, idx) => {
      const safeSchoolId = makeSafeDocId(s?.id || idx, 'sch');
      if (s && s.brosurImage && String(s.brosurImage).startsWith('data:')) {
        const docId = 'brosur_' + safeSchoolId;
        v2KnownDocIds.brosurMedia.add(docId);
        tasks.push(writeIfChanged(
          cloudDb.collection(V2_COLS.MEDIA).doc(docId),
          `${V2_COLS.MEDIA}/${docId}`,
          { id: s.id || `sekolah_${idx}`, name: s.name || '', index: idx, brosurImage: s.brosurImage },
          forceAll
        ));
      } else if (s && v2KnownDocIds.brosurMedia.has('brosur_' + safeSchoolId)) {
        const docId = 'brosur_' + safeSchoolId;
        tasks.push(writeIfChanged(
          cloudDb.collection(V2_COLS.MEDIA).doc(docId),
          `${V2_COLS.MEDIA}/${docId}`,
          { id: s.id || `sekolah_${idx}`, name: s.name || '', index: idx, brosurImage: '' },
          forceAll
        ));
      }

      if (s && s.brosurImage2 && String(s.brosurImage2).startsWith('data:')) {
        const docId2 = 'brosur_p2_' + safeSchoolId;
        v2KnownDocIds.brosurMedia.add(docId2);
        tasks.push(writeIfChanged(
          cloudDb.collection(V2_COLS.MEDIA).doc(docId2),
          `${V2_COLS.MEDIA}/${docId2}`,
          { id: s.id || `sekolah_${idx}`, name: s.name || '', index: idx, brosurImage2: s.brosurImage2 },
          forceAll
        ));
      } else if (s && v2KnownDocIds.brosurMedia.has('brosur_p2_' + safeSchoolId)) {
        const docId2 = 'brosur_p2_' + safeSchoolId;
        tasks.push(writeIfChanged(
          cloudDb.collection(V2_COLS.MEDIA).doc(docId2),
          `${V2_COLS.MEDIA}/${docId2}`,
          { id: s.id || `sekolah_${idx}`, name: s.name || '', index: idx, brosurImage2: '' },
          forceAll
        ));
      }
    });

    // Brosur Resmi Pondok (Halaman 1 & 2, masing-masing 1 dokumen terpisah agar aman batas 1 MB)
    const rawBrosurPondok = safeLocalParse('sitahfidz_brosur_pondok', null);
    if (rawBrosurPondok && typeof rawBrosurPondok === 'object') {
      tasks.push(writeIfChanged(
        cloudDb.collection(V2_COLS.MEDIA).doc('pondok_brosur_1'),
        `${V2_COLS.MEDIA}/pondok_brosur_1`,
        {
          page: 1,
          data: rawBrosurPondok.page1 || '',
          name: rawBrosurPondok.page1Name || '',
          type: rawBrosurPondok.page1Type || ''
        },
        forceAll
      ));
      tasks.push(writeIfChanged(
        cloudDb.collection(V2_COLS.MEDIA).doc('pondok_brosur_2'),
        `${V2_COLS.MEDIA}/pondok_brosur_2`,
        {
          page: 2,
          data: rawBrosurPondok.page2 || '',
          name: rawBrosurPondok.page2Name || '',
          type: rawBrosurPondok.page2Type || ''
        },
        forceAll
      ));
    }

    // Data Privat (PSB & Auth Config)
    tasks.push(writeIfChanged(
      cloudDb.collection(PRIVATE_COLLECTION).doc(PRIVATE_PSB_DOC),
      `${PRIVATE_COLLECTION}/${PRIVATE_PSB_DOC}`,
      { psbPendaftar: lightPsbList },
      forceAll
    ));
    if (sanitizedAccounts.length > 0 || rawSettings.rolePermissions) {
      const privAuthObj = { isPinProtected: rawSettings.isPinProtected !== false };
      if (sanitizedAccounts.length > 0) privAuthObj.pengurusAccounts = sanitizedAccounts;
      if (rawSettings.rolePermissions) privAuthObj.rolePermissions = rawSettings.rolePermissions;
      tasks.push(writeIfChanged(
        cloudDb.collection(PRIVATE_COLLECTION).doc(PRIVATE_AUTH_DOC),
        `${PRIVATE_COLLECTION}/${PRIVATE_AUTH_DOC}`,
        privAuthObj,
        forceAll
      ));
    }
  }

  const results = await Promise.allSettled(tasks);
  const failed = results.filter(r => r.status === 'rejected');
  if (failed.length > 0) {
    console.warn(`[CloudSync v2] ${failed.length} modul gagal tersimpan:`, failed.map(f => f.reason?.message || f.reason));
    throw failed[0].reason || new Error('Sebagian data gagal disimpan ke Cloud.');
  }
}

// ================= SIMPAN LANGSUNG & TERVERIFIKASI (SEKOLAH FORMAL & BROSUR PONDOK — DUAL V1 & V2) =================
async function saveFormalSchoolsToCloudNow(schools) {
  safeLocalWrite('sitahfidz_sekolah_formal', schools);
  if (!cloudDb || !isFirebaseInitialized) {
    return { ok: false, error: 'Database Cloud belum siap.' };
  }
  if (!isPengurusFirebaseUser()) {
    return { ok: false, error: 'Sesi login Pengurus belum aktif di Firebase Auth. Silakan logout lalu login ulang.' };
  }
  isSyncingToCloud = true;
  updateSyncStatusBadge('syncing', 'Menyimpan Sekolah & Brosur...');
  try {
    const cleanSekolah = (Array.isArray(schools) ? schools : []).map(s => ({
      ...s,
      image: '',
      brosurImage: '',
      brosurImage2: ''
    }));

    const ops = [];

    if (activeSchemaVersion === 2) {
      ops.push(
        cloudDb.collection(V2_COLS.CONFIG).doc('website').set({
          sekolahFormal: cleanSekolah,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true })
      );

      (Array.isArray(schools) ? schools : []).forEach((s, idx) => {
        if (!s) return;
        const safeSchoolId = makeSafeDocId(s.id || idx, 'sch');
        const docId1 = 'brosur_' + safeSchoolId;
        const docId2 = 'brosur_p2_' + safeSchoolId;

        if (s.brosurImage && String(s.brosurImage).startsWith('data:')) {
          v2KnownDocIds.brosurMedia.add(docId1);
          ops.push(writeIfChanged(
            cloudDb.collection(V2_COLS.MEDIA).doc(docId1),
            `${V2_COLS.MEDIA}/${docId1}`,
            { id: s.id || `sekolah_${idx}`, name: s.name || '', index: idx, brosurImage: s.brosurImage },
            false
          ));
        } else if (v2KnownDocIds.brosurMedia.has(docId1)) {
          ops.push(writeIfChanged(
            cloudDb.collection(V2_COLS.MEDIA).doc(docId1),
            `${V2_COLS.MEDIA}/${docId1}`,
            { id: s.id || `sekolah_${idx}`, name: s.name || '', index: idx, brosurImage: '' },
            false
          ));
        }

        if (s.brosurImage2 && String(s.brosurImage2).startsWith('data:')) {
          v2KnownDocIds.brosurMedia.add(docId2);
          ops.push(writeIfChanged(
            cloudDb.collection(V2_COLS.MEDIA).doc(docId2),
            `${V2_COLS.MEDIA}/${docId2}`,
            { id: s.id || `sekolah_${idx}`, name: s.name || '', index: idx, brosurImage2: s.brosurImage2 },
            false
          ));
        } else if (v2KnownDocIds.brosurMedia.has(docId2)) {
          ops.push(writeIfChanged(
            cloudDb.collection(V2_COLS.MEDIA).doc(docId2),
            `${V2_COLS.MEDIA}/${docId2}`,
            { id: s.id || `sekolah_${idx}`, name: s.name || '', index: idx, brosurImage2: '' },
            false
          ));
        }
      });
    } else {
      // Mode v1 (Firebase Rules aktif saat ini: sitahfidz_data/{docId})
      // Simpan teks sekolah (termasuk nomor HP!) ke sitahfidz_data/main, dan tiap lembar brosur ke dokumen terpisah agar bebas batas 1 MB!
      ops.push(
        cloudDb.collection(CLOUD_COLLECTION).doc(CLOUD_DOC_ID).set({
          sekolahFormal: cleanSekolah,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true })
      );

      const indexDocIds = [];
      (Array.isArray(schools) ? schools : []).forEach((s, idx) => {
        if (!s) return;
        const safeSchoolId = makeSafeDocId(s.id || idx, 'sch');
        const docId1 = 'brosur_s_' + safeSchoolId;
        const docId2 = 'brosur_s2_' + safeSchoolId;

        if (s.brosurImage && String(s.brosurImage).startsWith('data:')) {
          indexDocIds.push(docId1);
          ops.push(writeIfChanged(
            cloudDb.collection(CLOUD_COLLECTION).doc(docId1),
            `${CLOUD_COLLECTION}/${docId1}`,
            { id: s.id || `sekolah_${idx}`, name: s.name || '', index: idx, brosurImage: s.brosurImage },
            false
          ));
        } else if (v2PushedHashes.has(`${CLOUD_COLLECTION}/${docId1}`)) {
          indexDocIds.push(docId1);
          ops.push(writeIfChanged(
            cloudDb.collection(CLOUD_COLLECTION).doc(docId1),
            `${CLOUD_COLLECTION}/${docId1}`,
            { id: s.id || `sekolah_${idx}`, name: s.name || '', index: idx, brosurImage: '' },
            false
          ));
        }

        if (s.brosurImage2 && String(s.brosurImage2).startsWith('data:')) {
          indexDocIds.push(docId2);
          ops.push(writeIfChanged(
            cloudDb.collection(CLOUD_COLLECTION).doc(docId2),
            `${CLOUD_COLLECTION}/${docId2}`,
            { id: s.id || `sekolah_${idx}`, name: s.name || '', index: idx, brosurImage2: s.brosurImage2 },
            false
          ));
        } else if (v2PushedHashes.has(`${CLOUD_COLLECTION}/${docId2}`)) {
          indexDocIds.push(docId2);
          ops.push(writeIfChanged(
            cloudDb.collection(CLOUD_COLLECTION).doc(docId2),
            `${CLOUD_COLLECTION}/${docId2}`,
            { id: s.id || `sekolah_${idx}`, name: s.name || '', index: idx, brosurImage2: '' },
            false
          ));
        }
      });

      ops.push(
        cloudDb.collection(CLOUD_COLLECTION).doc('brosur_sekolah_index').set({
          docIds: indexDocIds,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: false })
      );
    }

    const settled = await Promise.allSettled(ops);
    const failed = settled.filter(r => r.status === 'rejected');
    if (failed.length > 0) {
      const msg = failed[0].reason?.message || String(failed[0].reason);
      console.error('[CloudSync] Gagal simpan sekolah formal:', msg);
      updateSyncStatusBadge('offline', 'Gagal Simpan Cloud');
      return { ok: false, error: msg };
    }
    updateSyncStatusBadge('online', activeSchemaVersion === 2 ? 'Tersinkron Cloud v2' : 'Tersinkron Cloud (v1)');
    return { ok: true };
  } catch (err) {
    console.error('[CloudSync] saveFormalSchoolsToCloudNow error:', err);
    updateSyncStatusBadge('offline', 'Gagal Simpan Cloud');
    return { ok: false, error: err?.message || String(err) };
  } finally {
    setTimeout(() => { isSyncingToCloud = false; }, 900);
  }
}

async function saveBrosurPondokToCloudNow(brosurObj) {
  safeLocalWrite('sitahfidz_brosur_pondok', brosurObj);
  if (!cloudDb || !isFirebaseInitialized) return { ok: false, error: 'Database Cloud belum siap.' };
  if (!isPengurusFirebaseUser()) return { ok: false, error: 'Sesi login Pengurus belum aktif. Silakan login ulang.' };
  isSyncingToCloud = true;
  updateSyncStatusBadge('syncing', 'Menyimpan Brosur Pondok...');
  try {
    const colTarget = activeSchemaVersion === 2 ? V2_COLS.MEDIA : CLOUD_COLLECTION;
    await Promise.all([
      writeIfChanged(
        cloudDb.collection(colTarget).doc('pondok_brosur_1'),
        `${colTarget}/pondok_brosur_1`,
        { page: 1, data: brosurObj.page1 || '', name: brosurObj.page1Name || '', type: brosurObj.page1Type || '' },
        true
      ),
      writeIfChanged(
        cloudDb.collection(colTarget).doc('pondok_brosur_2'),
        `${colTarget}/pondok_brosur_2`,
        { page: 2, data: brosurObj.page2 || '', name: brosurObj.page2Name || '', type: brosurObj.page2Type || '' },
        true
      )
    ]);
    updateSyncStatusBadge('online', activeSchemaVersion === 2 ? 'Tersinkron Cloud v2' : 'Tersinkron Cloud (v1)');
    return { ok: true };
  } catch (err) {
    console.error('[CloudSync] saveBrosurPondokToCloudNow error:', err);
    updateSyncStatusBadge('offline', 'Gagal Simpan Cloud');
    return { ok: false, error: err?.message || String(err) };
  } finally {
    setTimeout(() => { isSyncingToCloud = false; }, 900);
  }
}

async function saveArticlesToCloudNow(articles) {
  safeLocalWrite('pondok_articles_data', articles);
  if (!cloudDb || !isFirebaseInitialized) return { ok: false, error: 'Database Cloud belum siap.' };
  if (!isPengurusFirebaseUser()) return { ok: false, error: 'Sesi login Pengurus/Penulis belum aktif di Firebase Auth. Silakan login ulang.' };
  isSyncingToCloud = true;
  updateSyncStatusBadge('syncing', 'Menyimpan Artikel...');
  try {
    if (activeSchemaVersion === 2) {
      await syncPerItemCollection(V2_COLS.ARTICLES, 'articles', Array.isArray(articles) ? articles : [], 'art', true);
    } else {
      await pushLocalToCloudV1Legacy();
    }
    updateSyncStatusBadge('online', activeSchemaVersion === 2 ? 'Tersinkron Cloud v2' : 'Tersinkron Cloud (v1)');
    return { ok: true };
  } catch (err) {
    console.error('[CloudSync] saveArticlesToCloudNow error:', err);
    updateSyncStatusBadge('offline', 'Gagal Simpan Artikel');
    return { ok: false, error: err?.message || String(err) };
  } finally {
    setTimeout(() => { isSyncingToCloud = false; }, 900);
  }
}

if (typeof window !== 'undefined') {
  window.saveFormalSchoolsToCloudNow = saveFormalSchoolsToCloudNow;
  window.saveBrosurPondokToCloudNow = saveBrosurPondokToCloudNow;
  window.saveArticlesToCloudNow = saveArticlesToCloudNow;
}

// ================= FALLBACK PUSH V1 (HANYA JIKA RULES V2 BELUM DI-PUBLISH) =================
async function pushLocalToCloudV1Legacy() {
  const storedSettings = safeLocalParse('sitahfidz_settings', {});
  const rawSettings = (typeof AppState !== 'undefined' && AppState.settings && typeof AppState.settings === 'object')
    ? { ...storedSettings, ...AppState.settings }
    : storedSettings;
  const lightSettings = { ...rawSettings };
  const sanitizedAccounts = sanitizePengurusAccounts(rawSettings.pengurusAccounts);
  SENSITIVE_SETTING_KEYS.forEach(k => { lightSettings[k] = firebase.firestore.FieldValue.delete(); });
  ['logoPondok', 'heroBannerPhoto', 'fotoPengasuh'].forEach(k => {
    if (rawSettings[k] && typeof rawSettings[k] === 'string' && rawSettings[k].startsWith('data:')) lightSettings[k] = '';
  });

  const deletedSantriIds = getDeletedSantriIds();
  const payload = {
    settings: lightSettings,
    santri: getLiveArray('sitahfidz_santri', 'santri', 'santri').filter(s => s && s.id && !deletedSantriIds.includes(s.id)),
    deletedSantriIds,
    setoran: getLiveArray('sitahfidz_setoran', 'setoran', 'setoran'),
    absensi: getLiveArray('sitahfidz_absensi', 'absensi', 'absensi'),
    ustadz: getLiveArray('sitahfidz_ustadz', 'ustadz', 'ustadz'),
    absensiUstadz: getLiveArray('sitahfidz_absensi_ustadz', 'absensiUstadz', null).filter(r => r && r.id && !isDummyAbsUstadzRecord(r)),
    ujianSemester: getLiveArray('sitahfidz_ujian_semester', 'ujianSemester', null),
    pelanggaran: getLiveArray('sitahfidz_pelanggaran', 'pelanggaran', null),
    perizinan: getLiveArray('sitahfidz_perizinan', 'perizinan', null),
    ubudiyahJamaah: getLiveArray('sitahfidz_ubudiyah_jamaah', 'ubudiyahJamaah', null),
    ubudiyahEkskul: getLiveArray('sitahfidz_ubudiyah_ekskul', 'ubudiyahEkskul', null),
    psbPendaftar: firebase.firestore.FieldValue.delete(),
    updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
    updatedDevice: navigator.userAgent.includes('Mobile') ? 'HP' : 'Laptop'
  };

  const promises = [];
  if (isPengurusFirebaseUser()) {
    const rawWc = safeLocalParse('sitahfidz_website_content', {});
    const lightWc = { ...rawWc };
    PROFIL_MEDIA_KEYS.forEach(k => { if (typeof lightWc[k] === 'string' && lightWc[k].startsWith('data:')) lightWc[k] = ''; });
    const rawFac = safeLocalParse('sitahfidz_web_facilities', []);
    const lightFac = (Array.isArray(rawFac) ? rawFac : []).map(f => ({ ...f, image: (f && f.image && String(f.image).startsWith('data:')) ? '' : (f?.image || '') }));
    const rawSch = safeLocalParse('sitahfidz_sekolah_formal', []);
    const lightSch = (Array.isArray(rawSch) ? rawSch : []).map(s => ({ ...s, image: '', brosurImage: '', brosurImage2: '' }));
    payload.websiteContent = lightWc;
    payload.webFacilities = lightFac;
    payload.sekolahFormal = lightSch;
    payload.ekstrakurikuler = safeLocalParse('sitahfidz_ekstrakurikuler', []);
    payload.biaya = safeLocalParse('sitahfidz_web_biaya', []);
    payload.rekening = safeLocalParse('sitahfidz_web_rekening', []);
    payload.deletedArticleIds = getDeletedArticleIds();
    payload.deletedGalleryIds = getDeletedGalleryIds();
    const rawArt = safeLocalParse('pondok_articles_data', []);
    payload.articles = (Array.isArray(rawArt) ? rawArt : []).map(a => ({ ...a, image: (a && a.image && String(a.image).startsWith('data:')) ? '' : (a?.image || '') }));
    const rawGal = safeLocalParse('pondok_gallery_data', []);
    payload.gallery = (Array.isArray(rawGal) ? rawGal : []).map(g => ({ ...g, image: (g && g.image && String(g.image).startsWith('data:')) ? '' : (g?.image || '') }));
  }

  promises.push(cloudDb.collection(CLOUD_COLLECTION).doc(CLOUD_DOC_ID).set(payload, { merge: true }));
  if (isPengurusFirebaseUser() && sanitizedAccounts.length > 0) {
    promises.push(cloudDb.collection(PRIVATE_COLLECTION).doc(PRIVATE_AUTH_DOC).set({
      pengurusAccounts: sanitizedAccounts,
      isPinProtected: rawSettings.isPinProtected !== false,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true }));
  }
  await Promise.allSettled(promises);
}

// ================= PUBLIC SYNC ENTRYPOINTS =================
function isSimulationDemoMode() {
  try {
    return Boolean(new URLSearchParams(window.location.search).get('demo'));
  } catch (e) {
    return false;
  }
}
window.isSimulationDemoMode = isSimulationDemoMode;

function pushLocalToCloud(force = false) {
  if (isSimulationDemoMode()) return;
  if (!cloudDb || !isFirebaseInitialized || isApplyingCloudUpdate || isMigratingToV2) return;
  if (!getFirebaseAuthUser()) {
    console.log('[CloudSync] Lewati unggah ke Cloud karena belum login Firebase Auth.');
    return;
  }
  clearTimeout(cloudDebounceTimer);

  const doPush = async () => {
    if (!getFirebaseAuthUser()) return;
    isSyncingToCloud = true;
    updateSyncStatusBadge('syncing', 'Menyimpan ke Cloud...');
    try {
      if (activeSchemaVersion === 2) {
        await pushLocalToCloudV2Internal(false);
        updateSyncStatusBadge('online', 'Tersinkron Cloud v2');
      } else {
        await pushLocalToCloudV1Legacy();
        updateSyncStatusBadge('online', 'Tersinkron Cloud (v1)');
      }
    } catch (err) {
      console.warn('Gagal menyimpan ke Cloud Firestore:', err);
      updateSyncStatusBadge('offline', 'Gagal Simpan Cloud');
    } finally {
      setTimeout(() => { isSyncingToCloud = false; }, 500);
    }
  };

  if (force) doPush();
  else cloudDebounceTimer = setTimeout(doPush, 900);
}

function paksaUnggahKeCloud() {
  if (isSimulationDemoMode()) {
    if (typeof showToast === 'function') showToast('Mode Simulasi aktif: Data contoh tidak dikirim ke Cloud Firestore.', 'info');
    return;
  }
  if (!cloudDb) {
    if (typeof showToast === 'function') showToast('Database Cloud belum terhubung! Periksa koneksi internet.', 'error');
    return;
  }
  if (!getFirebaseAuthUser()) {
    if (typeof showToast === 'function') showToast('Silakan login dengan akun pengurus/ustadz terlebih dahulu sebelum mengunggah ke Cloud.', 'warning');
    return;
  }
  v2PushedHashes.clear();
  if (activeSchemaVersion !== 2 && isPengurusFirebaseUser()) {
    migrateV1ToV2IfNeeded().then(() => {
      if (activeSchemaVersion !== 2) pushLocalToCloud(true);
    });
  } else {
    pushLocalToCloud(true);
  }
  if (typeof showToast === 'function') showToast('Sedang mengunggah seluruh data ke Cloud Firestore...', 'info');
}

function paksaTarikDariCloud() {
  if (isSimulationDemoMode()) {
    if (typeof showToast === 'function') showToast('Mode Simulasi aktif: Tidak menarik data asli dari Cloud.', 'info');
    return;
  }
  if (!cloudDb) {
    if (typeof showToast === 'function') showToast('Database Cloud belum terhubung! Periksa koneksi internet.', 'error');
    return;
  }
  updateSyncStatusBadge('syncing', 'Menarik data Cloud...');
  if (activeSchemaVersion === 2) {
    startV2Listeners();
    if (isPengurusFirebaseUser()) startPrivateCloudListeners();
    if (typeof showToast === 'function') showToast('Berhasil menyegarkan data terbaru dari Cloud Firestore v2!', 'success');
    return;
  }
  cloudDb.collection(CLOUD_COLLECTION).doc(CLOUD_DOC_ID).get()
    .then((doc) => {
      if (doc.exists) {
        applyCloudDataToLocal(doc.data());
        cloudDb.collection(CLOUD_COLLECTION).doc('media_galeri').get().then(d => { if (d.exists) applyGaleriMediaToLocal(d.data()); }).catch(() => {});
        cloudDb.collection(CLOUD_COLLECTION).doc('media_artikel').get().then(d => { if (d.exists) applyArtikelMediaToLocal(d.data()); }).catch(() => {});
        if (isPengurusFirebaseUser()) {
          cloudDb.collection(PRIVATE_COLLECTION).doc(PRIVATE_AUTH_DOC).get().then(d => { if (d.exists) applyPrivateAuthConfigToLocal(d.data()); }).catch(() => {});
          cloudDb.collection(PRIVATE_COLLECTION).doc(PRIVATE_PSB_DOC).get().then(d => {
            if (d.exists && Array.isArray(d.data().psbPendaftar)) mergePsbIntoLocal(d.data().psbPendaftar, true);
          }).catch(() => {});
        }
        updateSyncStatusBadge('online', 'Tersinkron Cloud (v1)');
        if (typeof showToast === 'function') showToast('Berhasil menarik data terbaru dari Cloud Firestore!', 'success');
      }
    })
    .catch((err) => {
      console.warn('Gagal menarik dari Cloud:', err);
      updateSyncStatusBadge('offline', 'Gagal Tarik Cloud');
      if (typeof showToast === 'function') showToast('Gagal menarik data Cloud: ' + err.message, 'error');
    });
}

// ================= INISIALISASI UTAMA =================
async function detectSchemaAndStartListeners() {
  if (!cloudDb) return;
  try {
    const metaSnap = await cloudDb.collection(META_COLLECTION).doc(META_SCHEMA_DOC).get();
    if (metaSnap && metaSnap.exists && metaSnap.data() && metaSnap.data().version === 2) {
      startV2Listeners();
      return;
    }
    // Belum v2: mulai fallback v1 dulu agar halaman langsung tampil, lalu migrasi otomatis bila Pengurus login
    startV1FallbackListeners();
    if (isPengurusFirebaseUser()) {
      setTimeout(() => migrateV1ToV2IfNeeded(), 1200);
    }
  } catch (err) {
    // Rules v2 belum di-publish -> fallback mulus ke v1 tanpa error
    startV1FallbackListeners();
  }
}

function initFirebaseSync() {
  if (isSimulationDemoMode()) {
    updateSyncStatusBadge('offline', 'Mode Simulasi (Aman)');
    return;
  }
  if (typeof firebase === 'undefined') {
    updateSyncStatusBadge('offline', 'Firebase Offline');
    return;
  }

  try {
    if (!firebase.apps || !firebase.apps.length) {
      firebase.initializeApp(FIREBASE_CONFIG);
    }
    cloudDb = firebase.firestore();
    try {
      cloudDb.enablePersistence({ synchronizeTabs: true }).catch((err) => {
        if (err && err.code !== 'failed-precondition' && err.code !== 'unimplemented') {
          console.warn('[CloudSync] Persistence notice:', err.code);
        }
      });
    } catch (e) {}
    cloudAuth = (typeof firebase.auth === 'function') ? firebase.auth() : null;
    isFirebaseInitialized = true;
    updateSyncStatusBadge('syncing', 'Menghubungkan Cloud...');

    if (cloudAuth) {
      cloudAuth.onAuthStateChanged((user) => {
        const prevEmail = currentFirebaseUser ? currentFirebaseUser.email : '';
        const nextEmail = user ? user.email : '';
        currentFirebaseUser = user || null;
        firebaseAuthReady = true;
        if (user) {
          // Segera aktifkan listener koleksi terproteksi (santri, setoran, absensi, keamanan, ubudiyah, ustadz) saat baru login
          if (activeSchemaVersion === 2 && prevEmail !== nextEmail) {
            startV2Listeners();
          }
          if (isPengurusFirebaseUser()) {
            startPrivateCloudListeners();
            if (activeSchemaVersion !== 2) {
              setTimeout(() => migrateV1ToV2IfNeeded(), 1200);
            }
          }
        } else {
          stopPrivateCloudListeners();
        }
        if (typeof window.onFirebaseAuthUserChanged === 'function') {
          try { window.onFirebaseAuthUserChanged(user || null); } catch (e) {}
        }
      });
    } else {
      firebaseAuthReady = true;
    }

    detectSchemaAndStartListeners();
  } catch (err) {
    console.error('Firebase init error:', err);
    updateSyncStatusBadge('offline', 'Gagal Inisialisasi Cloud');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initFirebaseSync();
});
