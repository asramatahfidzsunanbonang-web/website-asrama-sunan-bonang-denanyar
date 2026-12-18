// ========================================================
// SiTahfidz - Sinkronisasi Cloud Multi-Device (Firebase Firestore)
// Proyek Resmi: website-utama-asrama
// Koleksi: sitahfidz_data (Dokumen: main)
// ========================================================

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
const USTADZ_SHARED_AUTH_EMAIL_SYNC = 'asatidz@sunanbonang.pondok.id';
const SENSITIVE_SETTING_KEYS = ['pengurusAccounts', 'accessPin', 'pendidikanPin', 'keamananPin', 'ubudiyahPin', 'ustadzPin'];

// ================= PENGELOLAAN ID SANTRI TERHAPUS (TOMBSTONE) =================
function getDeletedSantriIds() {
  try {
    const raw = localStorage.getItem('sitahfidz_deleted_santri_ids');
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function recordDeletedSantriId(id) {
  if (!id) return;
  try {
    const list = getDeletedSantriIds();
    if (!list.includes(id)) {
      list.push(id);
      localStorage.setItem('sitahfidz_deleted_santri_ids', JSON.stringify(list));
    }
  } catch (e) {}
}

function unrecordDeletedSantriId(id) {
  if (!id) return;
  try {
    const list = getDeletedSantriIds();
    const idx = list.indexOf(id);
    if (idx !== -1) {
      list.splice(idx, 1);
      localStorage.setItem('sitahfidz_deleted_santri_ids', JSON.stringify(list));
    }
  } catch (e) {}
}

if (typeof window !== 'undefined') {
  window.getDeletedSantriIds = getDeletedSantriIds;
  window.recordDeletedSantriId = recordDeletedSantriId;
  window.unrecordDeletedSantriId = unrecordDeletedSantriId;
}

// ================= PENGELOLAAN ID ARTIKEL & GALERI TERHAPUS (TOMBSTONE) =================
function getDeletedArticleIds() {
  try {
    const raw = localStorage.getItem('sitahfidz_deleted_article_ids');
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function recordDeletedArticleId(id) {
  if (!id) return;
  try {
    const list = getDeletedArticleIds();
    if (!list.includes(id)) {
      list.push(id);
      localStorage.setItem('sitahfidz_deleted_article_ids', JSON.stringify(list));
    }
  } catch (e) {}
}

function getDeletedGalleryIds() {
  try {
    const raw = localStorage.getItem('sitahfidz_deleted_gallery_ids');
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function recordDeletedGalleryId(id) {
  if (!id) return;
  try {
    const list = getDeletedGalleryIds();
    if (!list.includes(id)) {
      list.push(id);
      localStorage.setItem('sitahfidz_deleted_gallery_ids', JSON.stringify(list));
    }
  } catch (e) {}
}

if (typeof window !== 'undefined') {
  window.getDeletedArticleIds = getDeletedArticleIds;
  window.recordDeletedArticleId = recordDeletedArticleId;
  window.getDeletedGalleryIds = getDeletedGalleryIds;
  window.recordDeletedGalleryId = recordDeletedGalleryId;
}

let cloudDb = null;
let cloudAuth = null;
let currentFirebaseUser = null;
let firebaseAuthReady = false;
let isFirebaseInitialized = false;
let isSyncingToCloud = false;
let isSavingPrivateAuth = false;
let isApplyingCloudUpdate = false;
let cloudDebounceTimer = null;
let latestCloudGaleriMedia = null;
let latestCloudArtikelMedia = null;
let hasLoadedGaleriMediaSnapshot = false;
let hasLoadedArtikelMediaSnapshot = false;
let unsubPrivateAuth = null;
let unsubPrivatePsb = null;
let unsubPsbSubmissions = null;
let secondaryAuthApp = null;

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

function getFirebaseAuthUser() {
  return (cloudAuth && cloudAuth.currentUser) ? cloudAuth.currentUser : currentFirebaseUser;
}

function isPengurusFirebaseUser() {
  const u = getFirebaseAuthUser();
  return Boolean(u && u.email && u.email.toLowerCase().trim() !== USTADZ_SHARED_AUTH_EMAIL_SYNC);
}

function isFirebaseAuthReady() {
  return firebaseAuthReady;
}

async function signInFirebaseEmail(email, password, remember = true) {
  if (!cloudAuth) {
    throw { code: 'auth/unavailable', message: 'Layanan Firebase Authentication belum termuat.' };
  }
  const persistence = remember
    ? firebase.auth.Auth.Persistence.LOCAL
    : firebase.auth.Auth.Persistence.SESSION;
  try {
    await cloudAuth.setPersistence(persistence);
  } catch (e) {}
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
      // Pembuatan pertama kali jika akun PIN Asatidz belum pernah dibuat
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

async function sendFirebasePasswordReset(email) {
  if (!cloudAuth) {
    throw { code: 'auth/unavailable', message: 'Firebase Auth belum siap.' };
  }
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
  window.signInFirebaseEmail = signInFirebaseEmail;
  window.signOutFirebaseAuth = signOutFirebaseAuth;
  window.registerFirebaseAuthUser = registerFirebaseAuthUser;
  window.updateUstadzPinInFirebase = updateUstadzPinInFirebase;
  window.sendFirebasePasswordReset = sendFirebasePasswordReset;
  window.savePrivateAuthConfigNow = savePrivateAuthConfigNow;
}

function stopPrivateCloudListeners() {
  if (typeof unsubPrivateAuth === 'function') { try { unsubPrivateAuth(); } catch (e) {} unsubPrivateAuth = null; }
  if (typeof unsubPrivatePsb === 'function') { try { unsubPrivatePsb(); } catch (e) {} unsubPrivatePsb = null; }
  if (typeof unsubPsbSubmissions === 'function') { try { unsubPsbSubmissions(); } catch (e) {} unsubPsbSubmissions = null; }
}

function applyPrivateAuthConfigToLocal(authData) {
  if (!authData || typeof authData !== 'object') return;
  try {
    const raw = localStorage.getItem('sitahfidz_settings');
    const localSettings = raw ? JSON.parse(raw) : {};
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
    try {
      localStorage.setItem('sitahfidz_settings', JSON.stringify(localSettings));
    } catch (quotaErr) {
      try {
        const slim = { ...localSettings };
        ['heroBannerPhoto', 'customBackground', 'fotoPengasuh', 'logoPondok'].forEach(k => {
          if (typeof slim[k] === 'string' && slim[k].length > 50000) slim[k] = '';
        });
        localStorage.setItem('sitahfidz_settings', JSON.stringify(slim));
      } catch (e2) {}
    }
    if (typeof AppState !== 'undefined') {
      AppState.settings = { ...(AppState.settings || {}), ...localSettings };
      if (changed && typeof renderPengurusAccountsTable === 'function') {
        renderPengurusAccountsTable();
      }
    }
  } catch (e) {
    console.warn('Error menerapkan auth_config privat:', e);
  }
}

function mergePsbIntoLocal(incomingItems, replaceBase = false) {
  if (!Array.isArray(incomingItems)) return;
  try {
    const raw = localStorage.getItem('psb_pendaftar_list');
    const existing = raw ? JSON.parse(raw) : [];
    const baseList = Array.isArray(existing) ? existing : [];
    const byKey = new Map();

    const makeLight = (item) => {
      if (!item || typeof item !== 'object') return null;
      return {
        ...item,
        fotoSantri: (item.fotoSantri && String(item.fotoSantri).startsWith('data:')) ? 'ada' : (item.fotoSantri || ''),
        fotoKK: (item.fotoKK && String(item.fotoKK).startsWith('data:')) ? 'ada' : (item.fotoKK || ''),
        fotoKTP: (item.fotoKTP && String(item.fotoKTP).startsWith('data:')) ? 'ada' : (item.fotoKTP || ''),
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
    const mergedRaw = JSON.stringify(merged);
    if (raw !== mergedRaw) {
      localStorage.setItem('psb_pendaftar_list', mergedRaw);
      if (typeof AppState !== 'undefined') {
        AppState.psbPendaftar = merged;
        if (typeof renderPsbTable === 'function') {
          try { renderPsbTable(); } catch (e) {}
        }
      }
    }
  } catch (e) {
    console.warn('Error menggabungkan data PSB:', e);
  }
}

function startPrivateCloudListeners() {
  if (!cloudDb || !isPengurusFirebaseUser()) return;
  stopPrivateCloudListeners();

  // 1. Daftar akun pengurus & hak akses (Privat)
  unsubPrivateAuth = cloudDb.collection(PRIVATE_COLLECTION).doc(PRIVATE_AUTH_DOC).onSnapshot((doc) => {
    if (isSyncingToCloud || isSavingPrivateAuth) return;
    if (doc.exists) {
      applyPrivateAuthConfigToLocal(doc.data());
    }
  }, (err) => {
    console.warn('Firestore private auth_config notice:', err?.code || err);
  });

  // 2. Daftar pendaftar PSB terkelola (Privat)
  unsubPrivatePsb = cloudDb.collection(PRIVATE_COLLECTION).doc(PRIVATE_PSB_DOC).onSnapshot((doc) => {
    if (isSyncingToCloud) return;
    if (doc.exists) {
      const d = doc.data();
      if (d && Array.isArray(d.psbPendaftar)) {
        mergePsbIntoLocal(d.psbPendaftar, true);
      }
    }
  }, (err) => {
    console.warn('Firestore private psb_data notice:', err?.code || err);
  });

  // 3. Pendaftaran PSB online baru dari pengunjung website (psb_submissions)
  unsubPsbSubmissions = cloudDb.collection('psb_submissions').onSnapshot((snap) => {
    const items = [];
    snap.forEach(doc => {
      const d = doc.data();
      if (d && (d.noRegistrasi || doc.id)) {
        items.push({ ...d, noRegistrasi: d.noRegistrasi || doc.id });
      }
    });
    if (items.length > 0) {
      mergePsbIntoLocal(items, false);
    }
  }, (err) => {
    console.warn('Firestore psb_submissions listener notice:', err?.code || err);
  });
}

function initFirebaseSync() {
  if (typeof firebase === 'undefined') {
    updateSyncStatusBadge('offline', 'Firebase Offline');
    return;
  }

  try {
    if (!firebase.apps || !firebase.apps.length) {
      firebase.initializeApp(FIREBASE_CONFIG);
    }
    cloudDb = firebase.firestore();
    cloudAuth = (typeof firebase.auth === 'function') ? firebase.auth() : null;
    isFirebaseInitialized = true;
    updateSyncStatusBadge('syncing', 'Menghubungkan Cloud...');

    // Pantau status login Firebase Authentication
    if (cloudAuth) {
      cloudAuth.onAuthStateChanged((user) => {
        currentFirebaseUser = user || null;
        firebaseAuthReady = true;
        if (user) {
          startPrivateCloudListeners();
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

    // Real-Time Listener (Multi-Device Auto Sync)
    cloudDb.collection(CLOUD_COLLECTION).doc(CLOUD_DOC_ID).onSnapshot((doc) => {
      if (isSyncingToCloud) return;

      if (doc.exists) {
        const cloudData = doc.data();
        applyCloudDataToLocal(cloudData);
        updateSyncStatusBadge('online', 'Tersinkron Cloud');
      } else if (getFirebaseAuthUser()) {
        // Dokumen pertama kali dibuat: unggah data lokal awal ke Cloud (hanya jika sudah login Firebase Auth)
        console.log('Dokumen sitahfidz_data/main belum ada di Cloud, inisialisasi unggah data awal...');
        pushLocalToCloud(true);
      } else {
        updateSyncStatusBadge('online', 'Terhubung Cloud');
      }
    }, (error) => {
      console.warn('Firestore snapshot notice:', error);
      updateSyncStatusBadge('offline', 'Koneksi Cloud Terputus');
    });

    // Real-Time Listener untuk Media (Foto/Logo Pondok Terpisah)
    cloudDb.collection(CLOUD_COLLECTION).doc('media').onSnapshot((doc) => {
      if (doc.exists) {
        applyMediaToLocal(doc.data());
      }
    }, (error) => {
      console.warn('Firestore media snapshot notice:', error);
    });

    // Real-Time Listener untuk Foto Profil Pesantren
    cloudDb.collection(CLOUD_COLLECTION).doc('media_profil').onSnapshot((doc) => {
      if (doc.exists) {
        applyProfilMediaToLocal(doc.data());
      }
    }, (error) => {
      console.warn('Firestore media_profil snapshot notice:', error);
    });

    // Real-Time Listener untuk Media Fasilitas
    cloudDb.collection(CLOUD_COLLECTION).doc('media_fasilitas').onSnapshot((doc) => {
      if (doc.exists) {
        applyFasilitasMediaToLocal(doc.data());
      }
    }, (error) => {
      console.warn('Firestore media_fasilitas snapshot notice:', error);
    });

    // Real-Time Listener untuk Brosur Sekolah Formal
    cloudDb.collection(CLOUD_COLLECTION).doc('brosur_sekolah').onSnapshot((doc) => {
      if (doc.exists) {
        applyBrosurSekolahToLocal(doc.data());
      }
    }, (error) => {
      console.warn('Firestore brosur_sekolah snapshot notice:', error);
    });

    // Real-Time Listener untuk Media Foto Galeri (Terpisah agar dokumen main tetap ringan)
    cloudDb.collection(CLOUD_COLLECTION).doc('media_galeri').onSnapshot((doc) => {
      hasLoadedGaleriMediaSnapshot = true;
      if (doc.exists) {
        applyGaleriMediaToLocal(doc.data());
      }
    }, (error) => {
      console.warn('Firestore media_galeri snapshot notice:', error);
    });

    // Real-Time Listener untuk Media Foto Sampul Artikel (Terpisah agar dokumen main tetap ringan)
    cloudDb.collection(CLOUD_COLLECTION).doc('media_artikel').onSnapshot((doc) => {
      hasLoadedArtikelMediaSnapshot = true;
      if (doc.exists) {
        applyArtikelMediaToLocal(doc.data());
      }
    }, (error) => {
      console.warn('Firestore media_artikel snapshot notice:', error);
    });
  } catch (err) {
    console.error('Firebase init error:', err);
    updateSyncStatusBadge('offline', 'Gagal Inisialisasi Cloud');
  }
}

function updateSyncStatusBadge(status, text) {
  const badge = document.getElementById('cloudSyncBadge');
  const txt = document.getElementById('syncText');
  const cardBadge = document.getElementById('cloudStatusBadgeCard');
  const cardLastSync = document.getElementById('cloudLastSyncText');

  if (txt) {
    txt.textContent = text || 'Cloud Sync';
  }

  if (badge) {
    badge.title = `Status Sinkronisasi Cloud: ${text || status}`;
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
      cardBadge.innerHTML = '🟢 Terhubung ke Cloud (Online)';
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
    cardLastSync.textContent = `Sinkronisasi aktif: Terakhir terhubung pukul ${new Date().toLocaleTimeString('id-ID')}`;
  }
}

const PROFIL_MEDIA_KEYS = [
  'fotoProfilPesantren',
  'fotoBinnadzor',
  'fotoMaqbul',
  'fotoTahfidz',
  'fotoPascaTahfidz'
];

function applyMediaToLocal(media) {
  if (!media) return;
  try {
    const sRaw = localStorage.getItem('sitahfidz_settings');
    const s = sRaw ? JSON.parse(sRaw) : {};
    let sChanged = false;
    ['logoPondok', 'heroBannerPhoto', 'fotoPengasuh'].forEach(k => {
      if (media[k] && s[k] !== media[k]) {
        s[k] = media[k];
        sChanged = true;
      }
    });
    if (sChanged) localStorage.setItem('sitahfidz_settings', JSON.stringify(s));

    const wcRaw = localStorage.getItem('sitahfidz_website_content');
    const wc = wcRaw ? JSON.parse(wcRaw) : {};
    let wcChanged = false;
    PROFIL_MEDIA_KEYS.forEach(k => {
      if (media[k] && wc[k] !== media[k]) {
        wc[k] = media[k];
        wcChanged = true;
      }
    });
    if (wcChanged) {
      localStorage.setItem('sitahfidz_website_content', JSON.stringify(wc));
    }
  } catch (e) {
    console.warn('Error applying media to local:', e);
  }
}

function applyProfilMediaToLocal(media) {
  if (!media) return;
  try {
    const wcRaw = localStorage.getItem('sitahfidz_website_content');
    const wc = wcRaw ? JSON.parse(wcRaw) : {};
    let changed = false;
    PROFIL_MEDIA_KEYS.forEach(k => {
      if (media[k] !== undefined && wc[k] !== media[k]) {
        wc[k] = media[k];
        changed = true;
      }
    });
    if (changed) {
      localStorage.setItem('sitahfidz_website_content', JSON.stringify(wc));
      if (typeof renderDynamicWebContent === 'function') renderDynamicWebContent();
      if (typeof renderWebContentForm === 'function' && typeof AppState !== 'undefined' && AppState.currentTab === 'website') {
        renderWebContentForm();
      }
    }
  } catch (e) {
    console.warn('Error applying profil media to local:', e);
  }
}

function applyFasilitasMediaToLocal(data) {
  if (!data || !Array.isArray(data.fasilitasMedia)) return;
  try {
    const raw = localStorage.getItem('sitahfidz_web_facilities');
    let facilities = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(facilities) || facilities.length === 0) {
      if (typeof DEFAULT_WEB_FACILITIES !== 'undefined') {
        facilities = JSON.parse(JSON.stringify(DEFAULT_WEB_FACILITIES));
      } else {
        return;
      }
    }

    let changed = false;
    data.fasilitasMedia.forEach((m) => {
      if (!m) return;
      const fac = facilities.find((f, idx) => (m.id && f.id === m.id) || (m.title && f.title === m.title) || idx === m.index);
      if (fac) {
        if (m.image !== undefined && fac.image !== m.image) {
          fac.image = m.image;
          changed = true;
        }
      }
    });

    if (changed) {
      localStorage.setItem('sitahfidz_web_facilities', JSON.stringify(facilities));
      if (typeof renderWebFacilitiesAdmin === 'function') renderWebFacilitiesAdmin();
      if (typeof renderWebsiteFacilities === 'function') renderWebsiteFacilities();
      if (typeof renderDynamicWebContent === 'function') renderDynamicWebContent();
    }
  } catch (e) {
    console.warn('Error applying fasilitas media to local:', e);
  }
}

function applyBrosurSekolahToLocal(data) {
  if (!data || !Array.isArray(data.brosurList)) return;
  try {
    const raw = localStorage.getItem('sitahfidz_sekolah_formal');
    let schools = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(schools) || schools.length === 0) {
      if (typeof DEFAULT_FORMAL_SCHOOLS !== 'undefined') {
        schools = JSON.parse(JSON.stringify(DEFAULT_FORMAL_SCHOOLS));
      } else {
        return;
      }
    }

    let changed = false;
    data.brosurList.forEach((b) => {
      if (!b) return;
      const sch = schools.find((s, idx) => (b.id && s.id === b.id) || (b.name && s.name === b.name) || idx === b.index);
      if (sch) {
        if (b.brosurImage !== undefined && sch.brosurImage !== b.brosurImage) {
          sch.brosurImage = b.brosurImage;
          changed = true;
        }
      }
    });

    if (changed) {
      localStorage.setItem('sitahfidz_sekolah_formal', JSON.stringify(schools));
      if (typeof renderAdminFormalSchools === 'function') renderAdminFormalSchools();
      if (typeof renderFormalSchools === 'function') renderFormalSchools();
    }
  } catch (e) {
    console.warn('Error applying brosur sekolah to local:', e);
  }
}

function applyGaleriMediaToLocal(data) {
  if (!data || !Array.isArray(data.galleryMedia)) return;
  latestCloudGaleriMedia = data.galleryMedia;
  try {
    const raw = localStorage.getItem('pondok_gallery_data');
    let gallery = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(gallery) || gallery.length === 0) return;

    let changed = false;
    data.galleryMedia.forEach((m) => {
      if (!m || !m.image) return;
      const item = gallery.find((g, idx) => (m.id && g && g.id === m.id) || (m.title && g && g.title === m.title) || idx === m.index);
      if (item && item.image !== m.image) {
        item.image = m.image;
        changed = true;
      }
    });

    if (changed) {
      localStorage.setItem('pondok_gallery_data', JSON.stringify(gallery));
      if (typeof WebState !== 'undefined') WebState.gallery = gallery;
      if (typeof renderAdminGalleryGrid === 'function') renderAdminGalleryGrid();
      if (typeof renderWebsitePhotoSlider === 'function') renderWebsitePhotoSlider();
      if (typeof renderGallery === 'function') renderGallery();
    }
  } catch (e) {
    console.warn('Error applying galeri media to local:', e);
  }
}

function applyArtikelMediaToLocal(data) {
  if (!data || !Array.isArray(data.articleMedia)) return;
  latestCloudArtikelMedia = data.articleMedia;
  try {
    const raw = localStorage.getItem('pondok_articles_data');
    let articles = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(articles) || articles.length === 0) return;

    let changed = false;
    data.articleMedia.forEach((m) => {
      if (!m || !m.image) return;
      const item = articles.find((a, idx) => (m.id && a && a.id === m.id) || (m.title && a && a.title === m.title) || idx === m.index);
      if (item && item.image !== m.image) {
        item.image = m.image;
        changed = true;
      }
    });

    if (changed) {
      localStorage.setItem('pondok_articles_data', JSON.stringify(articles));
      if (typeof WebState !== 'undefined') WebState.articles = articles;
      if (typeof renderWebArticlesTable === 'function') renderWebArticlesTable();
      if (typeof renderArticles === 'function') renderArticles();
    }
  } catch (e) {
    console.warn('Error applying artikel media to local:', e);
  }
}

function applyCloudDataToLocal(cloudData) {
  if (!cloudData) return;
  isApplyingCloudUpdate = true;

  try {
    let hasChanges = false;

    // 0. Sinkronisasi daftar ID santri, artikel, & galeri yang sudah dihapus permanen (tombstone)
    if (Array.isArray(cloudData.deletedSantriIds)) {
      const currentDeleted = getDeletedSantriIds();
      const merged = Array.from(new Set([...currentDeleted, ...cloudData.deletedSantriIds]));
      localStorage.setItem('sitahfidz_deleted_santri_ids', JSON.stringify(merged));
    }
    if (Array.isArray(cloudData.deletedArticleIds)) {
      const currentDeletedArt = getDeletedArticleIds();
      const mergedArt = Array.from(new Set([...currentDeletedArt, ...cloudData.deletedArticleIds]));
      localStorage.setItem('sitahfidz_deleted_article_ids', JSON.stringify(mergedArt));
    }
    if (Array.isArray(cloudData.deletedGalleryIds)) {
      const currentDeletedGal = getDeletedGalleryIds();
      const mergedGal = Array.from(new Set([...currentDeletedGal, ...cloudData.deletedGalleryIds]));
      localStorage.setItem('sitahfidz_deleted_gallery_ids', JSON.stringify(mergedGal));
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
      if (cloudData[cloudKey] !== undefined) {
        let incomingData = cloudData[cloudKey];
        const localRaw = localStorage.getItem(localKey);

        // Jika data santri, filter keluar santri yang telah dihapus permanen
        if (cloudKey === 'santri') {
          const deletedIds = getDeletedSantriIds();
          if (deletedIds.length > 0) {
            if (Array.isArray(incomingData)) {
              const beforeCount = incomingData.length;
              incomingData = incomingData.filter(s => s && s.id && !deletedIds.includes(s.id));
              if (incomingData.length < beforeCount) {
                console.log(`[CloudSync] Memfilter ${beforeCount - incomingData.length} santri yang telah dihapus.`);
                setTimeout(() => { pushLocalToCloud(true); }, 1500);
              }
            }
            if (localRaw) {
              try {
                const localArr = JSON.parse(localRaw);
                if (Array.isArray(localArr)) {
                  const cleanedLocal = localArr.filter(s => s && s.id && !deletedIds.includes(s.id));
                  if (cleanedLocal.length < localArr.length) {
                    localStorage.setItem(localKey, JSON.stringify(cleanedLocal));
                    hasChanges = true;
                  }
                }
              } catch (e) {}
            }
          }
        }

        // Jika data absensi ustadz, filter keluar data simulasi / dummy lama
        if (cloudKey === 'absensiUstadz' && Array.isArray(incomingData)) {
          const isDummyAbsRecord = r => {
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
          };
          incomingData = incomingData.filter(r => r && r.id && !isDummyAbsRecord(r));
        }

        // Pertahankan foto/logo & akun pengurus lokal jika di incoming cloud kosong (karena tersimpan di doc media & sitahfidz_private/auth_config)
        if (cloudKey === 'settings' && incomingData && typeof incomingData === 'object') {
          try {
            const localSettings = localRaw ? JSON.parse(localRaw) : {};
            ['logoPondok', 'heroBannerPhoto', 'fotoPengasuh'].forEach(k => {
              if (!incomingData[k] && localSettings[k]) {
                incomingData[k] = localSettings[k];
              }
            });
            // Sumber kebenaran pengurusAccounts sekarang adalah sitahfidz_private/auth_config (bukan sitahfidz_data/main)
            if (Array.isArray(localSettings.pengurusAccounts) && localSettings.pengurusAccounts.length > 0) {
              incomingData.pengurusAccounts = sanitizePengurusAccounts(localSettings.pengurusAccounts);
            } else if (Array.isArray(incomingData.pengurusAccounts) && incomingData.pengurusAccounts.length > 0) {
              incomingData.pengurusAccounts = sanitizePengurusAccounts(incomingData.pengurusAccounts);
            }
            if (localSettings.rolePermissions && !incomingData.rolePermissions) {
              incomingData.rolePermissions = localSettings.rolePermissions;
            }
            // Migrasi keamanan akun pengurus V2: hapus akun demo lama @sunanbonang.id jika cloud masih versi lama
            if (incomingData.pengurusAuthV2Migrated !== true && typeof migratePengurusAccountsV2 === 'function') {
              const migrated = migratePengurusAccountsV2(incomingData);
              if (migrated && getFirebaseAuthUser()) {
                setTimeout(() => { pushLocalToCloud(true); }, 1500);
              }
            }
          } catch (e) {}
        }
        if (cloudKey === 'websiteContent' && incomingData && typeof incomingData === 'object') {
          try {
            const localWc = localRaw ? JSON.parse(localRaw) : {};
            PROFIL_MEDIA_KEYS.forEach(k => {
              if (!incomingData[k] && localWc[k]) {
                incomingData[k] = localWc[k];
              }
            });
          } catch (e) {}
        }

        // Pastikan image kosong di sekolah formal (agar dokumen main tetap ringan), namun pertahankan brosurImage lokal jika di cloud main kosong
        if (cloudKey === 'sekolahFormal' && Array.isArray(incomingData)) {
          try {
            const localSchools = localRaw ? JSON.parse(localRaw) : [];
            incomingData.forEach((s, idx) => {
              if (s) {
                s.image = '';
                const localS = localSchools.find((ls, lidx) => (ls && s.id && ls.id === s.id) || (ls && s.name && ls.name === s.name) || lidx === idx);
                s.brosurImage = s.brosurImage || (localS && localS.brosurImage) || '';
              }
            });
          } catch (e) {
            incomingData.forEach(s => { if (s) { s.image = ''; s.brosurImage = s.brosurImage || ''; } });
          }
        }

        // Pertahankan foto fasilitas lokal jika di incoming cloud kosong (karena tersimpan di doc media_fasilitas)
        if (cloudKey === 'webFacilities' && Array.isArray(incomingData)) {
          try {
            const localFacs = localRaw ? JSON.parse(localRaw) : [];
            incomingData.forEach((f, idx) => {
              const localF = localFacs.find((lf, lidx) => (lf && f.id && lf.id === f.id) || (lf && f.title && lf.title === f.title) || lidx === idx);
              if (localF) {
                if (!f.image && localF.image) f.image = localF.image;
              }
            });
          } catch (e) {}
        }

        // Pertahankan foto galeri lokal / cache media_galeri jika di incoming cloud main kosong, serta filter ID galeri terhapus
        if (cloudKey === 'gallery' && Array.isArray(incomingData)) {
          const deletedGalIds = getDeletedGalleryIds();
          if (deletedGalIds.length > 0) {
            const beforeCount = incomingData.length;
            incomingData = incomingData.filter(g => g && (!g.id || !deletedGalIds.includes(g.id)));
            if (incomingData.length < beforeCount) {
              setTimeout(() => { pushLocalToCloud(true); }, 1500);
            }
          }
          try {
            const localGal = localRaw ? JSON.parse(localRaw) : [];
            const cloudGalMedia = Array.isArray(latestCloudGaleriMedia) ? latestCloudGaleriMedia : [];
            incomingData.forEach((g, idx) => {
              if (!g || g.image) return;
              const cloudM = cloudGalMedia.find((m) => m && m.image && ((m.id && g.id && m.id === g.id) || (m.title && g.title && m.title === g.title) || m.index === idx));
              if (cloudM && cloudM.image) {
                g.image = cloudM.image;
                return;
              }
              const localG = localGal.find((lg, lidx) => (lg && g.id && lg.id === g.id) || (lg && g.title && lg.title === g.title) || lidx === idx);
              if (localG && localG.image) {
                g.image = localG.image;
              }
            });
          } catch (e) {}
        }

        // Pertahankan foto sampul artikel lokal / cache media_artikel jika di incoming cloud main kosong, serta filter ID artikel terhapus
        if (cloudKey === 'articles' && Array.isArray(incomingData)) {
          const deletedArtIds = getDeletedArticleIds();
          if (deletedArtIds.length > 0) {
            const beforeCount = incomingData.length;
            incomingData = incomingData.filter(a => a && (!a.id || !deletedArtIds.includes(a.id)));
            if (incomingData.length < beforeCount) {
              setTimeout(() => { pushLocalToCloud(true); }, 1500);
            }
          }
          try {
            const localArt = localRaw ? JSON.parse(localRaw) : [];
            const cloudArtMedia = Array.isArray(latestCloudArtikelMedia) ? latestCloudArtikelMedia : [];
            incomingData.forEach((a, idx) => {
              if (!a || a.image) return;
              const cloudM = cloudArtMedia.find((m) => m && m.image && ((m.id && a.id && m.id === a.id) || (m.title && a.title && m.title === a.title) || m.index === idx));
              if (cloudM && cloudM.image) {
                a.image = cloudM.image;
                return;
              }
              const localA = localArt.find((la, lidx) => (la && a.id && la.id === a.id) || (la && a.title && la.title === a.title) || lidx === idx);
              if (localA && localA.image) {
                a.image = localA.image;
              }
            });
          } catch (e) {}
        }

        const cloudRaw = JSON.stringify(incomingData);
        if (localRaw !== cloudRaw) {
          // Jangan menimpa data default lokal dengan array/object kosong dari cloud baru
          // Kecuali articles & gallery (admin boleh menghapus semua artikel / foto contoh)
          const isCloudEmpty = Array.isArray(incomingData) ? incomingData.length === 0 : (incomingData && typeof incomingData === 'object' && Object.keys(incomingData).length === 0);
          const hasLocalPopulated = localRaw && localRaw !== '[]' && localRaw !== '{}' && localRaw !== 'null';
          if (isCloudEmpty && hasLocalPopulated && cloudKey !== 'articles' && cloudKey !== 'gallery') {
            continue;
          }

          // Proteksi cerdas untuk daftar data (biaya, rekening):
          // Jika lokal memiliki data yang lebih banyak/lengkap dari Cloud, pertahankan lokal dan perbarui Cloud!
          // Kecuali santri, articles, gallery yang memang mendukung penghapusan item.
          if (Array.isArray(incomingData) && hasLocalPopulated && cloudKey !== 'santri' && cloudKey !== 'articles' && cloudKey !== 'gallery') {
            try {
              const localArr = JSON.parse(localRaw);
              if (Array.isArray(localArr) && localArr.length > incomingData.length) {
                console.log(`[CloudSync] Data lokal ${localKey} memiliki ${localArr.length} item (Cloud: ${incomingData.length}). Mempertahankan lokal.`);
                continue;
              }
            } catch (e) {}
          }

          localStorage.setItem(localKey, cloudRaw);
          hasChanges = true;
        }
      }
    }

    if (hasChanges) {
      // Selalu sinkronkan AppState.settings (termasuk daftar akun pengurus / penulis baru) meski layar login (#pinLockOverlay) sedang terbuka
      if (typeof AppState !== 'undefined' && cloudData.settings) {
        try {
          const latestSetRaw = localStorage.getItem('sitahfidz_settings');
          if (latestSetRaw) {
            const latestSet = JSON.parse(latestSetRaw);
            AppState.settings = { ...(AppState.settings || {}), ...latestSet };
          }
        } catch (e) {}
      }

      // Cek apakah admin/ustadz sedang mengetik, membuka modal form (selain layar login), atau memiliki draft absensi
      const isUserTyping = document.activeElement &&
        (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA' || document.activeElement.tagName === 'SELECT');
      const hasOpenModal = Array.from(document.querySelectorAll('.modal-overlay.active')).some(el => el.id !== 'pinLockOverlay');
      const hasPendingDraft = (typeof window.hasPendingAbsensiDraft === 'function') && window.hasPendingAbsensiDraft();
      const prevScrollY = window.scrollY;

      // 1. Update Admin Panel jika sedang terbuka (jangan ganggu jika sedang mengetik / buka modal form / mengisi draft absensi)
      if (typeof initStorage === 'function' && typeof renderAll === 'function' && !isUserTyping && !hasOpenModal && !hasPendingDraft) {
        initStorage();
        renderAll();
        if (typeof initHeader === 'function') initHeader();
        window.scrollTo(0, prevScrollY);
      }

      // 2. Update Panel Ustadz jika sedang terbuka
      if (typeof initUstadzStorage === 'function' && typeof renderUstadzAll === 'function' && !isUserTyping && !hasPendingDraft) {
        initUstadzStorage();
        renderUstadzAll();
        window.scrollTo(0, prevScrollY);
      }

      // 3. Update Portal Wali jika sedang terbuka
      if (typeof initPortalSettings === 'function' && typeof cariDataSantriWali === 'function' && !isUserTyping) {
        initPortalSettings();
        cariDataSantriWali();
      }

      // 4. Update Website Publik (index.html) jika sedang terbuka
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
    }
  } catch (err) {
    console.error('Error menerapkan data cloud ke lokal:', err);
  } finally {
    isApplyingCloudUpdate = false;
  }
}

function pushLocalToCloud(force = false) {
  if (!cloudDb || !isFirebaseInitialized || isApplyingCloudUpdate) return;
  if (!getFirebaseAuthUser()) {
    console.log('[CloudSync] Lewati unggah ke Cloud karena belum login Firebase Auth.');
    return;
  }
  clearTimeout(cloudDebounceTimer);

  const doPush = () => {
    if (!getFirebaseAuthUser()) return;
    isSyncingToCloud = true;
    updateSyncStatusBadge('syncing', 'Menyimpan ke Cloud...');

    const parseOr = (key, fallback) => {
      try {
        const v = localStorage.getItem(key);
        return v ? JSON.parse(v) : fallback;
      } catch (e) {
        return fallback;
      }
    };

    const storedSettings = parseOr('sitahfidz_settings', {});
    const rawSettings = (typeof AppState !== 'undefined' && AppState.settings && typeof AppState.settings === 'object')
      ? { ...storedSettings, ...AppState.settings }
      : storedSettings;
    const rawWebsiteContent = parseOr('sitahfidz_website_content', {});
    const rawSekolahFormal = parseOr('sitahfidz_sekolah_formal', []);
    const rawWebFacilities = parseOr('sitahfidz_web_facilities', []);

    // Pisahkan foto/media besar ke dokumen terpisah ('media', 'media_sekolah', 'media_fasilitas')
    // agar dokumen utama 'main' selalu sangat ringan (< 50 KB) dan bebas dari batas 1 MB Firestore!
    const mediaPayload = {};
    const lightSettings = { ...rawSettings };
    const lightWebsiteContent = { ...rawWebsiteContent };

    // Simpan daftar akun pengurus (TANPA kata sandi) ke dokumen privat sitahfidz_private/auth_config
    // dan hapus kredensial/PIN dari dokumen publik sitahfidz_data/main
    const sanitizedAccounts = sanitizePengurusAccounts(rawSettings.pengurusAccounts);
    SENSITIVE_SETTING_KEYS.forEach(k => {
      lightSettings[k] = firebase.firestore.FieldValue.delete();
    });

    ['logoPondok', 'heroBannerPhoto', 'fotoPengasuh'].forEach(k => {
      if (rawSettings[k] && typeof rawSettings[k] === 'string' && rawSettings[k].startsWith('data:')) {
        mediaPayload[k] = rawSettings[k];
        lightSettings[k] = '';
      }
    });

    let mediaProfilPayload = null;
    const profilMediaFields = {};
    let hasProfilMediaChange = false;
    PROFIL_MEDIA_KEYS.forEach(k => {
      const val = rawWebsiteContent[k];
      if (typeof val === 'string') {
        if (val.startsWith('data:')) {
          profilMediaFields[k] = val;
          lightWebsiteContent[k] = '';
          hasProfilMediaChange = true;
        } else if (val === '') {
          profilMediaFields[k] = '';
          hasProfilMediaChange = true;
        }
      }
    });
    if (hasProfilMediaChange) {
      mediaProfilPayload = {
        ...profilMediaFields,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      };
    }

    // Pastikan sekolah formal bersih dari gambar di doc main agar sistem sangat ringan & bebas error
    const cleanSekolahFormal = rawSekolahFormal.map(s => ({
      ...s,
      image: '',
      brosurImage: ''
    }));

    // Pisahkan brosur sekolah formal ke dokumen terpisah 'brosur_sekolah'
    const brosurSekolahList = rawSekolahFormal.map((s, idx) => ({
      id: s.id || `sekolah_${idx}`,
      name: s.name || '',
      index: idx,
      brosurImage: s.brosurImage || ''
    }));
    const hasBrosurMedia = brosurSekolahList.some(s => s.brosurImage && s.brosurImage.startsWith('data:'));

    // Pisahkan foto fasilitas ke media_fasilitas
    const lightWebFacilities = rawWebFacilities.map(f => ({
      ...f,
      image: (f.image && f.image.startsWith('data:')) ? '' : (f.image || '')
    }));
    const fasilitasMediaList = rawWebFacilities.map((f, idx) => ({
      id: f.id || `fac_${idx}`,
      title: f.title || '',
      index: idx,
      image: f.image || ''
    }));
    const hasFasilitasMedia = fasilitasMediaList.some(f => f.image && f.image.startsWith('data:'));

    const currentDeletedSantriIds = getDeletedSantriIds();
    const cleanSantriList = parseOr('sitahfidz_santri', []).filter(s => s && s.id && !currentDeletedSantriIds.includes(s.id));

    const isDummyAbsRecord = r => {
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
    };
    const cleanAbsensiUstadz = parseOr('sitahfidz_absensi_ustadz', []).filter(r => r && r.id && !isDummyAbsRecord(r));

    const currentDeletedArticleIds = getDeletedArticleIds();
    const currentDeletedGalleryIds = getDeletedGalleryIds();
    const rawArticles = parseOr('pondok_articles_data', []).filter(a => a && (!a.id || !currentDeletedArticleIds.includes(a.id)));
    const rawGallery = parseOr('pondok_gallery_data', []).filter(g => g && (!g.id || !currentDeletedGalleryIds.includes(g.id)));

    // Pisahkan foto sampul artikel (data:) ke dokumen terpisah 'media_artikel'
    const lightArticles = Array.isArray(rawArticles) ? rawArticles.map(a => ({
      ...a,
      image: (a && typeof a.image === 'string' && a.image.startsWith('data:')) ? '' : (a?.image || '')
    })) : [];
    const articleMediaList = Array.isArray(rawArticles) ? rawArticles.map((a, idx) => ({
      id: a?.id || `art_${idx}`,
      title: a?.title || '',
      index: idx,
      image: (a && typeof a.image === 'string' && a.image.startsWith('data:')) ? a.image : ''
    })).filter(m => m.image) : [];

    // Pisahkan foto galeri (data:) ke dokumen terpisah 'media_galeri'
    const lightGallery = Array.isArray(rawGallery) ? rawGallery.map(g => ({
      ...g,
      image: (g && typeof g.image === 'string' && g.image.startsWith('data:')) ? '' : (g?.image || '')
    })) : [];
    const galleryMediaList = Array.isArray(rawGallery) ? rawGallery.map((g, idx) => ({
      id: g?.id || `gal_${idx}`,
      title: g?.title || '',
      index: idx,
      image: (g && typeof g.image === 'string' && g.image.startsWith('data:')) ? g.image : ''
    })).filter(m => m.image) : [];

    const rawPsbList = parseOr('psb_pendaftar_list', []);
    const lightPsbList = Array.isArray(rawPsbList) ? rawPsbList.map(p => ({
      ...p,
      fotoSantri: (p && p.fotoSantri && String(p.fotoSantri).startsWith('data:')) ? 'ada' : (p?.fotoSantri || ''),
      fotoKK: (p && p.fotoKK && String(p.fotoKK).startsWith('data:')) ? 'ada' : (p?.fotoKK || ''),
      fotoKTP: (p && p.fotoKTP && String(p.fotoKTP).startsWith('data:')) ? 'ada' : (p?.fotoKTP || ''),
      fotoAkta: (p && p.fotoAkta && String(p.fotoAkta).startsWith('data:')) ? 'ada' : (p?.fotoAkta || '')
    })) : [];

    const payload = {
      settings: lightSettings,
      santri: cleanSantriList,
      deletedSantriIds: currentDeletedSantriIds,
      setoran: parseOr('sitahfidz_setoran', []),
      absensi: parseOr('sitahfidz_absensi', []),
      ustadz: parseOr('sitahfidz_ustadz', []),
      absensiUstadz: cleanAbsensiUstadz,
      ujianSemester: parseOr('sitahfidz_ujian_semester', []),
      pelanggaran: parseOr('sitahfidz_pelanggaran', []),
      perizinan: parseOr('sitahfidz_perizinan', []),
      ubudiyahJamaah: parseOr('sitahfidz_ubudiyah_jamaah', []),
      ubudiyahEkskul: parseOr('sitahfidz_ubudiyah_ekskul', []),
      websiteContent: lightWebsiteContent,
      webFacilities: lightWebFacilities,
      sekolahFormal: cleanSekolahFormal,
      ekstrakurikuler: parseOr('sitahfidz_ekstrakurikuler', []),
      biaya: parseOr('sitahfidz_web_biaya', []),
      rekening: parseOr('sitahfidz_web_rekening', []),
      articles: lightArticles,
      deletedArticleIds: currentDeletedArticleIds,
      gallery: lightGallery,
      deletedGalleryIds: currentDeletedGalleryIds,
      // Hapus data pendaftar PSB sensitif dari dokumen publik main (dipindah ke sitahfidz_private/psb_data)
      psbPendaftar: firebase.firestore.FieldValue.delete(),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      updatedDevice: navigator.userAgent.includes('Mobile') ? 'HP' : 'Laptop'
    };

    const promises = [
      cloudDb.collection(CLOUD_COLLECTION).doc(CLOUD_DOC_ID).set(payload, { merge: true })
    ];

    if (isPengurusFirebaseUser()) {
      promises.push(
        cloudDb.collection(PRIVATE_COLLECTION).doc(PRIVATE_PSB_DOC).set({
          psbPendaftar: lightPsbList,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true })
      );

      if (sanitizedAccounts.length > 0 || rawSettings.rolePermissions) {
        const privateAuthPayload = {
          isPinProtected: rawSettings.isPinProtected !== false,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };
        if (sanitizedAccounts.length > 0) {
          privateAuthPayload.pengurusAccounts = sanitizedAccounts;
        }
        if (rawSettings.rolePermissions) {
          privateAuthPayload.rolePermissions = rawSettings.rolePermissions;
        }
        promises.push(
          cloudDb.collection(PRIVATE_COLLECTION).doc(PRIVATE_AUTH_DOC).set(privateAuthPayload, { merge: true })
        );
      }
    }

    if (Object.keys(mediaPayload).length > 0) {
      promises.push(
        cloudDb.collection(CLOUD_COLLECTION).doc('media').set(mediaPayload, { merge: true })
      );
    }

    if (mediaProfilPayload) {
      promises.push(
        cloudDb.collection(CLOUD_COLLECTION).doc('media_profil').set(mediaProfilPayload, { merge: true })
      );
    }

    if (hasFasilitasMedia || rawWebFacilities.length > 0) {
      promises.push(
        cloudDb.collection(CLOUD_COLLECTION).doc('media_fasilitas').set({
          fasilitasMedia: fasilitasMediaList,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true })
      );
    }

    if (hasBrosurMedia || rawSekolahFormal.length > 0) {
      promises.push(
        cloudDb.collection(CLOUD_COLLECTION).doc('brosur_sekolah').set({
          brosurList: brosurSekolahList,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true })
      );
    }

    if (galleryMediaList.length > 0 || (hasLoadedGaleriMediaSnapshot && Array.isArray(rawGallery) && localStorage.getItem('pondok_gallery_data') !== null)) {
      promises.push(
        cloudDb.collection(CLOUD_COLLECTION).doc('media_galeri').set({
          galleryMedia: galleryMediaList,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true })
      );
    }

    if (articleMediaList.length > 0 || (hasLoadedArtikelMediaSnapshot && Array.isArray(rawArticles) && localStorage.getItem('pondok_articles_data') !== null)) {
      promises.push(
        cloudDb.collection(CLOUD_COLLECTION).doc('media_artikel').set({
          articleMedia: articleMediaList,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true })
      );
    }

    Promise.all(promises)
      .then(() => {
        updateSyncStatusBadge('online', 'Tersinkron Cloud');
      })
      .catch((err) => {
        console.warn('Gagal menyimpan ke Cloud Firestore:', err);
        updateSyncStatusBadge('offline', 'Gagal Simpan Cloud');
      })
      .finally(() => {
        setTimeout(() => {
          isSyncingToCloud = false;
        }, 500);
      });
  };

  if (force) {
    doPush();
  } else {
    cloudDebounceTimer = setTimeout(doPush, 1000);
  }
}

function paksaUnggahKeCloud() {
  if (!cloudDb) {
    if (typeof showToast === 'function') showToast('Database Cloud belum terhubung! Periksa koneksi internet.', 'error');
    return;
  }
  if (!getFirebaseAuthUser()) {
    if (typeof showToast === 'function') showToast('Silakan login dengan akun pengurus/ustadz terlebih dahulu sebelum mengunggah ke Cloud.', 'warning');
    return;
  }
  pushLocalToCloud(true);
  if (typeof showToast === 'function') showToast('Sedang mengunggah seluruh data ke Cloud Firestore...', 'info');
}

function paksaTarikDariCloud() {
  if (!cloudDb) {
    if (typeof showToast === 'function') showToast('Database Cloud belum terhubung! Periksa koneksi internet.', 'error');
    return;
  }
  updateSyncStatusBadge('syncing', 'Menarik data Cloud...');
  cloudDb.collection(CLOUD_COLLECTION).doc(CLOUD_DOC_ID).get()
    .then((doc) => {
      if (doc.exists) {
        applyCloudDataToLocal(doc.data());
        // Tarik juga dokumen media terpisah agar foto galeri & artikel langsung ikut ter-update
        cloudDb.collection(CLOUD_COLLECTION).doc('media_galeri').get().then(d => { if (d.exists) applyGaleriMediaToLocal(d.data()); }).catch(() => {});
        cloudDb.collection(CLOUD_COLLECTION).doc('media_artikel').get().then(d => { if (d.exists) applyArtikelMediaToLocal(d.data()); }).catch(() => {});
        if (isPengurusFirebaseUser()) {
          cloudDb.collection(PRIVATE_COLLECTION).doc(PRIVATE_AUTH_DOC).get().then(d => { if (d.exists) applyPrivateAuthConfigToLocal(d.data()); }).catch(() => {});
          cloudDb.collection(PRIVATE_COLLECTION).doc(PRIVATE_PSB_DOC).get().then(d => {
            if (d.exists && Array.isArray(d.data().psbPendaftar)) mergePsbIntoLocal(d.data().psbPendaftar, true);
          }).catch(() => {});
        }
        updateSyncStatusBadge('online', 'Tersinkron Cloud');
        if (typeof showToast === 'function') showToast('Berhasil menarik data terbaru dari Cloud Firestore!', 'success');
      } else if (getFirebaseAuthUser()) {
        if (typeof showToast === 'function') showToast('Belum ada dokumen data di Cloud, mengunggah data lokal...', 'info');
        pushLocalToCloud(true);
      }
    })
    .catch((err) => {
      console.warn('Gagal menarik dari Cloud:', err);
      updateSyncStatusBadge('offline', 'Gagal Tarik Cloud');
      if (typeof showToast === 'function') showToast('Gagal menarik data Cloud: ' + err.message, 'error');
    });
}

// Inisialisasi otomatis saat dokumen siap
document.addEventListener('DOMContentLoaded', () => {
  initFirebaseSync();
});
