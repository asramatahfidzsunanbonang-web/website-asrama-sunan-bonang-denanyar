// ========================================================
// SiTahfidz - Panel Khusus Asatidz (Presensi & Setoran)
// Controller & Logic Khusus Ustadz (Zero Dependency)
// ========================================================

const STORAGE_KEYS = {
  SETTINGS: 'sitahfidz_settings',
  SANTRI: 'sitahfidz_santri',
  SETORAN: 'sitahfidz_setoran',
  ABSENSI: 'sitahfidz_absensi'
};

let UstadzState = {
  settings: {},
  santri: [],
  setoran: [],
  absensi: [],
  currentTab: 'absensi',
  selectedUstadz: '',
  selectedSetoranUstadz: ''
};

// ================= HELPER NORMALISASI HALAQAH & ASATIDZ =================
function normalizeHalaqah(raw, listHalaqah) {
  if (!raw || typeof raw !== 'string') return '';
  const s = raw.trim();
  if (!s) return '';

  const officialList = Array.isArray(listHalaqah) && listHalaqah.length > 0 
    ? listHalaqah 
    : (UstadzState?.settings?.daftarHalaqah || DEFAULT_SETTINGS?.daftarHalaqah || []);

  // 1. Exact match (case-insensitive)
  const exact = officialList.find(o => o.toLowerCase() === s.toLowerCase());
  if (exact) return exact;

  // 2. Class code match: "Kelas A", "Kelas B1", etc.
  const classMatch = s.match(/Kelas\s*([A-E][1-3]?)\b/i);
  if (classMatch) {
    const code = classMatch[1].toUpperCase();
    const matchedClass = officialList.find(o => {
      const m = o.match(/Kelas\s*([A-E][1-3]?)\b/i);
      return m && m[1].toUpperCase() === code;
    });
    if (matchedClass) return matchedClass;
  }

  // 3. Keyword / ustadz name match
  const low = s.toLowerCase();
  const rules = [
    { keys: ['fatih prayogi', 'yogi'], targetPrefix: 'Kelas A' },
    { keys: ['fazaki', 'kaffa'], targetPrefix: 'Kelas B1' },
    { keys: ['jauhar baihaqi', 'baihaqi', 'haqi'], exclude: ['dzul fahmi'], targetPrefix: 'Kelas B2' },
    { keys: ['sholahuddin', 'sholah'], targetPrefix: 'Kelas B3' },
    { keys: ['hafi'], targetPrefix: 'Kelas C1' },
    { keys: ['alfan'], targetPrefix: 'Kelas C2' },
    { keys: ['imam rosyid', 'rosyid'], exclude: ['ridlo', 'ridho'], targetPrefix: 'Kelas C3' },
    { keys: ['bayu', 'sadewo'], targetPrefix: 'Kelas D1' },
    { keys: ['syahrul', 'arul'], targetPrefix: 'Kelas D2' },
    { keys: ['muhith'], targetPrefix: 'Kelas D3' },
    { keys: ['aladinil', 'adin', 'maulana irsyad', 'irsyad'], targetPrefix: 'Kelas E1' },
    { keys: ['rizqi', 'rizki', 'rafqi', 'izud', 'mauludin'], targetPrefix: 'Kelas E2' },
    { keys: ['misbah', 'mujtahid'], targetIncludes: 'Misbahul' },
    { keys: ['syafi', 'kholiq', 'kholid'], targetIncludes: 'Syafi' },
    { keys: ['mudzak'], targetIncludes: 'Mudzakir' },
    { keys: ['burhan'], targetIncludes: 'Burhanuddin' },
    { keys: ['ghoffar', 'ghooffaar', 'wijaya', 'wijoyo'], targetIncludes: 'Ghoffar' },
    { keys: ['fatih bagus', 'aslamuddin', 'aslamudin'], targetIncludes: 'Fatih Bagus' },
    { keys: ['dzul fahmi', 'fahmi'], targetIncludes: 'Dzul Fahmi' },
    { keys: ['izzul', 'walady'], targetIncludes: 'Izzul' },
    { keys: ['rosyid rid', 'ridlo', 'ridho'], targetIncludes: 'Rosyid Ridlo' },
    { keys: ['jauharul afif', 'pasca'], targetIncludes: 'Jauharul Afif' }
  ];

  for (const r of rules) {
    if (r.exclude && r.exclude.some(ex => low.includes(ex))) continue;
    if (r.keys.some(k => low.includes(k))) {
      if (r.targetPrefix) {
        const found = officialList.find(o => o.startsWith(r.targetPrefix));
        if (found) return found;
      }
      if (r.targetIncludes) {
        const found = officialList.find(o => o.includes(r.targetIncludes));
        if (found) return found;
      }
    }
  }

  return s;
}

function getExplicitUstadzHalaqahGender(name) {
  if (!name || typeof name !== 'string') return '';
  const low = name.trim().toLowerCase();
  if (!low) return '';
  const st = (typeof UstadzState !== 'undefined' && UstadzState.settings) ? UstadzState.settings : (typeof DEFAULT_SETTINGS !== 'undefined' ? DEFAULT_SETTINGS : {});
  const putriAll = [
    ...(st.daftarKelasBinnadzorPutri || []),
    ...(st.daftarHalaqahTahfidzPutri || []),
    ...(st.daftarHalaqahPascaTahfidzPutri || [])
  ];
  if (putriAll.some(h => h && h.trim().toLowerCase() === low)) return 'P';
  const putraAll = [
    ...(st.daftarKelasBinnadzor || []),
    ...(st.daftarHalaqahTahfidz || []),
    ...(st.daftarHalaqahPascaTahfidz || [])
  ];
  if (putraAll.some(h => h && h.trim().toLowerCase() === low)) return 'L';
  return '';
}

function isSameHalaqah(h1, h2, listHalaqah) {
  if (!h1 || !h2) return false;
  if (h1 === h2) return true;
  if (h1.trim().toLowerCase() === h2.trim().toLowerCase()) return true;
  // Pengaman Putra vs Putri: halaqah resmi Putra & Putri tidak pernah dianggap sama meski nama ustadznya sama
  const g1 = getExplicitUstadzHalaqahGender(h1);
  const g2 = getExplicitUstadzHalaqahGender(h2);
  if (g1 && g2 && g1 !== g2) return false;
  const n1 = normalizeHalaqah(h1, listHalaqah);
  const n2 = normalizeHalaqah(h2, listHalaqah);
  const ng1 = getExplicitUstadzHalaqahGender(n1);
  const ng2 = getExplicitUstadzHalaqahGender(n2);
  if (ng1 && ng2 && ng1 !== ng2) return false;
  return n1.toLowerCase() === n2.toLowerCase();
}

// ================= INITIALIZATION =================
document.addEventListener('DOMContentLoaded', () => {
  try {
    if (new URLSearchParams(window.location.search).get('demo') === 'ustadz') {
      activateUstadzDemoSimulation('putra');
      return;
    }
  } catch (e) {}

  initUstadzStorage();
  checkUstadzPinProtection();
  initUstadzHeader();
  initUstadzDropdowns();
  
  // Mulai dalam keadaan bersih: nama santri baru muncul setelah ustadz mengklik namanya
  UstadzState.selectedUstadz = '';
  UstadzState.selectedSetoranUstadz = '';

  renderUstadzAll();
  autoSelectActiveSesi();
});

function initUstadzStorage() {
  const savedSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
  UstadzState.settings = { ...DEFAULT_SETTINGS, ...(savedSettings ? JSON.parse(savedSettings) : {}) };

  // Auto-upgrade ke data resmi jika data lokal masih template lama
  if (!UstadzState.settings.pengasuhPondok || UstadzState.settings.pengasuhPondok.includes('Ahmad Dahlan Masykur')) {
    UstadzState.settings.pengasuhPondok = DEFAULT_SETTINGS.pengasuhPondok;
  }
  const hasOldNicknames = (list) => Array.isArray(list) && list.some(k => 
    typeof k === 'string' && (
      k.includes('(Ust. Yogi)') || k.includes('(Ust. Kaffa)') || k.includes('(Ust. Haqi)') ||
      k.includes('(Ust. Sholah)') || k.includes('(Ust. Hafi)') || k.includes('(Ust. Alfan)') ||
      k.includes('(Ust. Rosyid)') || k.includes('(Ust. Bayu)') || k.includes('(Ust. Arul)') ||
      k.includes('(Ust. Muhith)') || k.includes('(Ust. Adin)') || k.includes('(Ust. Rizki)') ||
      k.includes('Misbakhul') || k.includes('M. Abdul Ghoffar Wijoyo') || k.includes('Aslamudin') ||
      k.includes('Ust. Fahmi') || k.includes('Ust. Burhan') || k.includes('Syafi\'ul Kholid')
    )
  );

  if (!UstadzState.settings.daftarHalaqahTahfidz || UstadzState.settings.daftarHalaqahTahfidz.length === 0 || 
      UstadzState.settings.daftarHalaqahTahfidz.some(h => h.includes('Wildan, Al-Hafidz')) ||
      hasOldNicknames(UstadzState.settings.daftarKelasBinnadzor) || hasOldNicknames(UstadzState.settings.daftarHalaqahTahfidz)) {
    UstadzState.settings.daftarHalaqahTahfidz = [ ...DEFAULT_SETTINGS.daftarHalaqahTahfidz ];
    UstadzState.settings.daftarKelasBinnadzor = [ ...DEFAULT_SETTINGS.daftarKelasBinnadzor ];
    UstadzState.settings.daftarHalaqahPascaTahfidz = [ ...DEFAULT_SETTINGS.daftarHalaqahPascaTahfidz ];
    UstadzState.settings.daftarHalaqah = [ ...DEFAULT_SETTINGS.daftarHalaqah ];
  }
  if (!UstadzState.settings.hariAktifSetoran) {
    UstadzState.settings.hariAktifSetoran = [...(DEFAULT_SETTINGS.hariAktifSetoran || ["Sabtu", "Ahad", "Senin", "Selasa", "Rabu"])];
  }
  if (!UstadzState.settings.hariLiburRutin) {
    UstadzState.settings.hariLiburRutin = [...(DEFAULT_SETTINGS.hariLiburRutin || ["Kamis", "Jumat"])];
  }
  if (!UstadzState.settings.daftarHariLiburKondisional) {
    UstadzState.settings.daftarHariLiburKondisional = [...(DEFAULT_SETTINGS.daftarHariLiburKondisional || [])];
  }

  if (!Array.isArray(UstadzState.settings.daftarKelasBinnadzorPutri)) {
    UstadzState.settings.daftarKelasBinnadzorPutri = [ ...(DEFAULT_SETTINGS.daftarKelasBinnadzorPutri || []) ];
  }
  if (!Array.isArray(UstadzState.settings.daftarHalaqahTahfidzPutri)) {
    UstadzState.settings.daftarHalaqahTahfidzPutri = [ ...(DEFAULT_SETTINGS.daftarHalaqahTahfidzPutri || []) ];
  }
  if (!Array.isArray(UstadzState.settings.daftarHalaqahPascaTahfidzPutri)) {
    UstadzState.settings.daftarHalaqahPascaTahfidzPutri = [ ...(DEFAULT_SETTINGS.daftarHalaqahPascaTahfidzPutri || []) ];
  }

  // Pastikan daftarHalaqah gabungan selalu sinkron dengan 6 kelompok Putra & Putri Pengaturan
  UstadzState.settings.daftarHalaqah = [
    ...(UstadzState.settings.daftarKelasBinnadzor || []),
    ...(UstadzState.settings.daftarKelasBinnadzorPutri || []),
    ...(UstadzState.settings.daftarHalaqahTahfidz || []),
    ...(UstadzState.settings.daftarHalaqahTahfidzPutri || []),
    ...(UstadzState.settings.daftarHalaqahPascaTahfidz || []),
    ...(UstadzState.settings.daftarHalaqahPascaTahfidzPutri || [])
  ];

  // Santri: hanya bersihkan ID contoh bawaan 2-3 digit (mis. STR-BNZ-01), JANGAN pernah hapus ID timestamp
  const isDummySantriId = id => typeof id === 'string' && /^STR-(BNZ|TFZ|PST)-\d{2,3}$/.test(id);
  const isDummySetoranId = id => typeof id === 'string' && id.startsWith('SET-10');
  const isDummyAbsensiId = id => typeof id === 'string' && id.startsWith('ABS-20');

  const savedSantri = localStorage.getItem(STORAGE_KEYS.SANTRI);
  const deletedSantriIds = (typeof getDeletedSantriIds === 'function') ? getDeletedSantriIds() : [];
  if (savedSantri !== null) {
    try {
      UstadzState.santri = JSON.parse(savedSantri).filter(s => s && s.id && !deletedSantriIds.includes(s.id) && !isDummySantriId(s.id));
    } catch (e) {
      UstadzState.santri = [];
    }
  } else {
    UstadzState.santri = (SAMPLE_SANTRI || []).filter(s => !deletedSantriIds.includes(s.id) && !isDummySantriId(s.id));
    localStorage.setItem(STORAGE_KEYS.SANTRI, JSON.stringify(UstadzState.santri));
  }

  // Normalisasi dan standardisasi halaqah santri secara cerdas (tidak pernah mengosongkan/menghapus halaqah)
  let ustUpdated = false;
  UstadzState.santri.forEach(s => {
    if (s.kelasSekolah === undefined) {
      s.kelasSekolah = '';
    }
    if (s && s.halaqah) {
      const normH = normalizeHalaqah(s.halaqah, UstadzState.settings.daftarHalaqah);
      if (normH && normH !== s.halaqah) {
        s.halaqah = normH;
        ustUpdated = true;
      }
    }
  });
  if (ustUpdated) {
    try {
      localStorage.setItem(STORAGE_KEYS.SANTRI, JSON.stringify(UstadzState.santri));
    } catch(e) {}
  }

  const savedSetoran = localStorage.getItem(STORAGE_KEYS.SETORAN);
  if (savedSetoran) {
    try {
      UstadzState.setoran = JSON.parse(savedSetoran).filter(s => s && s.id && !isDummySetoranId(s.id) && !isDummySantriId(s.santriId));
    } catch (e) {
      UstadzState.setoran = [];
    }
  } else {
    UstadzState.setoran = [];
  }

  const savedAbsensi = localStorage.getItem(STORAGE_KEYS.ABSENSI);
  if (savedAbsensi) {
    try {
      UstadzState.absensi = JSON.parse(savedAbsensi).filter(a => a && a.id && !isDummyAbsensiId(a.id) && !isDummySantriId(a.santriId));
    } catch (e) {
      UstadzState.absensi = [];
    }
  } else {
    UstadzState.absensi = [];
  }
}

function saveUstadzStorage(saveSantri = false) {
  if (window.isUstadzDemoMode) return;
  localStorage.setItem(STORAGE_KEYS.ABSENSI, JSON.stringify(UstadzState.absensi));
  localStorage.setItem(STORAGE_KEYS.SETORAN, JSON.stringify(UstadzState.setoran));
  if (saveSantri) {
    localStorage.setItem(STORAGE_KEYS.SANTRI, JSON.stringify(UstadzState.santri));
  }
  if (typeof pushLocalToCloud === 'function') pushLocalToCloud();
}

// ================= ATURAN TASMI' GOLONGAN KHUSUS SANTRI PUTRI (1 JUZ & 5 JUZ) =================
function evaluateUstadzTasmiGolonganPutri(santri) {
  const empty = {
    applies: false,
    juzZiyadahList: [],
    passed1Juz: [],
    passed5Juz: [],
    pending1JuzList: [],
    pending5JuzList: [],
    pending5JuzForNext: [],
    totalJuz: 0,
    canAddNewJuz: true,
    nextRequired: null
  };
  if (!santri || santri.program !== 'Tahfidz' || getUstadzSantriGender(santri) !== 'P') {
    return empty;
  }

  const tp = santri.tahfidzProgress || {};
  const toUniqueJuz = (arr) => Array.from(new Set(
    (Array.isArray(arr) ? arr : [])
      .map(n => parseInt(n, 10))
      .filter(n => !isNaN(n) && n >= 1 && n <= 30)
  )).sort((a, b) => a - b);

  const juzZiyadahList = toUniqueJuz(tp.juzZiyadahList);
  const passed1Juz = toUniqueJuz([...(tp.tasmiGolongan1Juz || []), ...(tp.juzMutqinList || [])]);
  const passed5Juz = Array.from(new Set(
    (Array.isArray(tp.tasmiGolongan5Juz) ? tp.tasmiGolongan5Juz : [])
      .map(n => parseInt(n, 10))
      .filter(n => [5, 10, 15, 20, 25, 30].includes(n))
  )).sort((a, b) => a - b);

  const passed1Set = new Set(passed1Juz);
  const pending1JuzList = juzZiyadahList.filter(j => !passed1Set.has(j));

  const totalJuz = Math.max(juzZiyadahList.length, parseInt(tp.totalJuzHafal, 10) || 0);
  const pending5JuzList = [5, 10, 15, 20, 25, 30].filter(m => totalJuz >= m && !passed5Juz.includes(m));
  const pending5JuzForNext = [5, 10, 15, 20, 25].filter(m => totalJuz >= m && !passed5Juz.includes(m));
  const canAddNewJuz = pending1JuzList.length === 0 && pending5JuzForNext.length === 0;

  let nextRequired = null;
  if (pending1JuzList.length > 0) {
    nextRequired = { golongan: '1 Juz', target: pending1JuzList[0], label: `Golongan 1 Juz (Juz ${pending1JuzList[0]})` };
  } else if (pending5JuzList.length > 0) {
    nextRequired = { golongan: '5 Juz', target: pending5JuzList[0], label: `Golongan 5 Juz (Tahap ${pending5JuzList[0]} Juz)` };
  }

  return {
    applies: true,
    juzZiyadahList,
    passed1Juz,
    passed5Juz,
    pending1JuzList,
    pending5JuzList,
    pending5JuzForNext,
    totalJuz,
    canAddNewJuz,
    nextRequired
  };
}

function checkUstadzTasmiGolonganPutriForZiyadah(santri, targetJuz) {
  const info = evaluateUstadzTasmiGolonganPutri(santri);
  const juzNo = parseInt(targetJuz, 10);
  if (!info.applies || isNaN(juzNo) || juzNo < 1 || juzNo > 30) {
    return { allowed: true, info };
  }
  if (info.juzZiyadahList.includes(juzNo)) {
    return { allowed: true, info };
  }
  if (info.pending1JuzList.length > 0) {
    const jPending = info.pending1JuzList.join(', ');
    return {
      allowed: false,
      type: '1 Juz',
      target: info.pending1JuzList[0],
      info,
      message: `Untuk Santri Putri, sebelum menambah Juz baru (Juz ${juzNo}), ananda wajib lulus Ujian Tasmi' Golongan 1 Juz untuk Juz ${jPending} terlebih dahulu.`
    };
  }
  if (info.pending5JuzForNext.length > 0) {
    const m5 = info.pending5JuzForNext[0];
    return {
      allowed: false,
      type: '5 Juz',
      target: m5,
      info,
      message: `Ananda telah mencapai ${info.totalJuz} Juz. Untuk Santri Putri, wajib lulus Ujian Tasmi' Golongan 5 Juz (Tahap ${m5} Juz) terlebih dahulu sebelum lanjut menambah Juz ${juzNo}.`
    };
  }
  return { allowed: true, info };
}

function updateUstadzSetoranTasmiPutriBanner() {
  const box = document.getElementById('ustadzSetoranTasmiPutriBox');
  if (!box) return;
  const santriId = document.getElementById('formSetoranSantri')?.value;
  const jenis = document.getElementById('formSetoranJenis')?.value || '';
  const juz = parseInt(document.getElementById('formSetoranJuz')?.value, 10);
  const santri = (UstadzState.santri || []).find(s => s.id === santriId);
  const info = evaluateUstadzTasmiGolonganPutri(santri);

  if (!info.applies) {
    box.style.display = 'none';
    box.innerHTML = '';
    return;
  }

  const gate = jenis === 'Ziyadah' ? checkUstadzTasmiGolonganPutriForZiyadah(santri, juz) : { allowed: true, info };
  if (!gate.allowed) {
    box.style.display = 'block';
    box.innerHTML = `
      <div style="background:#fff1f2; border:1.5px solid #fda4af; border-radius:10px; padding:10px 12px; font-size:12px; color:#9f1239; line-height:1.45;">
        <div style="font-weight:800; margin-bottom:3px;">🔒 Belum Boleh Tambah Juz ${juz} (Tasmi' Golongan Putri)</div>
        <div>${escapeHtml(gate.message)}</div>
        <div style="font-size:11px; color:#881337; margin-top:4px;">💡 Catat kelulusan di Panel Pengurus → Ujian → <strong>Tasmi' Golongan Putri</strong>, atau pilih Muraja'ah / lanjutkan juz aktif.</div>
      </div>
    `;
  } else if (info.nextRequired) {
    box.style.display = 'block';
    box.innerHTML = `
      <div style="background:#fdf2f8; border:1px solid #fbcfe8; border-radius:10px; padding:8px 11px; font-size:11.5px; color:#831843; line-height:1.45;">
        <strong>🧕 Tasmi' Golongan Putri:</strong> Total <strong>${info.totalJuz} Juz</strong> • Wajib lulus <strong>${escapeHtml(info.nextRequired.label)}</strong> sebelum naik juz baru. (Setoran juz aktif &amp; Muraja'ah tetap bisa dicatat).
      </div>
    `;
  } else {
    box.style.display = 'block';
    box.innerHTML = `
      <div style="background:#ecfdf5; border:1px solid #a7f3d0; border-radius:10px; padding:8px 11px; font-size:11.5px; color:#065f46;">
        ✅ <strong>Tasmi' Golongan Putri Tuntas</strong> (${info.passed1Juz.length} Juz lulus 1J${info.passed5Juz.length ? ' • 5J: ' + info.passed5Juz.map(m => m + 'J').join(', ') : ''}) — Boleh tambah juz baru.
      </div>
    `;
  }
}
window.updateUstadzSetoranTasmiPutriBanner = updateUstadzSetoranTasmiPutriBanner;

// ================= PWA INSTALL & SERVICE WORKER (PANEL USTADZ) =================
let deferredUstadzPwaPrompt = null;

function isRunningStandalonePwa() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function updatePwaInstallButtonsVisibility() {
  const standalone = isRunningStandalonePwa();
  ['btnInstallPwaTopbar', 'btnInstallPwaPersonal', 'btnInstallPwaLogin'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    if (standalone) {
      el.style.display = 'none';
    } else if (id === 'btnInstallPwaLogin') {
      el.style.display = 'block';
    } else {
      el.style.display = 'inline-flex';
    }
  });
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredUstadzPwaPrompt = e;
    updatePwaInstallButtonsVisibility();
  });
  window.addEventListener('appinstalled', () => {
    deferredUstadzPwaPrompt = null;
    updatePwaInstallButtonsVisibility();
    if (typeof showToast === 'function') showToast('Aplikasi Panel Ustadz berhasil terpasang di layar utama HP!', 'success');
  });
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw-ustadz.js').catch(() => {});
      updatePwaInstallButtonsVisibility();
    });
  }
}

async function triggerInstallPwaUstadz() {
  if (deferredUstadzPwaPrompt) {
    try {
      deferredUstadzPwaPrompt.prompt();
      const choice = await deferredUstadzPwaPrompt.userChoice;
      deferredUstadzPwaPrompt = null;
      if (choice && choice.outcome === 'accepted') {
        updatePwaInstallButtonsVisibility();
        return;
      }
    } catch (e) {}
  }
  const guide = document.getElementById('modalPwaInstallGuide');
  if (guide) {
    guide.style.display = 'flex';
    guide.classList.add('active');
  }
}

function closePwaInstallGuide() {
  const guide = document.getElementById('modalPwaInstallGuide');
  if (guide) {
    guide.style.display = 'none';
    guide.classList.remove('active');
  }
}
window.triggerInstallPwaUstadz = triggerInstallPwaUstadz;
window.closePwaInstallGuide = closePwaInstallGuide;

// ================= FIREBASE AUTH PROTECTION (KODE NAMA + PIN 6 DIGIT & BADAL MODE) =================
const USTADZ_SHARED_AUTH_EMAIL = 'asatidz@sunanbonang.pondok.id';
const USTADZ_PERSONAL_DOMAIN = '@ustadz.sunanbonang.pondok.id';
const USTADZ_LOCKOUT_KEY = 'sitahfidz_ustadz_lockout_state';
let ustadzLoginSharedMode = false;

function getUstadzLockoutState() {
  try {
    const raw = localStorage.getItem(USTADZ_LOCKOUT_KEY);
    return raw ? JSON.parse(raw) : { fails: 0, lockedUntil: 0 };
  } catch (e) {
    return { fails: 0, lockedUntil: 0 };
  }
}

function saveUstadzLockoutState(st) {
  try { localStorage.setItem(USTADZ_LOCKOUT_KEY, JSON.stringify(st)); } catch (e) {}
}

function toggleUstadzLoginMode() {
  ustadzLoginSharedMode = !ustadzLoginSharedMode;
  const userGroup = document.getElementById('ustadzUsernameGroup');
  const pinLabel = document.getElementById('ustadzPinLabel');
  const sub = document.getElementById('ustadzLoginSubtitle');
  const btnToggle = document.getElementById('btnToggleSharedPinMode');
  const userInput = document.getElementById('inputUstadzUsername');
  if (ustadzLoginSharedMode) {
    if (userGroup) userGroup.style.display = 'none';
    if (userInput) userInput.required = false;
    if (pinLabel) pinLabel.textContent = 'PIN Bersama Asatidz';
    if (sub) sub.innerHTML = 'Mode cadangan: masukkan <strong>PIN Bersama Asatidz</strong> dari Admin Pondok.';
    if (btnToggle) btnToggle.textContent = '← Masuk pakai Kode Nama & PIN Pribadi';
  } else {
    if (userGroup) userGroup.style.display = 'block';
    if (userInput) userInput.required = true;
    if (pinLabel) pinLabel.textContent = 'PIN Pribadi (6 Digit)';
    if (sub) sub.innerHTML = 'Masukkan <strong>Kode Nama</strong> dan <strong>PIN Pribadi (6 Digit)</strong> yang diberikan oleh Admin Pondok.';
    if (btnToggle) btnToggle.textContent = 'Masuk dengan PIN Bersama';
  }
}
window.toggleUstadzLoginMode = toggleUstadzLoginMode;

function resolvePersonalUstadzProfile(fbUser) {
  if (!fbUser || !fbUser.email) return null;
  const email = String(fbUser.email).trim().toLowerCase();
  if (!email.endsWith(USTADZ_PERSONAL_DOMAIN)) return null;
  const username = email.slice(0, email.length - USTADZ_PERSONAL_DOMAIN.length);
  const accounts = Array.isArray(UstadzState.settings.ustadzAccounts) ? UstadzState.settings.ustadzAccounts : [];
  const found = accounts.find(a => a && String(a.username || '').trim().toLowerCase() === username);
  if (found) return found;
  return { username, name: username, halaqah: '', active: true, _pendingLookup: true };
}

function getUstadzAccountHalaqahList(acc) {
  if (!acc) return [];
  const raw = [];
  if (Array.isArray(acc.halaqahList)) {
    acc.halaqahList.forEach(h => { if (h && String(h).trim()) raw.push(String(h).trim()); });
  }
  if (acc.halaqah && String(acc.halaqah).trim()) {
    raw.unshift(String(acc.halaqah).trim());
  }
  const seen = new Set();
  return raw.filter(h => {
    const k = h.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function isOwnHalaqahForUstadz(halaqahName, acc = UstadzState.loggedInUstadz) {
  if (!halaqahName || !acc) return false;
  const mine = getUstadzAccountHalaqahList(acc);
  return mine.some(h => isSameHalaqah(h, halaqahName));
}

function isInBadalMode() {
  const me = UstadzState.loggedInUstadz;
  const mine = getUstadzAccountHalaqahList(me);
  if (mine.length === 0) return false;
  if (!UstadzState.selectedUstadz) return false;
  return !isOwnHalaqahForUstadz(UstadzState.selectedUstadz, me);
}

function getEffectivePenyimakLabel(santriObj = null) {
  const me = UstadzState.loggedInUstadz;
  if (me && me.name) {
    const mine = getUstadzAccountHalaqahList(me);
    const isSantriLain = santriObj && santriObj.halaqah && mine.length > 0
      ? !isOwnHalaqahForUstadz(santriObj.halaqah, me)
      : isInBadalMode();
    return isSantriLain ? `${me.name} (Badal)` : me.name;
  }
  return UstadzState.selectedUstadz || UstadzState.settings.kepalaTahfidz || 'Ustadz Pembimbing';
}

function populateBadalHalaqahSelect() {
  const sel = document.getElementById('selectBadalHalaqah');
  if (!sel) return;
  const me = UstadzState.loggedInUstadz;
  const mine = getUstadzAccountHalaqahList(me);
  const all = getDaftarUstadzHalaqah('');
  const prev = sel.value;
  sel.innerHTML = '<option value="">-- Pilih Halaqah / Kelas Guru Lain --</option>' + all
    .filter(item => mine.length === 0 || !isOwnHalaqahForUstadz(item.name, me))
    .map(item => `<option value="${escapeHtml(item.name)}">${item.jenisKelamin === 'P' ? '[Putri] ' : '[Putra] '}${escapeHtml(item.name)} (${item.count} santri)</option>`)
    .join('');
  if (prev) sel.value = prev;
}

function pilihHalaqahSaya(halaqahName) {
  if (!halaqahName) return;
  toggleBadalPickerBar(false);
  // Pastikan filter gender tidak menyembunyikan halaqah binaan sendiri (Putra/Putri)
  const elAbs = document.getElementById('absensiFilterGender');
  const elSet = document.getElementById('setoranFilterGender');
  if (elAbs && elAbs.value) elAbs.value = '';
  if (elSet && elSet.value) elSet.value = '';
  UstadzState._lastOwnHalaqah = halaqahName;
  pilihMyUstadz(halaqahName);
  updateUstadzPersonalBarUI();
}
window.pilihHalaqahSaya = pilihHalaqahSaya;

function updateUstadzPersonalBarUI() {
  const bar = document.getElementById('ustadzPersonalBar');
  if (!bar) return;
  const me = UstadzState.loggedInUstadz;
  const mine = getUstadzAccountHalaqahList(me);
  if (!me || mine.length === 0) {
    bar.style.display = 'none';
    return;
  }
  bar.style.display = 'block';
  const nameEl = document.getElementById('ustadzPersonalNameDisplay');
  const badgeEl = document.getElementById('ustadzPersonalModeBadge');
  const badalBanner = document.getElementById('ustadzBadalActiveBanner');
  const badalText = document.getElementById('ustadzBadalActiveText');
  const btnSaya = document.getElementById('btnModeSantriSaya');
  const btnBadal = document.getElementById('btnModeBadalGuru');
  const multiBar = document.getElementById('ustadzMultiHalaqahBar');
  const multiBtns = document.getElementById('ustadzMultiHalaqahBtns');
  const badalNow = isInBadalMode();

  if (nameEl) nameEl.textContent = me.name || mine[0];
  if (badgeEl) {
    if (badalNow) {
      badgeEl.textContent = 'Mode Badal Aktif';
    } else if (mine.length > 1) {
      const activeG = getUstadzHalaqahGender(UstadzState.selectedUstadz || mine[0]);
      badgeEl.textContent = activeG === 'P' ? 'Halaqah Putri' : 'Halaqah Putra';
    } else {
      badgeEl.textContent = 'Halaqah Saya';
    }
    badgeEl.style.background = badalNow ? '#fef08a' : 'rgba(255,255,255,0.16)';
    badgeEl.style.color = badalNow ? '#78350f' : '#ffffff';
  }
  if (btnSaya) {
    btnSaya.style.background = badalNow ? 'rgba(255,255,255,0.16)' : '#ffffff';
    btnSaya.style.color = badalNow ? '#ffffff' : '#0a3629';
  }
  if (btnBadal) {
    btnBadal.style.background = badalNow ? '#fef08a' : 'rgba(254,240,138,0.18)';
    btnBadal.style.color = badalNow ? '#78350f' : '#fef08a';
  }
  if (multiBar && multiBtns) {
    if (mine.length > 1) {
      const allHalaqah = getDaftarUstadzHalaqah('');
      const genders = mine.map(h => getUstadzHalaqahGender(h));
      const allDistinctGenders = new Set(genders).size === mine.length;
      multiBar.style.display = 'flex';
      multiBtns.innerHTML = mine.map((h, idx) => {
        const isActive = !badalNow && isSameHalaqah(UstadzState.selectedUstadz, h);
        const match = allHalaqah.find(x => isSameHalaqah(x.name, h));
        const cnt = match ? match.count : (UstadzState.santri || []).filter(s => isSameHalaqah(s.halaqah, h)).length;
        const gLabel = genders[idx] === 'P' ? 'Putri' : 'Putra';
        const btnLabel = allDistinctGenders
          ? `${gLabel} (${cnt} Santri)`
          : `${gLabel} • ${h} (${cnt})`;
        const activeStyle = isActive
          ? 'background:#ffffff; color:#0a3629; border:1px solid #ffffff; font-weight:800;'
          : 'background:rgba(255,255,255,0.14); color:#ffffff; border:1px solid rgba(255,255,255,0.32); font-weight:600;';
        return `<button type="button" onclick="pilihHalaqahSaya('${escapeHtml(h).replace(/'/g, "\\'")}')" title="${escapeHtml(h)}" style="padding:5px 12px; border-radius:999px; font-size:11.5px; cursor:pointer; transition:all .15s; ${activeStyle}">${escapeHtml(btnLabel)}</button>`;
      }).join('');
    } else {
      multiBar.style.display = 'none';
      multiBtns.innerHTML = '';
    }
  }
  if (badalBanner) {
    badalBanner.style.display = badalNow ? 'flex' : 'none';
    if (badalNow && badalText) {
      badalText.textContent = `Mode Badal: Membuka "${UstadzState.selectedUstadz}" • Disimak oleh ${me.name} (Badal)`;
    }
  }
  populateBadalHalaqahSelect();
  updatePwaInstallButtonsVisibility();
}

function toggleBadalPickerBar(forceState) {
  const picker = document.getElementById('ustadzBadalPickerBar');
  if (!picker) return;
  const next = typeof forceState === 'boolean' ? forceState : (picker.style.display === 'none' || !picker.style.display);
  picker.style.display = next ? 'block' : 'none';
  if (next) populateBadalHalaqahSelect();
}

function pilihHalaqahBadal(halaqahName) {
  if (!halaqahName) return;
  toggleBadalPickerBar(false);
  const elAbs = document.getElementById('absensiFilterGender');
  const elSet = document.getElementById('setoranFilterGender');
  if (elAbs && elAbs.value) elAbs.value = '';
  if (elSet && elSet.value) elSet.value = '';
  pilihMyUstadz(halaqahName);
  updateUstadzPersonalBarUI();
  showToast(`Mode Badal aktif untuk "${halaqahName}". Absen & setoran tercatat atas nama Anda.`, 'info');
}

function kembaliKeHalaqahSaya() {
  const me = UstadzState.loggedInUstadz;
  const mine = getUstadzAccountHalaqahList(me);
  toggleBadalPickerBar(false);
  if (mine.length > 0) {
    const target = (UstadzState._lastOwnHalaqah && isOwnHalaqahForUstadz(UstadzState._lastOwnHalaqah, me))
      ? UstadzState._lastOwnHalaqah
      : mine[0];
    pilihHalaqahSaya(target);
  }
}
window.toggleBadalPickerBar = toggleBadalPickerBar;
window.pilihHalaqahBadal = pilihHalaqahBadal;
window.kembaliKeHalaqahSaya = kembaliKeHalaqahSaya;

function applyLoggedInPersonalUstadzMode() {
  const fbUser = (typeof getFirebaseAuthUser === 'function') ? getFirebaseAuthUser() : null;
  const profile = resolvePersonalUstadzProfile(fbUser);
  if (!profile) {
    UstadzState.loggedInUstadz = null;
    UstadzState._personalAutoSelectedFor = '';
    updateUstadzPersonalBarUI();
    return;
  }
  if (profile.active === false) {
    UstadzState.loggedInUstadz = null;
    UstadzState._personalAutoSelectedFor = '';
    showToast('Akun login ustadz Anda sedang dinonaktifkan oleh Admin Pondok.', 'error');
    if (typeof signOutFirebaseAuth === 'function') signOutFirebaseAuth().catch(() => {});
    return;
  }
  UstadzState.loggedInUstadz = profile;
  const mine = getUstadzAccountHalaqahList(profile);
  if (mine.length > 0 && (UstadzState._personalAutoSelectedFor !== profile.username || !UstadzState.selectedUstadz)) {
    UstadzState._personalAutoSelectedFor = profile.username;
    UstadzState._lastOwnHalaqah = mine[0];
    pilihMyUstadz(mine[0]);
  }
  updateUstadzPersonalBarUI();
  syncUstadzWorkspaceVisibility();
}

function checkUstadzPinProtection() {
  if (window.isUstadzDemoMode) return;
  const isProtected = UstadzState.settings.isPinProtected !== false;
  const fbUser = (typeof getFirebaseAuthUser === 'function') ? getFirebaseAuthUser() : null;
  const isUnlocked = Boolean(fbUser && fbUser.email);
  const overlay = document.getElementById('pinLockOverlay');

  if (overlay) {
    if (isProtected && !isUnlocked) {
      overlay.style.display = 'flex';
      overlay.classList.add('active');
    } else {
      overlay.style.display = 'none';
      overlay.classList.remove('active');
    }
  }
  updatePwaInstallButtonsVisibility();
  if (isUnlocked) applyLoggedInPersonalUstadzMode();
}

window.onFirebaseAuthUserChanged = function(fbUser) {
  if (fbUser && fbUser.email) {
    sessionStorage.setItem('sitahfidz_ustadz_unlocked', 'true');
  } else {
    sessionStorage.removeItem('sitahfidz_ustadz_unlocked');
    UstadzState.loggedInUstadz = null;
  }
  checkUstadzPinProtection();
};

async function handleVerifyUstadzPin(e) {
  e.preventDefault();
  const userEl = document.getElementById('inputUstadzUsername');
  const passEl = document.getElementById('inputUstadzPin');
  const rememberEl = document.getElementById('ustadzRememberDevice');
  const rawUser = userEl ? userEl.value.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '') : '';
  const inputPin = passEl ? passEl.value.trim() : '';
  const shouldRemember = rememberEl ? rememberEl.checked : true;
  const errorMsg = document.getElementById('pinErrorMsg');
  if (errorMsg) errorMsg.style.display = 'none';

  // Proteksi anti-iseng: kunci 15 menit setelah 5x percobaan salah
  const lockSt = getUstadzLockoutState();
  if (lockSt.lockedUntil && Date.now() < lockSt.lockedUntil) {
    const minsLeft = Math.max(1, Math.ceil((lockSt.lockedUntil - Date.now()) / 60000));
    if (errorMsg) {
      errorMsg.style.display = 'block';
      errorMsg.textContent = `Terlalu banyak percobaan salah. Coba lagi dalam ${minsLeft} menit.`;
    }
    return;
  }

  if (!ustadzLoginSharedMode && (!rawUser || rawUser.length < 3)) {
    if (errorMsg) {
      errorMsg.style.display = 'block';
      errorMsg.textContent = 'Masukkan Kode Nama Ustadz terlebih dahulu (misal: misbah).';
    }
    if (userEl) userEl.focus();
    return;
  }

  if (!inputPin || inputPin.length < 6) {
    if (errorMsg) {
      errorMsg.style.display = 'block';
      errorMsg.textContent = 'PIN minimal 6 digit/karakter.';
    }
    return;
  }

  const targetEmail = ustadzLoginSharedMode
    ? USTADZ_SHARED_AUTH_EMAIL
    : (rawUser + USTADZ_PERSONAL_DOMAIN);

  const submitBtn = document.getElementById('btnSubmitUstadzLogin') || document.querySelector('#pinLockOverlay button[type="submit"]');
  const oldText = submitBtn ? submitBtn.innerHTML : '';
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = 'Memverifikasi ke Server...';
  }

  try {
    if (typeof signInFirebaseEmail !== 'function') {
      throw { code: 'auth/unavailable', message: 'Layanan Firebase Authentication belum termuat.' };
    }
    await signInFirebaseEmail(targetEmail, inputPin, shouldRemember);
    saveUstadzLockoutState({ fails: 0, lockedUntil: 0 });
    sessionStorage.setItem('sitahfidz_ustadz_unlocked', 'true');
    const overlay = document.getElementById('pinLockOverlay');
    if (overlay) {
      overlay.style.display = 'none';
      overlay.classList.remove('active');
    }
    if (passEl) passEl.value = '';
    applyLoggedInPersonalUstadzMode();
    const greet = UstadzState.loggedInUstadz?.name ? `Ahlan wa Sahlan, ${UstadzState.loggedInUstadz.name}!` : 'Akses Panel Ustadz Terbuka! Selamat Mengajar.';
    showToast(greet, "success");
  } catch (err) {
    const cur = getUstadzLockoutState();
    const nextFails = (cur.fails || 0) + 1;
    let lockedUntil = 0;
    if (nextFails >= 5) {
      lockedUntil = Date.now() + 15 * 60 * 1000;
    }
    saveUstadzLockoutState({ fails: nextFails >= 5 ? 0 : nextFails, lockedUntil });

    let msg = ustadzLoginSharedMode
      ? 'PIN Bersama salah! Hubungi Admin Pondok.'
      : `Kode Nama atau PIN salah! (Sisa percobaan: ${Math.max(0, 5 - nextFails)})`;
    if (nextFails >= 5 || (err && err.code === 'auth/too-many-requests')) {
      msg = 'Terlalu banyak percobaan salah. Login dikunci 15 menit demi keamanan.';
    } else if (err && err.code === 'auth/network-request-failed') {
      msg = 'Koneksi internet terputus. Periksa jaringan lalu coba lagi.';
    }
    if (errorMsg) {
      errorMsg.style.display = 'block';
      errorMsg.textContent = msg;
    }
    if (passEl) {
      passEl.value = '';
      if (typeof passEl.focus === 'function') passEl.focus();
    }
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = oldText;
    }
  }
}

async function lockUstadzPanel() {
  if (window.isUstadzDemoMode) {
    previewUstadzDemoLoginScreen(true);
    return;
  }
  if (confirm("Keluar dan kunci kembali halaman Panel Ustadz?")) {
    sessionStorage.removeItem('sitahfidz_ustadz_unlocked');
    try {
      if (typeof signOutFirebaseAuth === 'function') await signOutFirebaseAuth();
    } catch (e) {}
    window.location.reload();
  }
}

// ================= HEADER & UI =================
function initUstadzHeader() {
  const elName = document.getElementById('headerPondokName');
  if (elName) elName.textContent = UstadzState.settings.namaPondok || "Pondok Pesantren Tahfidz Al-Qur'an";

  const elDate = document.getElementById('headerCurrentDate');
  if (elDate) {
    const today = new Date();
    elDate.textContent = today.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  // Logo
  const logoWrap = document.getElementById('headerLogoWrap');
  if (logoWrap) {
    if (UstadzState.settings.logoPondok) {
      logoWrap.innerHTML = `<img src="${UstadzState.settings.logoPondok}" alt="Logo" class="pondok-logo-img" style="width:48px; height:48px; max-width:48px; max-height:48px; object-fit:contain; background:transparent; display:block;">`;
    } else {
      logoWrap.innerHTML = `<span class="pondok-logo-placeholder" style="font-size:26px;">🕌</span>`;
    }
  }
}

function initUstadzDropdowns() {
  const tanggalInput = document.getElementById('absensiTanggal');
  if (tanggalInput && !tanggalInput.value) {
    tanggalInput.value = new Date().toISOString().split('T')[0];
  }

  const selectSesi = document.getElementById('absensiSesi');
  if (selectSesi) {
    selectSesi.innerHTML = '';
    (UstadzState.settings.sesiSetoran || []).forEach(sesi => {
      const opt = document.createElement('option');
      opt.value = sesi;
      opt.textContent = sesi;
      selectSesi.appendChild(opt);
    });
  }
}

function autoSelectActiveSesi() {
  const hour = new Date().getHours();
  const selectSesi = document.getElementById('absensiSesi');
  if (!selectSesi) return;

  const sesis = UstadzState.settings.sesiSetoran || [];
  if (sesis.length === 0) return;

  if (hour >= 4 && hour < 10) {
    selectSesi.value = sesis[0] || '';
  } else if (hour >= 14 && hour < 18) {
    selectSesi.value = sesis[1] || sesis[0] || '';
  } else if (hour >= 18 || hour < 4) {
    selectSesi.value = sesis[2] || sesis[1] || sesis[0] || '';
  }

  const headerSesi = document.getElementById('headerActiveSession');
  if (headerSesi) headerSesi.textContent = selectSesi.value.split(' ')[0] || 'Shubuh';
  updateAbsensiFilterSummary();
}

function toggleUstadzFilterPanel(forceOpen) {
  const panel = document.getElementById('panelFilterJadwalUstadz');
  const icon = document.getElementById('iconToggleFilterJadwal');
  const btn = document.getElementById('btnToggleFilterJadwal');
  if (!panel) return;
  const shouldOpen = typeof forceOpen === 'boolean'
    ? forceOpen
    : (panel.style.display === 'none' || !panel.style.display);
  panel.style.display = shouldOpen ? 'block' : 'none';
  if (icon) icon.textContent = shouldOpen ? '▴' : '▾';
  if (btn) {
    btn.style.background = shouldOpen ? '#ecfdf5' : '#fff';
    btn.style.borderColor = shouldOpen ? '#10b981' : '#cbd5e1';
  }
}
window.toggleUstadzFilterPanel = toggleUstadzFilterPanel;

function updateAbsensiFilterSummary() {
  const summaryEl = document.getElementById('absensiFilterSummaryText');
  const tanggalVal = document.getElementById('absensiTanggal')?.value || new Date().toISOString().split('T')[0];
  const sesiVal = document.getElementById('absensiSesi')?.value || '';
  const shortSesi = sesiVal ? sesiVal.split('(')[0].trim() : 'Sesi Aktif';

  const headerSesi = document.getElementById('headerActiveSession');
  if (headerSesi && shortSesi) headerSesi.textContent = shortSesi.split(' ')[0] || shortSesi;

  if (summaryEl) {
    const tglLabel = typeof formatTanggalIndo === 'function' ? formatTanggalIndo(tanggalVal) : tanggalVal;
    summaryEl.textContent = `${tglLabel} • ${shortSesi}`;
  }
}
window.updateAbsensiFilterSummary = updateAbsensiFilterSummary;

function toggleModalSetoranJadwal(forceOpen) {
  const fields = document.getElementById('modalSetoranJadwalFields');
  const btn = document.getElementById('btnToggleModalJadwal');
  if (!fields) return;
  const shouldOpen = typeof forceOpen === 'boolean'
    ? forceOpen
    : (fields.style.display === 'none' || !fields.style.display);
  fields.style.display = shouldOpen ? 'flex' : 'none';
  if (btn) btn.textContent = shouldOpen ? '✓ Selesai' : '✏️ Ubah Tanggal/Sesi';
}
window.toggleModalSetoranJadwal = toggleModalSetoranJadwal;

function updateModalSetoranJadwalSummary() {
  const el = document.getElementById('modalSetoranJadwalSummary');
  if (!el) return;
  const tgl = document.getElementById('formSetoranTanggal')?.value || '';
  const sesi = document.getElementById('formSetoranSesi')?.value || '';
  const tglLabel = tgl && typeof formatTanggalIndo === 'function' ? formatTanggalIndo(tgl) : (tgl || '-');
  const sesiLabel = sesi ? sesi.split('(')[0].trim() : '-';
  el.textContent = `${tglLabel} • ${sesiLabel}`;
}
window.updateModalSetoranJadwalSummary = updateModalSetoranJadwalSummary;

function switchUstadzTab(tabId) {
  UstadzState.currentTab = tabId;
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));

  const btnActive = document.getElementById(`tabBtn-${tabId}`);
  if (btnActive) btnActive.classList.add('active');

  const paneActive = document.getElementById(`pane-${tabId}`);
  if (paneActive) paneActive.classList.add('active');

  if (tabId === 'absensi') {
    renderAbsensiUstadzChips();
    renderPresensiTable();
  }
  if (tabId === 'setoran') {
    renderSetoranUstadzChips();
    renderSetoranTable();
  }
}

function renderUstadzAll() {
  if (typeof applyLoggedInPersonalUstadzMode === 'function') {
    applyLoggedInPersonalUstadzMode();
  }
  renderAbsensiUstadzChips();
  renderPresensiTable();
  renderSetoranUstadzChips();
  renderSetoranTable();
  initInteractiveCardClicks();
}

function initInteractiveCardClicks() {
  const selectors = '.stat-card, .dashboard-card, .summary-card, .feature-card, .widget-card';
  document.querySelectorAll(selectors).forEach(card => {
    if (card.dataset.hasClickBounce) return;
    card.dataset.hasClickBounce = 'true';
    card.addEventListener('click', (e) => {
      if (e.target.closest('input, textarea, select, a, button, [onclick]')) return;
      card.classList.remove('widget-click-active');
      void card.offsetWidth;
      card.classList.add('widget-click-active');
      setTimeout(() => card.classList.remove('widget-click-active'), 450);
    });
  });
}

// ================= LIST OF USTADZ & CLASSES =================
function getUstadzHalaqahGender(halaqahName) {
  if (!halaqahName || typeof halaqahName !== 'string') return 'L';
  const target = halaqahName.trim().toLowerCase();
  if (!target) return 'L';
  const s = UstadzState.settings || (typeof DEFAULT_SETTINGS !== 'undefined' ? DEFAULT_SETTINGS : {});
  const putriLists = [
    ...(s.daftarKelasBinnadzorPutri || []),
    ...(s.daftarHalaqahTahfidzPutri || []),
    ...(s.daftarHalaqahPascaTahfidzPutri || [])
  ];
  if (putriLists.some(h => h && h.trim().toLowerCase() === target)) return 'P';
  const putraLists = [
    ...(s.daftarKelasBinnadzor || []),
    ...(s.daftarHalaqahTahfidz || []),
    ...(s.daftarHalaqahPascaTahfidz || [])
  ];
  if (putraLists.some(h => h && h.trim().toLowerCase() === target)) return 'L';
  if (target.includes('ustadzah') || target.includes('ustdzh') || target.includes('putri') || target.includes('nyai') || target.includes('hj.')) {
    return 'P';
  }
  return 'L';
}

function getDaftarUstadzHalaqah(genderFilter = '') {
  // Hanya ambil halaqah resmi yang masih terdaftar di Pengaturan Pondok (Putra & Putri dipisah)
  const rawTagged = [
    ...(UstadzState.settings.daftarKelasBinnadzor || []).map(name => ({ name, jenisKelamin: 'L', group: 'binnadzor' })),
    ...(UstadzState.settings.daftarKelasBinnadzorPutri || []).map(name => ({ name, jenisKelamin: 'P', group: 'binnadzor' })),
    ...(UstadzState.settings.daftarHalaqahTahfidz || []).map(name => ({ name, jenisKelamin: 'L', group: 'tahfidz' })),
    ...(UstadzState.settings.daftarHalaqahTahfidzPutri || []).map(name => ({ name, jenisKelamin: 'P', group: 'tahfidz' })),
    ...(UstadzState.settings.daftarHalaqahPascaTahfidz || []).map(name => ({ name, jenisKelamin: 'L', group: 'pasca' })),
    ...(UstadzState.settings.daftarHalaqahPascaTahfidzPutri || []).map(name => ({ name, jenisKelamin: 'P', group: 'pasca' }))
  ];

  const uniqueOfficial = [];
  const metaMap = {};
  const seen = new Set();
  rawTagged.forEach(entry => {
    const trimmed = (entry.name || '').trim();
    const key = trimmed.toLowerCase();
    if (trimmed && !seen.has(key)) {
      seen.add(key);
      uniqueOfficial.push(trimmed);
      metaMap[key] = { jenisKelamin: entry.jenisKelamin, group: entry.group };
    }
  });

  const counts = {};
  uniqueOfficial.forEach(name => {
    counts[name.toLowerCase()] = 0;
  });

  (UstadzState.santri || []).forEach(s => {
    const santriJk = getUstadzSantriGender(s);
    if (genderFilter && santriJk !== genderFilter) return;

    const rawH = (s.halaqah || '').trim();
    if (!rawH) return;
    const normH = normalizeHalaqah(rawH, uniqueOfficial).toLowerCase();
    if (counts.hasOwnProperty(normH)) {
      counts[normH]++;
    } else {
      const matched = uniqueOfficial.find(off => isSameHalaqah(off, rawH, uniqueOfficial));
      if (matched && counts.hasOwnProperty(matched.toLowerCase())) {
        counts[matched.toLowerCase()]++;
      }
    }
    // Santri Pasca Tahfidz: sesuai Putra/Putri pengasuh
    if (s.program === 'Pasca Tahfidz') {
      const pascaHalaqah = uniqueOfficial.find(off => {
        const meta = metaMap[off.toLowerCase()];
        return meta && meta.group === 'pasca' && meta.jenisKelamin === santriJk;
      });
      if (pascaHalaqah && pascaHalaqah.toLowerCase() !== normH) {
        counts[pascaHalaqah.toLowerCase()] = (counts[pascaHalaqah.toLowerCase()] || 0) + 1;
      }
    }
  });

  let result = uniqueOfficial.map(name => {
    const meta = metaMap[name.toLowerCase()] || { jenisKelamin: getUstadzHalaqahGender(name), group: 'tahfidz' };
    return {
      name,
      count: counts[name.toLowerCase()] || 0,
      jenisKelamin: meta.jenisKelamin,
      group: meta.group
    };
  });

  if (genderFilter === 'L' || genderFilter === 'P') {
    result = result.filter(item => item.jenisKelamin === genderFilter);
  }
  return result;
}

// ================= TAB 1: PRESENSI HARIAN =================
const ustadzGroupExpanded = {
  binnadzor: false,
  tahfidz: false
};

function toggleGroupUstadz(group) {
  if (group === 'binnadzor') {
    ustadzGroupExpanded.binnadzor = !ustadzGroupExpanded.binnadzor;
  } else if (group === 'tahfidz') {
    ustadzGroupExpanded.tahfidz = !ustadzGroupExpanded.tahfidz;
  }
  syncGroupUstadzUI();
}
window.toggleGroupUstadz = toggleGroupUstadz;

function syncGroupUstadzUI() {
  const containerBnz = document.getElementById('chipsUstadzBinnadzor');
  const iconBnz = document.getElementById('iconToggleBinnadzor');
  const textBnz = document.getElementById('textToggleBinnadzor');
  
  const containerThf = document.getElementById('chipsUstadzTahfidz');
  const iconThf = document.getElementById('iconToggleTahfidz');
  const textThf = document.getElementById('textToggleTahfidz');

  if (containerBnz) {
    const isBnzOpen = !!ustadzGroupExpanded.binnadzor;
    containerBnz.style.display = isBnzOpen ? 'flex' : 'none';
    if (iconBnz) iconBnz.textContent = isBnzOpen ? '▼' : '▶';
    if (textBnz) textBnz.textContent = isBnzOpen ? 'Tutup Daftar' : 'Klik untuk Buka';
  }

  if (containerThf) {
    const isThfOpen = !!ustadzGroupExpanded.tahfidz;
    containerThf.style.display = isThfOpen ? 'flex' : 'none';
    if (iconThf) iconThf.textContent = isThfOpen ? '▼' : '▶';
    if (textThf) textThf.textContent = isThfOpen ? 'Tutup Daftar' : 'Klik untuk Buka';
  }
}
window.syncGroupUstadzUI = syncGroupUstadzUI;

function renderAbsensiUstadzChips() {
  const containerBnz = document.getElementById('chipsUstadzBinnadzor');
  const containerThf = document.getElementById('chipsUstadzTahfidz');
  const legacyContainer = document.getElementById('absensiUstadzChips');
  const notice = document.getElementById('absensiActiveUstadzNotice');
  const btnSetHadir = document.getElementById('btnSetSemuaHadir');
  const btnSemua = document.getElementById('btnSemuaSantriChip');

  const genderFilter = document.getElementById('absensiFilterGender')?.value || '';
  const list = getDaftarUstadzHalaqah(genderFilter);
  if (UstadzState.selectedUstadz && !list.some(l => l.name === UstadzState.selectedUstadz)) {
    UstadzState.selectedUstadz = '';
    localStorage.removeItem('sitahfidz_my_ustadz');
  }
  const current = UstadzState.selectedUstadz || '';
  const totalSantri = (UstadzState.santri || []).filter(s => !genderFilter || getUstadzSantriGender(s) === genderFilter).length;

  if (btnSemua) {
    btnSemua.className = `btn btn-sm ${!current ? 'btn-primary' : 'btn-secondary'}`;
    btnSemua.innerHTML = genderFilter === 'P'
      ? `Tampilkan Semua Santri Putri (${totalSantri})`
      : (genderFilter === 'L' ? `Tampilkan Semua Santri Putra (${totalSantri})` : `Tampilkan Semua Santri (${totalSantri})`);
  }

  if (notice) {
    if (current) {
      const match = list.find(l => l.name === current);
      const count = match ? match.count : 0;
      notice.style.display = 'inline-flex';
      notice.innerHTML = `<span>Pengampu Aktif: <strong>${escapeHtml(current)}</strong> (${count} Santri)</span> <button type="button" onclick="pilihMyUstadz('')" style="margin-left:8px; background:none; border:none; color:#0f4c3a; text-decoration:underline; cursor:pointer; font-size:11px; font-weight:700;">Ganti Ustadz</button>`;
    } else {
      notice.style.display = 'inline-flex';
      notice.innerHTML = `<span>Pilih nama Ustadz / Ustadzah di bawah untuk menampilkan santri</span>`;
    }
  }

  if (btnSetHadir) {
    if (current) {
      const shortName = current.length > 25 ? current.substring(0, 22) + '...' : current;
      btnSetHadir.textContent = `✓ Set Semua Hadir (${shortName})`;
      btnSetHadir.title = `Atur seluruh santri bimbingan '${current}' menjadi Hadir & Setor`;
    } else {
      btnSetHadir.textContent = `✓ Set Semua Hadir & Setor`;
      btnSetHadir.title = `Atur semua santri menjadi Hadir & Setor`;
    }
  }

  // Pisahkan Asatidz Binnadzor & Asatidz Tahfidz
  const binnadzorItems = [];
  const tahfidzItems = [];

  list.forEach(item => {
    if (item.group === 'binnadzor' || item.name.toLowerCase().startsWith('kelas') || item.name.toLowerCase().includes('binnadzor')) {
      binnadzorItems.push(item);
    } else {
      tahfidzItems.push(item);
    }
  });

  const renderChipButtons = (items, emptyLabel) => {
    if (!items || items.length === 0) {
      return `<div style="font-size:11.5px; color:#64748b; padding:4px 2px;">Belum ada daftar ${emptyLabel}${genderFilter === 'P' ? ' Putri' : ''} di Pengaturan Panel Admin.</div>`;
    }
    let html = '';
    items.forEach(item => {
      const isActive = item.name === current;
      html += `
        <button type="button" 
          class="ustadz-chip ${isActive ? 'active' : ''}" 
          onclick="pilihMyUstadz('${escapeHtml(item.name)}')"
          title="Klik untuk langsung mengabsen santri murid ${escapeHtml(item.name)}">
          <strong>${escapeHtml(item.name)}</strong> <span class="chip-count">${item.count}</span>
        </button>
      `;
    });
    return html;
  };

  if (containerBnz && containerThf) {
    containerBnz.innerHTML = renderChipButtons(binnadzorItems, 'Kelas Binnadzor');
    containerThf.innerHTML = renderChipButtons(tahfidzItems, 'Halaqah Tahfidz');
    const unitLabel = genderFilter === 'P' ? 'Ustadzah' : (genderFilter === 'L' ? 'Ustadz' : 'Asatidz');
    const badgeBnz = document.getElementById('badgeCountBinnadzor');
    if (badgeBnz) badgeBnz.textContent = `${binnadzorItems.length} ${unitLabel}`;
    const badgeThf = document.getElementById('badgeCountTahfidz');
    if (badgeThf) badgeThf.textContent = `${tahfidzItems.length} ${unitLabel}`;

    syncGroupUstadzUI();
  } else if (legacyContainer) {
    legacyContainer.innerHTML = renderChipButtons(list, 'Halaqah');
  }

  syncUstadzWorkspaceVisibility();
}

function syncUstadzWorkspaceVisibility() {
  const current = UstadzState.selectedUstadz || '';
  const hasSelected = Boolean(current);
  const isRiwayat = hasSelected && UstadzState.activePage === 'riwayat';
  const selectorEl = document.getElementById('ustadzSelectorSection');
  const promptEl = document.getElementById('ustadzSelectPrompt');
  const workspaceEl = document.getElementById('ustadzSantriWorkspace');
  const riwayatEl = document.getElementById('ustadzRiwayatPage');
  const btnReset = document.getElementById('btnResetPilihanUstadz');
  const btnBack = document.getElementById('btnBackToPilihUstadz');
  const mePersonal = UstadzState.loggedInUstadz;
  const isPersonalLocked = getUstadzAccountHalaqahList(mePersonal).length > 0;

  document.body.classList.toggle('ustadz-subpage', hasSelected);

  if (selectorEl) selectorEl.style.display = (hasSelected || isPersonalLocked) ? 'none' : 'block';
  if (promptEl) promptEl.style.display = (hasSelected || isPersonalLocked) ? 'none' : 'block';
  if (workspaceEl) workspaceEl.style.display = (hasSelected && !isRiwayat) ? 'block' : 'none';
  if (riwayatEl) riwayatEl.style.display = isRiwayat ? 'block' : 'none';
  if (btnReset) btnReset.style.display = (hasSelected && !isPersonalLocked) ? 'inline-flex' : 'none';
  if (btnBack) {
    if (isPersonalLocked) {
      if (isInBadalMode()) {
        btnBack.style.display = 'inline-flex';
        btnBack.innerHTML = '<span style="font-size:15px; line-height:1;">←</span><span>Santri Saya</span>';
        btnBack.title = 'Kembali ke halaqah santri binaan Anda';
      } else {
        btnBack.style.display = 'none';
      }
    } else {
      btnBack.style.display = 'inline-flex';
      btnBack.innerHTML = '<span style="font-size:16px; line-height:1;">←</span><span>Kembali</span>';
      btnBack.title = 'Kembali ke halaman Pilih Kelompok & Asatidz';
    }
  }

  if (hasSelected) {
    const titleEl = document.getElementById('ustadzActiveHeaderTitle');
    const subEl = document.getElementById('ustadzActiveHeaderSubtitle');
    const riwayatSubEl = document.getElementById('riwayatHeaderSubtitle');
    const genderFilter = document.getElementById('absensiFilterGender')?.value || '';
    const list = getDaftarUstadzHalaqah(genderFilter);
    const match = list.find(l => l.name === current);
    const count = match ? match.count : getFilteredAbsensiSantri().length;
    const isPutri = match ? match.jenisKelamin === 'P' : (getUstadzHalaqahGender(current) === 'P');
    const wilayahLabel = isPutri ? 'Putri' : 'Putra';

    if (titleEl) titleEl.textContent = `${current}`;
    if (subEl) {
      const modeTag = isKelasE(current) ? ' • Mode Jilid 1–6' : '';
      subEl.textContent = `${wilayahLabel} • ${count} Santri Binaan${modeTag} • Presensi & Setoran Harian`;
    }
    if (riwayatSubEl) {
      riwayatSubEl.textContent = `${wilayahLabel} • ${current}`;
    }
  }
}
window.syncUstadzWorkspaceVisibility = syncUstadzWorkspaceVisibility;

function bukaHalamanRiwayatSetoran(options = {}) {
  if (!UstadzState.selectedUstadz) return;
  UstadzState.activePage = 'riwayat';
  if (!options.fromPopState && window.history && typeof window.history.pushState === 'function') {
    try {
      window.history.pushState({ ustadzView: UstadzState.selectedUstadz, page: 'riwayat' }, '', '#riwayat');
    } catch (e) {}
  }
  syncUstadzWorkspaceVisibility();
  renderSetoranTable();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
window.bukaHalamanRiwayatSetoran = bukaHalamanRiwayatSetoran;

function tutupHalamanRiwayatSetoran() {
  if (window.history && window.history.state && window.history.state.page === 'riwayat') {
    window.history.back();
  } else {
    UstadzState.activePage = 'santri';
    syncUstadzWorkspaceVisibility();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
window.tutupHalamanRiwayatSetoran = tutupHalamanRiwayatSetoran;

function kembaliKePilihUstadz() {
  const mePersonal = UstadzState.loggedInUstadz;
  if (mePersonal && mePersonal.halaqah) {
    kembaliKeHalaqahSaya();
    return;
  }
  if (window.history && window.history.state && window.history.state.ustadzView) {
    window.history.back();
  } else {
    pilihMyUstadz('', { fromPopState: true });
  }
}
window.kembaliKePilihUstadz = kembaliKePilihUstadz;

window.addEventListener('popstate', (event) => {
  const st = event.state || {};
  const stateView = st.ustadzView || '';
  const statePage = st.page || (stateView ? 'santri' : 'select');
  const mePersonal = UstadzState.loggedInUstadz;
  if (!stateView && UstadzState.selectedUstadz) {
    if (getUstadzAccountHalaqahList(mePersonal).length > 0) {
      const targetOwn = (UstadzState._lastOwnHalaqah && isOwnHalaqahForUstadz(UstadzState._lastOwnHalaqah, mePersonal))
        ? UstadzState._lastOwnHalaqah
        : getUstadzAccountHalaqahList(mePersonal)[0];
      pilihMyUstadz(targetOwn, { fromPopState: true, targetPage: 'santri' });
      updateUstadzPersonalBarUI();
    } else {
      pilihMyUstadz('', { fromPopState: true });
    }
  } else if (stateView) {
    if (stateView !== UstadzState.selectedUstadz) {
      pilihMyUstadz(stateView, { fromPopState: true, targetPage: statePage });
    } else {
      UstadzState.activePage = statePage;
      syncUstadzWorkspaceVisibility();
      if (statePage === 'riwayat') renderSetoranTable();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
});

function pilihMyUstadz(halaqah, options = {}) {
  const prev = UstadzState.selectedUstadz || '';
  UstadzState.selectedUstadz = halaqah || '';
  UstadzState.selectedSetoranUstadz = halaqah || '';
  UstadzState.activePage = halaqah ? (options.targetPage || 'santri') : 'select';
  UstadzState.expandedMobileSantriId = '';
  const searchInput = document.getElementById('absensiSearch');
  if (searchInput) searchInput.value = '';
  if (typeof toggleUstadzFilterPanel === 'function') {
    toggleUstadzFilterPanel(false);
  }
  if (halaqah) {
    ustadzGroupExpanded.binnadzor = false;
    ustadzGroupExpanded.tahfidz = false;
    if (!options.fromPopState && !prev && window.history && typeof window.history.pushState === 'function') {
      try {
        window.history.pushState({ ustadzView: halaqah, page: 'santri' }, '', '#ustadz');
      } catch (e) {}
    }
  } else {
    localStorage.removeItem('sitahfidz_my_ustadz');
  }
  syncUstadzWorkspaceVisibility();
  renderAbsensiUstadzChips();
  renderPresensiTable();
  renderSetoranUstadzChips();
  renderSetoranTable();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function getUstadzSantriGender(santriIdOrObj) {
  if (!santriIdOrObj) return 'L';
  if (typeof santriIdOrObj === 'object') {
    if (santriIdOrObj.jenisKelamin === 'P' || santriIdOrObj.jenisKelamin === 'L') return santriIdOrObj.jenisKelamin;
    if (santriIdOrObj.santriId) {
      const f = (UstadzState.santri || []).find(s => s.id === santriIdOrObj.santriId);
      if (f && f.jenisKelamin) return f.jenisKelamin;
    }
    return 'L';
  }
  const f = (UstadzState.santri || []).find(s => s.id === santriIdOrObj || s.nis === santriIdOrObj);
  return (f && f.jenisKelamin === 'P') ? 'P' : 'L';
}

function getUstadzGenderBadgeHtml(jk) {
  return jk === 'P'
    ? `<span class="badge-putri">Putri</span>`
    : `<span class="badge-putra">Putra</span>`;
}

function syncUstadzGenderFilter(val) {
  const cleanVal = (val === 'L' || val === 'P') ? val : '';
  const elAbs = document.getElementById('absensiFilterGender');
  const elSet = document.getElementById('setoranFilterGender');
  if (elAbs && elAbs.value !== cleanVal) elAbs.value = cleanVal;
  if (elSet && elSet.value !== cleanVal) elSet.value = cleanVal;

  const btnAll = document.getElementById('btnUstadzGenderAll');
  const btnPutra = document.getElementById('btnUstadzGenderPutra');
  const btnPutri = document.getElementById('btnUstadzGenderPutri');
  if (btnAll) {
    btnAll.style.background = cleanVal === '' ? '#0f4c3a' : '#ffffff';
    btnAll.style.color = cleanVal === '' ? '#ffffff' : '#3a403c';
    btnAll.style.borderColor = cleanVal === '' ? '#0f4c3a' : '#d6ccb8';
  }
  if (btnPutra) {
    btnPutra.style.background = cleanVal === 'L' ? '#0f4c3a' : '#ffffff';
    btnPutra.style.color = cleanVal === 'L' ? '#ffffff' : '#3a403c';
    btnPutra.style.borderColor = cleanVal === 'L' ? '#0f4c3a' : '#d6ccb8';
  }
  if (btnPutri) {
    btnPutri.style.background = cleanVal === 'P' ? '#87601f' : '#ffffff';
    btnPutri.style.color = cleanVal === 'P' ? '#ffffff' : '#3a403c';
    btnPutri.style.borderColor = cleanVal === 'P' ? '#87601f' : '#d6ccb8';
  }

  renderAbsensiUstadzChips();
  renderPresensiTable();
  renderSetoranUstadzChips();
  renderSetoranTable();
}
window.syncUstadzGenderFilter = syncUstadzGenderFilter;

function getFilteredAbsensiSantri() {
  const search = document.getElementById('absensiSearch')?.value?.toLowerCase().trim() || '';
  const genderFilter = document.getElementById('absensiFilterGender')?.value || '';
  const selectedUstadz = UstadzState.selectedUstadz || '';

  // Jangan tampilkan daftar santri sebelum nama ustadz diklik
  if (!selectedUstadz) {
    return [];
  }

  if (!search) {
    // KONDISI DEFAULT (Cari Kosong): hanya menampilkan santri halaqah binaan beliau sendiri
    return UstadzState.santri
      .filter(s => {
        if (genderFilter && getUstadzSantriGender(s) !== genderFilter) return false;
        // 1. Santri terdaftar di halaqah tersebut
        if (isSameHalaqah(s.halaqah, selectedUstadz)) return true;
        // 2. Santri Pasca Tahfidz: tetap di ustadz asal untuk setoran reguler, dan masuk ke Halaqah Pasca Putra/Putri sesuai gender
        if (s.program === 'Pasca Tahfidz') {
          const isTargetPasca = selectedUstadz.toLowerCase().includes('afif') || selectedUstadz.toLowerCase().includes('pasca');
          if (isTargetPasca && getUstadzSantriGender(s) === getUstadzHalaqahGender(selectedUstadz)) return true;
        }
        return false;
      })
      .map(s => ({ ...s, isBadal: false }));
  }

  // KONDISI PENCARIAN AKTIF: Cari ke seluruh santri pondok (Mendukung Titip Setoran / Badal Lintas Halaqah)
  return UstadzState.santri
    .filter(s => {
      if (genderFilter && getUstadzSantriGender(s) !== genderFilter) return false;
      const match = s.nama.toLowerCase().includes(search) || 
        s.nis.toLowerCase().includes(search) || 
        (s.halaqah && s.halaqah.toLowerCase().includes(search));
      return match;
    })
    .map(s => {
      const isBadal = Boolean(selectedUstadz && !isSameHalaqah(s.halaqah, selectedUstadz));
      return { ...s, isBadal };
    })
    .sort((a, b) => {
      // Santri binaan sendiri ditaruh di atas, santri badal/titipan di bawah
      if (a.isBadal && !b.isBadal) return 1;
      if (!a.isBadal && b.isBadal) return -1;
      return 0;
    });
}

function renderPresensiTable() {
  const tanggalInput = document.getElementById('absensiTanggal');
  const sesiSelect = document.getElementById('absensiSesi');
  if (!tanggalInput || !sesiSelect) return;

  const tanggal = tanggalInput.value || new Date().toISOString().split('T')[0];
  const sesi = sesiSelect.value || (UstadzState.settings.sesiSetoran && UstadzState.settings.sesiSetoran[0]) || "Shubuh";

  updateAbsensiFilterSummary();

  // Tampilkan banner status hari aktif / libur rutin (Kamis-Jumat) / libur event
  renderStatusHariBanner('statusHariBanner', tanggal, UstadzState.settings);

  const filteredSantri = getFilteredAbsensiSantri();
  const tbody = document.getElementById('tableAbsensiBody');
  const mobileList = document.getElementById('mobileAbsensiList');
  if (!tbody) return;
  tbody.innerHTML = '';
  if (mobileList) mobileList.innerHTML = '';

  let countHadirSetor = 0;
  let countHadirNoSetor = 0;
  let countIzin = 0;
  let countSakit = 0;
  let countAlpa = 0;

  if (filteredSantri.length === 0) {
    const emptyMsg = !UstadzState.selectedUstadz
      ? `<div style="font-size:26px; margin-bottom:8px;">👳‍♂️</div>
         <div style="font-weight:700; color:#334155;">Silakan pilih nama Ustadz / Ustadzah terlebih dahulu.</div>
         <div style="font-size:12px; color:#64748b; margin-top:4px;">Daftar santri akan langsung muncul setelah Anda mengklik nama Ustadz pembimbing di atas.</div>`
      : `<div style="font-size:26px; margin-bottom:8px;">🔍</div>
         <div style="font-weight:700; color:#334155;">Tidak ada santri yang sesuai filter.</div>
         <div style="font-size:12px; color:#64748b; margin-top:4px;">Kosongkan kolom pencarian atau pilih nama Ustadz lain di atas.</div>`;
    tbody.innerHTML = `<tr><td colspan="8" class="empty-state" style="padding:28px 16px; text-align:center;">${emptyMsg}</td></tr>`;
    if (mobileList) {
      mobileList.innerHTML = `<div style="padding:24px 14px; text-align:center; background:#f8fafc; border:1px dashed #cbd5e1; border-radius:12px;">${emptyMsg}</div>`;
    }
    updateAbsensiStats(0, 0, 0, 0, 0);
    updateSelectedAbsensiUI();
    return;
  }

  if (mobileList) {
    const hintDiv = document.createElement('div');
    hintDiv.style.cssText = 'font-size:11.5px; color:#64748b; padding:2px 4px 4px 4px; font-weight:600;';
    hintDiv.textContent = '👇 Ketuk nama santri → pilih Hadir (isi setoran) atau Izin/Sakit/Tidak Setor/Alpa:';
    mobileList.appendChild(hintDiv);
  }

  filteredSantri.forEach((santri, idx) => {
    const eff = getEffectiveUstadzAbsensiEntry(tanggal, sesi, santri.id);
    const currentStatus = eff.status;
    const currentKet = eff.keterangan;

    if (currentStatus === 'Hadir (Setor)') countHadirSetor++;
    else if (currentStatus === 'Hadir (Tidak Setor)') countHadirNoSetor++;
    else if (currentStatus === 'Izin') countIzin++;
    else if (currentStatus === 'Sakit') countSakit++;
    else countAlpa++;

    let badgeProgram = `<span class="badge badge-tahfidz">Tahfidz</span>`;
    if (santri.program === 'Binnadzor') {
      badgeProgram = `<span class="badge badge-binnadzor">Binnadzor</span>`;
    } else if (santri.program === 'Pasca Tahfidz') {
      badgeProgram = `<span class="badge badge-pasca">Pasca Tahfidz</span>`;
    }

    const setoranRecord = UstadzState.setoran.find(s => 
      s.santriId === santri.id && 
      s.tanggal === tanggal && 
      s.sesi === sesi
    );

    let setoranCellHtml = '';
    if (setoranRecord) {
      if (isJilidSetoran(setoranRecord)) {
        const jilidLabel = setoranRecord.jilid || setoranRecord.suratNama || 'Jilid 1';
        setoranCellHtml = `
          <div style="font-size:12.5px; font-weight:700; color:#1e40af; margin-bottom:2px;">
            📘 ${escapeHtml(jilidLabel)} • Halaman ${setoranRecord.halaman || '-'}
          </div>
          <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
            <span style="font-size:11px; background:#eff6ff; color:#1d4ed8; padding:1px 6px; border-radius:4px; font-weight:600;">Kelas E (Jilid)</span>
            ${getNilaiChipHtml(setoranRecord.nilai)}
          </div>
        `;
      } else {
        setoranCellHtml = `
          <div style="font-size:12.5px; font-weight:700; color:#064e3b; margin-bottom:2px;">
            📖 QS. ${escapeHtml(setoranRecord.suratNama || '-')} : ${setoranRecord.ayatAwal || 1}-${setoranRecord.ayatAkhir || 1}
          </div>
          <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
            <span style="font-size:11px; background:#e0f2fe; color:#0369a1; padding:1px 6px; border-radius:4px; font-weight:600;">Juz ${setoranRecord.juz} • Hlm ${setoranRecord.halaman || '-'}</span>
            ${getNilaiChipHtml(setoranRecord.nilai)}
          </div>
        `;
      }
    } else {
      setoranCellHtml = `
        <div style="color:#94a3b8; font-size:11.5px; font-weight:600; display:flex; align-items:center; gap:4px;">
          <span>⚡</span> <span>Belum Setor Sesi Ini</span>
        </div>
      `;
    }

    const isNonSetorDraft = eff.isDraft && currentStatus !== 'Hadir (Setor)';

    let setoranBtnHtml = '';
    if (isNonSetorDraft) {
      setoranBtnHtml = `
        <button type="button" id="btnDesktopSaveSingle_${santri.id}" class="btn btn-primary btn-sm" onclick="simpanSingleAbsensi('${santri.id}')" style="font-size:11.5px; padding:5px 10px; font-weight:800;">
          💾 Simpan &amp; Kirim Absensi
        </button>
      `;
    } else if (setoranRecord) {
      setoranBtnHtml = `
        <button type="button" id="btnDesktopSaveSingle_${santri.id}" class="btn btn-secondary btn-sm" onclick="editSetoran('${setoranRecord.id}')" title="Ubah Detail Setoran Santri Ini" style="font-size:11.5px; padding:4px 9px;">
          ✏️ Edit Setoran
        </button>
      `;
    } else {
      setoranBtnHtml = `
        <button type="button" id="btnDesktopSaveSingle_${santri.id}" class="btn btn-primary btn-sm" onclick="simpanSingleAbsensi('${santri.id}')" style="display:none; font-size:11.5px; padding:5px 10px; font-weight:800;">
          💾 Simpan &amp; Kirim Absensi
        </button>
      `;
    }

    const tr = document.createElement('tr');
    tr.id = `rowAbsen_${santri.id}`;
    if (eff.isDraft) tr.classList.add('row-draft-unsaved');
    tr.innerHTML = `
      <td style="text-align:center;"><input type="checkbox" class="check-absensi-item" value="${santri.id}" onchange="updateSelectedAbsensiUI()"></td>
      <td>${idx + 1}</td>
      <td>
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
          <strong style="font-size:13.5px;">${escapeHtml(santri.nama)}</strong>
          ${getUstadzGenderBadgeHtml(getUstadzSantriGender(santri))}
        </div>
        <div style="font-size:11.5px; color:var(--dark-500); display:flex; gap:6px; flex-wrap:wrap; align-items:center; margin-top:2px;">
          <span>NIS: ${escapeHtml(santri.nis)}</span>
          ${santri.kelasSekolah ? `<span class="badge" style="background:#e0f2fe; color:#0284c7; font-size:10.5px; font-weight:700; padding:1px 5px; border-radius:4px;">Kls ${escapeHtml(santri.kelasSekolah)}</span>` : ''}
        </div>
        ${santri.isBadal ? `
          <div style="margin-top:4px;">
            <span class="badge" style="background:#fffbeb; color:#b45309; border:1px solid #fde68a; font-size:11px; font-weight:700; padding:2px 8px; border-radius:6px; display:inline-flex; align-items:center; gap:4px;">
              🔄 Titip Setor (Badal) • Asal: ${escapeHtml(santri.halaqah || 'Lain')}
            </span>
          </div>
        ` : ''}
      </td>
      <td>${badgeProgram}</td>
      <td>
        <div class="quick-status-group">
          <button type="button" data-status="Hadir (Setor)" class="btn-status-chip ${currentStatus === 'Hadir (Setor)' ? 'active-hadir' : ''}" 
            onclick="pilihStatusHadirSetor('${santri.id}')" title="Klik Hadir untuk langsung mengisi detail setoran">✓ Hadir</button>
          <button type="button" data-status="Hadir (Tidak Setor)" class="btn-status-chip ${currentStatus === 'Hadir (Tidak Setor)' ? 'active-hadir-nosetor' : ''}" 
            onclick="quickSetAbsensi('${santri.id}', 'Hadir (Tidak Setor)')" title="Hadir tapi tidak setor">⚡ Hadir Tdk Setor</button>
          <button type="button" data-status="Izin" class="btn-status-chip ${currentStatus === 'Izin' ? 'active-izin' : ''}" 
            onclick="quickSetAbsensi('${santri.id}', 'Izin')" title="Set Izin">✉️ Izin</button>
          <button type="button" data-status="Sakit" class="btn-status-chip ${currentStatus === 'Sakit' ? 'active-sakit' : ''}" 
            onclick="quickSetAbsensi('${santri.id}', 'Sakit')" title="Set Sakit">🏥 Sakit</button>
          <button type="button" data-status="Alpa" class="btn-status-chip ${currentStatus === 'Alpa' ? 'active-alpa' : ''}" 
            onclick="quickSetAbsensi('${santri.id}', 'Alpa')" title="Set Alpa">✕ Alpa</button>
        </div>
      </td>
      <td>${setoranCellHtml}</td>
      <td>
        <input type="text" class="form-control" style="font-size:12px; padding:5px 8px;" 
          id="ketAbsen_${santri.id}"
          placeholder="Catatan / keterangan..." 
          value="${escapeHtml(currentKet)}"
          oninput="updateSingleAbsensiKeterangan('${santri.id}', this.value)">
      </td>
      <td style="text-align:center; white-space:nowrap;">
        <span id="desktopAksiWrap_${santri.id}">${setoranBtnHtml}</span>
        <button type="button" class="btn btn-secondary btn-sm" onclick="hapusSingleAbsensi('${santri.id}')" title="Reset Presensi Santri Ini" style="font-size:11.5px; padding:4px 8px; color:var(--danger); margin-left:4px;">
          🗑️
        </button>
      </td>
    `;
    tbody.appendChild(tr);

    // KARTU MOBILE RAMAH HP:
    // Ketuk nama murid -> 5 status (Hadir -> langsung detail setoran; selain Hadir -> langsung Simpan & Kirim Absensi)
    if (mobileList) {
      const isOpen = UstadzState.expandedMobileSantriId === santri.id;
      const statusPill = getMobileAbsensiStatusPill(currentStatus);
      const setorBadgeMini = setoranRecord
        ? `<span style="font-size:10.5px; font-weight:700; padding:2px 6px; border-radius:999px; background:#eff6ff; color:#1d4ed8; border:1px solid #bfdbfe; white-space:nowrap;">${isJilidSetoran(setoranRecord) ? '📘' : '📖'} Setor</span>`
        : '';

      const showMobileSaveDirect = eff.isDraft || (currentStatus !== 'Hadir (Setor)' && currentStatus !== 'Alpa' && !setoranRecord);

      const mobileSetoranBoxHtml = setoranRecord
        ? `
          <div style="background:#ffffff; border:1px solid #bbf7d0; border-radius:10px; padding:10px; margin-bottom:10px;">
            <div style="font-size:11px; font-weight:700; color:#047857; margin-bottom:4px;">✅ Setoran Sesi Ini Tercatat:</div>
            ${setoranCellHtml}
            <button type="button" class="btn btn-secondary btn-sm" onclick="editSetoran('${setoranRecord.id}')" style="width:100%; margin-top:8px; height:36px; font-weight:700; justify-content:center;">
              ✏️ Edit Detail Setoran
            </button>
          </div>
        `
        : '';

      const card = document.createElement('div');
      card.id = `mobileCardAbsen_${santri.id}`;
      card.className = `m-santri-card${isOpen ? ' is-open' : ''}${eff.isDraft ? ' m-card-draft' : ''}`;
      card.innerHTML = `
        <button type="button" class="m-santri-head" onclick="toggleMobileSantriCard('${santri.id}')">
          <div style="min-width:0; flex:1;">
            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              <span style="font-size:11.5px; font-weight:800; color:#64748b;">${idx + 1}.</span>
              <strong style="font-size:13.5px; color:#0f172a; word-break:break-word;">${escapeHtml(santri.nama)}</strong>
            </div>
            <div style="font-size:11px; color:#64748b; margin-top:2px; display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              <span>${escapeHtml(santri.program || '-')}</span>
              ${santri.kelasSekolah ? `<span>• Kls ${escapeHtml(santri.kelasSekolah)}</span>` : ''}
              ${santri.isBadal ? `<span style="color:#b45309; font-weight:700;">• 🔄 Titipan</span>` : ''}
            </div>
          </div>
          <div style="display:flex; align-items:center; gap:5px; flex-shrink:0;">
            ${setorBadgeMini}
            <span id="mobileStatusPill_${santri.id}" class="${statusPill.cls}" style="font-size:11px; font-weight:700; padding:3px 8px; border-radius:999px; white-space:nowrap;">${statusPill.text}</span>
            <span id="mobileChevron_${santri.id}" style="font-size:12px; color:#64748b; margin-left:2px;">${isOpen ? '▴' : '▾'}</span>
          </div>
        </button>
        <div class="m-santri-body">
          <div style="font-size:11.5px; font-weight:700; color:#475569; margin-bottom:6px;">Pilih Status Kehadiran:</div>
          <div class="m-status-grid">
            <button type="button" data-status="Hadir (Setor)" class="m-status-btn ${currentStatus === 'Hadir (Setor)' ? 'active-hadir' : ''}" onclick="pilihStatusHadirSetor('${santri.id}')" style="grid-column: 1 / -1; padding:11px 10px;">
              ✓ Hadir &amp; Isi Detail Setoran →
            </button>
            <button type="button" data-status="Hadir (Tidak Setor)" class="m-status-btn ${currentStatus === 'Hadir (Tidak Setor)' ? 'active-hadir-nosetor' : ''}" onclick="quickSetAbsensi('${santri.id}', 'Hadir (Tidak Setor)')">⚡ Hadir Tdk Setor</button>
            <button type="button" data-status="Izin" class="m-status-btn ${currentStatus === 'Izin' ? 'active-izin' : ''}" onclick="quickSetAbsensi('${santri.id}', 'Izin')">✉️ Izin</button>
            <button type="button" data-status="Sakit" class="m-status-btn ${currentStatus === 'Sakit' ? 'active-sakit' : ''}" onclick="quickSetAbsensi('${santri.id}', 'Sakit')">🏥 Sakit</button>
            <button type="button" data-status="Alpa" class="m-status-btn ${currentStatus === 'Alpa' ? 'active-alpa' : ''}" onclick="quickSetAbsensi('${santri.id}', 'Alpa')">✕ Alpa</button>
          </div>
          ${mobileSetoranBoxHtml}
          <div id="mobileNonSetorSaveBox_${santri.id}" style="display:${showMobileSaveDirect ? 'block' : 'none'}; background:#ffffff; border:1.5px solid #a7f3d0; border-radius:10px; padding:10px;">
            <div style="display:flex; gap:6px; align-items:center; margin-bottom:8px;">
              <input type="text" id="mobileKetAbsen_${santri.id}" class="form-control" style="flex:1; font-size:13px; height:38px;" placeholder="Catatan singkat (opsional)..." value="${escapeHtml(currentKet)}" oninput="updateSingleAbsensiKeterangan('${santri.id}', this.value)">
              <button type="button" class="btn btn-secondary btn-sm" onclick="hapusSingleAbsensi('${santri.id}')" title="Reset presensi santri ini" style="height:38px; padding:0 10px; color:var(--danger); flex-shrink:0;">🗑️</button>
            </div>
            <button type="button" class="btn btn-primary" onclick="simpanSingleAbsensi('${santri.id}')" style="width:100%; height:42px; font-weight:800; font-size:13px; justify-content:center; border-radius:10px;">
              💾 Simpan &amp; Kirim Absensi
            </button>
          </div>
        </div>
      `;
      mobileList.appendChild(card);
    }
  });

  updateAbsensiStats(countHadirSetor, countHadirNoSetor, countIzin, countSakit, countAlpa);
  updateSelectedAbsensiUI();
  updateUstadzAbsensiSaveBarUI();
}

const ustadzAbsensiDraftMap = {};

function getUstadzAbsensiSessionCtx() {
  const tanggalInput = document.getElementById('absensiTanggal');
  const sesiSelect = document.getElementById('absensiSesi');
  const tanggal = (tanggalInput && tanggalInput.value) || new Date().toISOString().split('T')[0];
  const sesi = (sesiSelect && sesiSelect.value) || (UstadzState.settings.sesiSetoran && UstadzState.settings.sesiSetoran[0]) || "Shubuh";
  return { tanggal, sesi };
}

function getEffectiveUstadzAbsensiEntry(tanggal, sesi, santriId) {
  const key = `${tanggal}|${sesi}|${santriId}`;
  if (ustadzAbsensiDraftMap[key]) {
    return { ...ustadzAbsensiDraftMap[key], isDraft: true };
  }
  const record = (UstadzState.absensi || []).find(a => a.tanggal === tanggal && a.sesi === sesi && a.santriId === santriId);
  return {
    status: record ? record.status : 'Alpa',
    keterangan: record ? (record.keterangan || '') : '',
    isDraft: false
  };
}

function getMobileAbsensiStatusPill(status) {
  if (status === 'Hadir (Setor)') return { text: '✓ Hadir', cls: 'm-pill-hadir' };
  if (status === 'Hadir (Tidak Setor)') return { text: '⚡ Hadir', cls: 'm-pill-hadir-nosetor' };
  if (status === 'Izin') return { text: '✉️ Izin', cls: 'm-pill-izin' };
  if (status === 'Sakit') return { text: '🏥 Sakit', cls: 'm-pill-sakit' };
  return { text: 'Belum Absen', cls: 'm-pill-alpa' };
}

function toggleMobileSantriCard(santriId) {
  const prevId = UstadzState.expandedMobileSantriId || '';
  const nextId = prevId === santriId ? '' : santriId;
  UstadzState.expandedMobileSantriId = nextId;

  if (prevId) {
    const prevCard = document.getElementById(`mobileCardAbsen_${prevId}`);
    const prevChev = document.getElementById(`mobileChevron_${prevId}`);
    if (prevCard) prevCard.classList.remove('is-open');
    if (prevChev) prevChev.textContent = '▾';
  }
  if (nextId) {
    const nextCard = document.getElementById(`mobileCardAbsen_${nextId}`);
    const nextChev = document.getElementById(`mobileChevron_${nextId}`);
    if (nextCard) nextCard.classList.add('is-open');
    if (nextChev) nextChev.textContent = '▴';
  }
}
window.toggleMobileSantriCard = toggleMobileSantriCard;

function syncUstadzAbsensiRowUI(santriId) {
  const { tanggal, sesi } = getUstadzAbsensiSessionCtx();
  const eff = getEffectiveUstadzAbsensiEntry(tanggal, sesi, santriId);
  const chipMap = {
    'Hadir (Setor)': 'active-hadir',
    'Hadir (Tidak Setor)': 'active-hadir-nosetor',
    'Izin': 'active-izin',
    'Sakit': 'active-sakit',
    'Alpa': 'active-alpa'
  };

  const tr = document.getElementById(`rowAbsen_${santriId}`);
  if (tr) {
    tr.classList.toggle('row-draft-unsaved', eff.isDraft);
    tr.querySelectorAll('.btn-status-chip').forEach(btn => {
      const st = btn.getAttribute('data-status');
      btn.classList.remove('active-hadir', 'active-hadir-nosetor', 'active-izin', 'active-sakit', 'active-alpa');
      if (st === eff.status && chipMap[st]) btn.classList.add(chipMap[st]);
    });
    const aksiWrap = document.getElementById(`desktopAksiWrap_${santriId}`);
    if (aksiWrap && eff.isDraft && eff.status !== 'Hadir (Setor)') {
      aksiWrap.innerHTML = `<button type="button" id="btnDesktopSaveSingle_${santriId}" class="btn btn-primary btn-sm" onclick="simpanSingleAbsensi('${santriId}')" style="font-size:11.5px; padding:5px 10px; font-weight:800;">💾 Simpan &amp; Kirim Absensi</button>`;
    }
  }

  const mCard = document.getElementById(`mobileCardAbsen_${santriId}`);
  if (mCard) {
    mCard.classList.toggle('m-card-draft', eff.isDraft);
    mCard.querySelectorAll('.m-status-btn').forEach(btn => {
      const st = btn.getAttribute('data-status');
      btn.classList.remove('active-hadir', 'active-hadir-nosetor', 'active-izin', 'active-sakit', 'active-alpa');
      if (st === eff.status && chipMap[st]) btn.classList.add(chipMap[st]);
    });
    const pillEl = document.getElementById(`mobileStatusPill_${santriId}`);
    if (pillEl) {
      const p = getMobileAbsensiStatusPill(eff.status);
      pillEl.textContent = p.text;
      pillEl.className = p.cls;
    }
    const saveBox = document.getElementById(`mobileNonSetorSaveBox_${santriId}`);
    if (saveBox) {
      saveBox.style.display = (eff.isDraft && eff.status !== 'Hadir (Setor)') ? 'block' : 'none';
    }
  }
}

function pilihStatusHadirSetor(santriId) {
  const { tanggal, sesi } = getUstadzAbsensiSessionCtx();
  const existingSetoran = (UstadzState.setoran || []).find(
    s => s.santriId === santriId && s.tanggal === tanggal && s.sesi === sesi
  );
  if (existingSetoran) {
    editSetoran(existingSetoran.id);
  } else {
    openModalSetoran(santriId, false);
  }
}
window.pilihStatusHadirSetor = pilihStatusHadirSetor;

function simpanSingleAbsensi(santriId) {
  const { tanggal, sesi } = getUstadzAbsensiSessionCtx();
  const key = `${tanggal}|${sesi}|${santriId}`;
  const eff = getEffectiveUstadzAbsensiEntry(tanggal, sesi, santriId);
  const santri = (UstadzState.santri || []).find(s => s.id === santriId);
  if (!santri) return;

  const dKet = document.getElementById(`ketAbsen_${santriId}`);
  const mKet = document.getElementById(`mobileKetAbsen_${santriId}`);
  let ketVal = ((mKet && mKet.offsetParent !== null ? mKet.value : (dKet ? dKet.value : eff.keterangan)) || '').trim();
  const mePersonal = UstadzState.loggedInUstadz;
  const hasOwnList = getUstadzAccountHalaqahList(mePersonal).length > 0;
  const badalAbs = Boolean(hasOwnList && santri.halaqah && !isOwnHalaqahForUstadz(santri.halaqah, mePersonal));
  if (badalAbs && !ketVal.toLowerCase().includes('badal')) {
    ketVal = ketVal ? `${ketVal} [Badal: ${mePersonal.name}]` : `[Badal: ${mePersonal.name}]`;
  }
  const pencatatNama = getEffectivePenyimakLabel(santri);

  let record = UstadzState.absensi.find(a => a.tanggal === tanggal && a.sesi === sesi && a.santriId === santriId);
  if (record) {
    record.status = eff.status;
    record.keterangan = ketVal;
    record.dicatatOleh = pencatatNama;
    if (badalAbs) { record.isBadal = true; record.badalBy = mePersonal.name; }
  } else {
    UstadzState.absensi.push({
      id: "ABS-" + Date.now() + "-" + Math.floor(Math.random() * 10000),
      tanggal,
      sesi,
      santriId: santri.id,
      santriNama: santri.nama,
      program: santri.program,
      halaqah: santri.halaqah,
      status: eff.status,
      keterangan: ketVal,
      dicatatOleh: pencatatNama,
      isBadal: badalAbs,
      badalBy: badalAbs ? mePersonal.name : ''
    });
  }

  delete ustadzAbsensiDraftMap[key];
  if (UstadzState.expandedMobileSantriId === santriId) {
    UstadzState.expandedMobileSantriId = '';
  }

  saveUstadzStorage();
  renderPresensiTable();
  showToast(`✅ Absensi ${santri.nama} (${eff.status}) berhasil disimpan & dikirim!`, "success");
}
window.simpanSingleAbsensi = simpanSingleAbsensi;

function recalcUstadzAbsensiStatsUI() {
  const { tanggal, sesi } = getUstadzAbsensiSessionCtx();
  const list = getFilteredAbsensiSantri();
  let cHS = 0, cHN = 0, cI = 0, cS = 0, cA = 0;
  list.forEach(s => {
    const st = getEffectiveUstadzAbsensiEntry(tanggal, sesi, s.id).status;
    if (st === 'Hadir (Setor)') cHS++;
    else if (st === 'Hadir (Tidak Setor)') cHN++;
    else if (st === 'Izin') cI++;
    else if (st === 'Sakit') cS++;
    else cA++;
  });
  updateAbsensiStats(cHS, cHN, cI, cS, cA);
}

function updateUstadzAbsensiSaveBarUI() {
  const count = Object.keys(ustadzAbsensiDraftMap).length;
  const bar = document.getElementById('absensiSaveBar');
  const info = document.getElementById('absensiDraftInfo');
  const btnBatal = document.getElementById('btnBatalDraftAbsensi');
  const btnTop = document.getElementById('btnSimpanAbsensiTop');
  const btnBottom = document.getElementById('btnSimpanAbsensiBottom');

  if (bar) {
    bar.style.display = count > 0 ? 'flex' : 'none';
    bar.classList.toggle('has-draft', count > 0);
  }
  if (btnBatal) btnBatal.style.display = count > 0 ? 'inline-flex' : 'none';
  if (info) {
    info.innerHTML = `📝 <strong style="color:#b45309;">${count} absensi belum dikirim.</strong> Klik tombol untuk menyimpan sekaligus.`;
  }
  const labelBtn = count > 0 ? `💾 Simpan & Kirim Absensi (${count})` : `💾 Simpan & Kirim Absensi`;
  if (btnTop) btnTop.textContent = labelBtn;
  if (btnBottom) btnBottom.textContent = labelBtn;
}

window.hasPendingAbsensiDraft = function() {
  return Object.keys(ustadzAbsensiDraftMap).length > 0;
};

function updateAbsensiStats(hadirSetor, hadirNoSetor, izin, sakit, alpa) {
  const elHadirSetor = document.getElementById('countHadirSetor');
  const elHadirNoSetor = document.getElementById('countHadirNoSetor');
  const elIzin = document.getElementById('countIzin');
  const elSakit = document.getElementById('countSakit');
  const elAlpa = document.getElementById('countAlpa');

  if (elHadirSetor) elHadirSetor.textContent = `Hadir & Setor: ${hadirSetor}`;
  if (elHadirNoSetor) elHadirNoSetor.textContent = `Hadir Belum Setor: ${hadirNoSetor}`;
  if (elIzin) elIzin.textContent = `Izin: ${izin}`;
  if (elSakit) elSakit.textContent = `Sakit: ${sakit}`;
  if (elAlpa) elAlpa.textContent = `Alpa / Belum Absen: ${alpa}`;
}

function updateSingleAbsensiStatus(santriId, status) {
  const { tanggal, sesi } = getUstadzAbsensiSessionCtx();
  const eff = getEffectiveUstadzAbsensiEntry(tanggal, sesi, santriId);
  const ketEl = document.getElementById(`ketAbsen_${santriId}`);
  const key = `${tanggal}|${sesi}|${santriId}`;
  ustadzAbsensiDraftMap[key] = {
    tanggal,
    sesi,
    santriId,
    status,
    keterangan: ketEl ? ketEl.value : eff.keterangan
  };

  syncUstadzAbsensiRowUI(santriId);
  recalcUstadzAbsensiStatsUI();
  updateUstadzAbsensiSaveBarUI();
}

function updateSingleAbsensiKeterangan(santriId, keterangan) {
  const { tanggal, sesi } = getUstadzAbsensiSessionCtx();
  const eff = getEffectiveUstadzAbsensiEntry(tanggal, sesi, santriId);
  const key = `${tanggal}|${sesi}|${santriId}`;
  ustadzAbsensiDraftMap[key] = {
    tanggal,
    sesi,
    santriId,
    status: eff.status,
    keterangan
  };
  const tr = document.getElementById(`rowAbsen_${santriId}`);
  if (tr) tr.classList.add('row-draft-unsaved');
  const mCard = document.getElementById(`mobileCardAbsen_${santriId}`);
  if (mCard) mCard.classList.add('m-card-draft');
  const dKet = document.getElementById(`ketAbsen_${santriId}`);
  if (dKet && dKet.value !== keterangan) dKet.value = keterangan;
  const mKet = document.getElementById(`mobileKetAbsen_${santriId}`);
  if (mKet && mKet.value !== keterangan) mKet.value = keterangan;
  updateUstadzAbsensiSaveBarUI();
}

function quickSetAbsensi(santriId, status) {
  updateSingleAbsensiStatus(santriId, status);
}

function setSemuaAbsen(targetStatus) {
  const { tanggal, sesi } = getUstadzAbsensiSessionCtx();
  const targetList = getFilteredAbsensiSantri();

  if (targetList.length === 0) {
    showToast("Tidak ada santri pada filter saat ini.", "warning");
    return;
  }

  targetList.forEach(santri => {
    const eff = getEffectiveUstadzAbsensiEntry(tanggal, sesi, santri.id);
    const key = `${tanggal}|${sesi}|${santri.id}`;
    ustadzAbsensiDraftMap[key] = {
      tanggal,
      sesi,
      santriId: santri.id,
      status: targetStatus,
      keterangan: eff.keterangan
    };
    syncUstadzAbsensiRowUI(santri.id);
  });

  recalcUstadzAbsensiStatsUI();
  updateUstadzAbsensiSaveBarUI();
  const labelGroup = UstadzState.selectedUstadz ? `santri (${UstadzState.selectedUstadz})` : 'semua santri';
  showToast(`${targetList.length} ${labelGroup} ditandai '${targetStatus}'. Klik "Simpan & Kirim Absensi" untuk menyimpan!`, 'info');
}

function batalDraftPresensiHarian() {
  const keys = Object.keys(ustadzAbsensiDraftMap);
  if (keys.length === 0) return;
  if (!confirm(`Batalkan ${keys.length} perubahan absensi yang belum disimpan?`)) return;
  const scrollY = window.scrollY;
  keys.forEach(k => delete ustadzAbsensiDraftMap[k]);
  renderPresensiTable();
  window.scrollTo(0, scrollY);
  showToast("Perubahan absensi dibatalkan.", "info");
}
window.batalDraftPresensiHarian = batalDraftPresensiHarian;

function simpanPresensiHarian() {
  const draftKeys = Object.keys(ustadzAbsensiDraftMap);
  let committed = 0;

  draftKeys.forEach(key => {
    const item = ustadzAbsensiDraftMap[key];
    if (!item) return;
    const santri = UstadzState.santri.find(s => s.id === item.santriId);
    if (!santri) {
      delete ustadzAbsensiDraftMap[key];
      return;
    }
    const mePersonal = UstadzState.loggedInUstadz;
    const hasOwnList = getUstadzAccountHalaqahList(mePersonal).length > 0;
    const badalAbs = Boolean(hasOwnList && santri.halaqah && !isOwnHalaqahForUstadz(santri.halaqah, mePersonal));
    let ketFinal = (item.keterangan || '').trim();
    if (badalAbs && !ketFinal.toLowerCase().includes('badal')) {
      ketFinal = ketFinal ? `${ketFinal} [Badal: ${mePersonal.name}]` : `[Badal: ${mePersonal.name}]`;
    }
    const pencatatNama = getEffectivePenyimakLabel(santri);

    let record = UstadzState.absensi.find(a => a.tanggal === item.tanggal && a.sesi === item.sesi && a.santriId === item.santriId);
    if (record) {
      record.status = item.status;
      record.keterangan = ketFinal;
      record.dicatatOleh = pencatatNama;
      if (badalAbs) { record.isBadal = true; record.badalBy = mePersonal.name; }
    } else {
      UstadzState.absensi.push({
        id: "ABS-" + Date.now() + "-" + Math.floor(Math.random() * 10000),
        tanggal: item.tanggal,
        sesi: item.sesi,
        santriId: santri.id,
        santriNama: santri.nama,
        program: santri.program,
        halaqah: santri.halaqah,
        status: item.status,
        keterangan: ketFinal,
        dicatatOleh: pencatatNama,
        isBadal: badalAbs,
        badalBy: badalAbs ? mePersonal.name : ''
      });
    }
    delete ustadzAbsensiDraftMap[key];
    syncUstadzAbsensiRowUI(santri.id);
    committed++;
  });

  saveUstadzStorage();
  if (typeof pushLocalToCloud === 'function') pushLocalToCloud(true);
  recalcUstadzAbsensiStatsUI();
  updateUstadzAbsensiSaveBarUI();
  showToast(
    committed > 0
      ? `Alhamdulillah! ${committed} data presensi berhasil disimpan & dikirim!`
      : "Alhamdulillah! Seluruh data presensi sesi ini sudah tersimpan rapi.",
    "success"
  );
}

function quickSetorFromAbsen(santriId) {
  openModalSetoran(santriId);
}

// ================= FITUR MULTI-SELECT & RESET PRESENSI (PANEL USTADZ) =================
function toggleSelectAllAbsensi(checked) {
  document.querySelectorAll('.check-absensi-item').forEach(cb => {
    cb.checked = checked;
  });
  updateSelectedAbsensiUI();
}

function updateSelectedAbsensiUI() {
  const allBoxes = Array.from(document.querySelectorAll('.check-absensi-item'));
  const checkedBoxes = allBoxes.filter(cb => cb.checked);
  const count = checkedBoxes.length;

  const checkAll = document.getElementById('checkAllAbsensi');
  if (checkAll) {
    checkAll.checked = allBoxes.length > 0 && count === allBoxes.length;
    checkAll.indeterminate = count > 0 && count < allBoxes.length;
  }

  const bar = document.getElementById('absensiBulkActionBar');
  if (!bar) return;

  if (count === 0) {
    bar.style.display = 'none';
    bar.innerHTML = '';
    return;
  }

  bar.style.display = 'flex';
  bar.innerHTML = `
    <span class="bulk-count-badge">✓ Terpilih: <strong>${count}</strong> santri</span>
    <button type="button" class="bulk-btn bulk-btn-success" onclick="bulkSetAbsensiStatus('Hadir (Setor)')">✓ Set Hadir & Setor</button>
    <button type="button" class="bulk-btn bulk-btn-primary" onclick="bulkSetAbsensiStatus('Hadir (Tidak Setor)')">⚡ Hadir Belum Setor</button>
    <button type="button" class="bulk-btn bulk-btn-secondary" onclick="bulkSetAbsensiStatus('Izin')">✉️ Set Izin</button>
    <button type="button" class="bulk-btn bulk-btn-secondary" onclick="bulkSetAbsensiStatus('Sakit')">🏥 Set Sakit</button>
    <button type="button" class="bulk-btn bulk-btn-secondary" onclick="bulkSetAbsensiStatus('Alpa')">✕ Set Alpa</button>
    <button type="button" class="bulk-btn bulk-btn-danger" onclick="hapusAbsensiBulk()">🗑️ Reset Presensi</button>
    <button type="button" class="bulk-btn bulk-btn-secondary" onclick="batalPilihAbsensi()">Batal</button>
  `;
}

function batalPilihAbsensi() {
  document.querySelectorAll('.check-absensi-item').forEach(cb => { cb.checked = false; });
  const checkAll = document.getElementById('checkAllAbsensi');
  if (checkAll) { checkAll.checked = false; checkAll.indeterminate = false; }
  updateSelectedAbsensiUI();
}

function bulkSetAbsensiStatus(newStatus) {
  const checkedBoxes = Array.from(document.querySelectorAll('.check-absensi-item:checked'));
  const santriIds = checkedBoxes.map(cb => cb.value);
  if (santriIds.length === 0) return;

  const tanggalInput = document.getElementById('absensiTanggal');
  const sesiSelect = document.getElementById('absensiSesi');
  if (!tanggalInput || !sesiSelect) return;
  const tanggal = tanggalInput.value || new Date().toISOString().split('T')[0];
  const sesi = sesiSelect.value || (UstadzState.settings.sesiSetoran && UstadzState.settings.sesiSetoran[0]) || "Shubuh";

  santriIds.forEach(santriId => {
    const santri = UstadzState.santri.find(s => s.id === santriId);
    if (!santri) return;
    let record = UstadzState.absensi.find(a => a.tanggal === tanggal && a.sesi === sesi && a.santriId === santriId);
    if (record) {
      record.status = newStatus;
    } else {
      UstadzState.absensi.push({
        id: "ABS-" + Date.now() + "-" + Math.floor(Math.random() * 10000),
        tanggal: tanggal,
        sesi: sesi,
        santriId: santri.id,
        santriNama: santri.nama,
        program: santri.program,
        halaqah: santri.halaqah,
        status: newStatus,
        keterangan: "",
        dicatatOleh: UstadzState.selectedUstadz || "Ustadz Pembimbing"
      });
    }
  });

  saveUstadzStorage();
  renderPresensiTable();
  showToast(`${santriIds.length} santri berhasil diubah status menjadi "${newStatus}".`, "success");
}

function hapusAbsensiBulk() {
  const checkedBoxes = Array.from(document.querySelectorAll('.check-absensi-item:checked'));
  const santriIds = checkedBoxes.map(cb => cb.value);
  if (santriIds.length === 0) return;

  const tanggalInput = document.getElementById('absensiTanggal');
  const sesiSelect = document.getElementById('absensiSesi');
  if (!tanggalInput || !sesiSelect) return;
  const tanggal = tanggalInput.value || new Date().toISOString().split('T')[0];
  const sesi = sesiSelect.value || (UstadzState.settings.sesiSetoran && UstadzState.settings.sesiSetoran[0]) || "Shubuh";

  if (!confirm(`Hapus / reset catatan presensi ${santriIds.length} santri terpilih pada sesi ini? Data akan dikembalikan ke status awal.`)) return;

  UstadzState.absensi = UstadzState.absensi.filter(a => !(a.tanggal === tanggal && a.sesi === sesi && santriIds.includes(a.santriId)));
  saveUstadzStorage();
  renderPresensiTable();
  showToast(`Presensi ${santriIds.length} santri berhasil di-reset.`, "info");
}

function hapusSingleAbsensi(santriId) {
  const { tanggal, sesi } = getUstadzAbsensiSessionCtx();
  const santri = UstadzState.santri.find(s => s.id === santriId);
  const nama = santri ? santri.nama : 'santri';
  const draftKey = `${tanggal}|${sesi}|${santriId}`;
  const hadDraft = Boolean(ustadzAbsensiDraftMap[draftKey]);
  if (hadDraft) delete ustadzAbsensiDraftMap[draftKey];

  const idx = UstadzState.absensi.findIndex(a => a.tanggal === tanggal && a.sesi === sesi && a.santriId === santriId);
  if (idx !== -1 || hadDraft) {
    if (idx !== -1) {
      UstadzState.absensi.splice(idx, 1);
      saveUstadzStorage();
    }
    const ketEl = document.getElementById(`ketAbsen_${santriId}`);
    if (ketEl) ketEl.value = '';
    syncUstadzAbsensiRowUI(santriId);
    recalcUstadzAbsensiStatsUI();
    updateUstadzAbsensiSaveBarUI();
    showToast(`Presensi ${nama} pada sesi ${sesi} berhasil di-reset.`, "info");
  } else {
    showToast(`Santri ${nama} belum memiliki catatan presensi tersimpan di sesi ini.`, "warning");
  }
}

function resetPresensiSesiIni() {
  const { tanggal, sesi } = getUstadzAbsensiSessionCtx();
  const draftKeys = Object.keys(ustadzAbsensiDraftMap).filter(k => k.startsWith(`${tanggal}|${sesi}|`));
  const count = UstadzState.absensi.filter(a => a.tanggal === tanggal && a.sesi === sesi).length + draftKeys.length;
  if (count === 0) {
    alert(`Tidak ada rekaman presensi pada tanggal ${formatTanggalIndo(tanggal)} sesi ${sesi}.`);
    return;
  }

  if (!confirm(`Reset seluruh rekaman presensi (${count} data) pada tanggal ${formatTanggalIndo(tanggal)} sesi ${sesi}? Data akan dikembalikan ke status awal (belum absen).`)) return;

  const prevScrollY = window.scrollY;
  draftKeys.forEach(k => delete ustadzAbsensiDraftMap[k]);
  UstadzState.absensi = UstadzState.absensi.filter(a => !(a.tanggal === tanggal && a.sesi === sesi));
  saveUstadzStorage();
  renderPresensiTable();
  window.scrollTo(0, prevScrollY);
  showToast(`Presensi tanggal ${formatTanggalIndo(tanggal)} sesi ${sesi} berhasil di-reset.`, "info");
}

// ================= TAB 2: HASIL SETORAN HARIAN =================
function renderSetoranUstadzChips() {
  const container = document.getElementById('setoranUstadzChips');
  const notice = document.getElementById('setoranActiveUstadzNotice');
  if (!container) return;

  const genderFilter = document.getElementById('setoranFilterGender')?.value || '';
  const list = getDaftarUstadzHalaqah(genderFilter);
  if (UstadzState.selectedSetoranUstadz && !list.some(l => l.name === UstadzState.selectedSetoranUstadz)) {
    UstadzState.selectedSetoranUstadz = '';
  }
  const current = UstadzState.selectedSetoranUstadz || '';
  const totalSetoran = (UstadzState.setoran || []).filter(item => !genderFilter || getUstadzSantriGender(item) === genderFilter).length;

  if (notice) {
    if (current) {
      notice.style.display = 'inline-block';
      notice.innerHTML = `✓ Filter: <strong>${escapeHtml(current)}</strong> <button type="button" onclick="pilihSetoranUstadz('')" style="margin-left:6px; background:none; border:none; color:#047857; text-decoration:underline; cursor:pointer; font-size:11px;">Tampilkan Semua</button>`;
    } else {
      notice.style.display = 'none';
      notice.innerHTML = '';
    }
  }

  let chipsHtml = `
    <button type="button" 
      class="ustadz-chip ${!current ? 'active' : ''}" 
      onclick="pilihSetoranUstadz('')"
      title="Tampilkan seluruh setoran harian">
      📚 <strong>Semua Setoran${genderFilter === 'L' ? ' Putra' : (genderFilter === 'P' ? ' Putri' : '')}</strong> <span class="chip-count">${totalSetoran}</span>
    </button>
  `;

  const activeChips = list;
  activeChips.forEach(item => {
    const isActive = item.name === current;
    const isPutri = item.jenisKelamin === 'P';
    const icon = isPutri ? '🧕' : '👳‍♂️';
    chipsHtml += `
      <button type="button" 
        class="ustadz-chip ${isActive ? 'active' : ''}" 
        onclick="pilihSetoranUstadz('${escapeHtml(item.name)}')"
        title="Filter setoran santri ${escapeHtml(item.name)}">
        ${icon} <strong>${escapeHtml(item.name)}</strong>
      </button>
    `;
  });

  container.innerHTML = chipsHtml;
}

function pilihSetoranUstadz(halaqah) {
  UstadzState.selectedSetoranUstadz = halaqah || '';
  renderSetoranUstadzChips();
  renderSetoranTable();
}

function renderSetoranTable() {
  const search = document.getElementById('setoranSearch')?.value?.toLowerCase() || '';
  const genderFilter = document.getElementById('setoranFilterGender')?.value || '';
  const jenisFilter = document.getElementById('setoranFilterJenis')?.value || '';
  const nilaiFilter = document.getElementById('setoranFilterNilai')?.value || '';
  const selectedUstadz = UstadzState.selectedSetoranUstadz || '';

  const tbody = document.getElementById('tableSetoranBody');
  const mobileSetoranList = document.getElementById('mobileSetoranList');
  if (!tbody) return;
  tbody.innerHTML = '';
  if (mobileSetoranList) mobileSetoranList.innerHTML = '';

  if (!selectedUstadz) {
    tbody.innerHTML = `<tr><td colspan="10" class="empty-state" style="padding:28px 16px; text-align:center;">
      <div style="font-size:26px; margin-bottom:8px;">👳‍♂️</div>
      <div style="font-weight:700; color:#334155;">Pilih nama Ustadz / Ustadzah di atas untuk melihat riwayat setoran santri binaan.</div>
    </td></tr>`;
    updateSelectedSetoranUI();
    return;
  }

  let filtered = [...UstadzState.setoran].filter(item => {
    const santriObj = UstadzState.santri.find(s => s.id === item.santriId);
    if (genderFilter && getUstadzSantriGender(santriObj || item) !== genderFilter) return false;
    if (selectedUstadz) {
      const halaqahSantri = santriObj ? santriObj.halaqah : (item.halaqah || '');
      const matchUstadz = isSameHalaqah(halaqahSantri, selectedUstadz) || 
        (item.penyimak && item.penyimak.toLowerCase().includes(selectedUstadz.toLowerCase()));
      if (!matchUstadz) return false;
    }
    const matchSearch = !search || 
      item.santriNama.toLowerCase().includes(search) || 
      (item.suratNama && item.suratNama.toLowerCase().includes(search)) || 
      (item.catatan && item.catatan.toLowerCase().includes(search)) ||
      (item.penyimak && item.penyimak.toLowerCase().includes(search));
    const matchJenis = !jenisFilter || item.jenisSetoran === jenisFilter;
    const matchNilai = !nilaiFilter || item.nilai === nilaiFilter;
    return matchSearch && matchJenis && matchNilai;
  });

  filtered.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

  const badgeLogCount = document.getElementById('badgeRiwayatLogCount');
  if (badgeLogCount) badgeLogCount.textContent = String(filtered.length);

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="10" class="empty-state" style="padding:28px 16px; text-align:center;">
      <div style="font-size:26px; margin-bottom:8px;">📖</div>
      <div style="font-weight:700; color:#334155;">Belum ada riwayat hasil setoran harian untuk filter ini.</div>
      <div style="font-size:12px; color:#64748b; margin-top:4px;">Klik nama santri di atas untuk mencatat setoran.</div>
    </td></tr>`;
    if (mobileSetoranList) {
      mobileSetoranList.innerHTML = `<div style="padding:20px 14px; text-align:center; background:#f8fafc; border:1px dashed #cbd5e1; border-radius:12px; font-size:12.5px; color:#64748b;">📖 Belum ada riwayat setoran untuk filter ini.</div>`;
    }
    updateSelectedSetoranUI();
    return;
  }

  filtered.forEach(item => {
    let badgeProgram = `<span class="badge badge-tahfidz">Tahfidz</span>`;
    if (item.program === 'Binnadzor') {
      badgeProgram = `<span class="badge badge-binnadzor">Binnadzor</span>`;
    } else if (item.program === 'Pasca Tahfidz') {
      badgeProgram = `<span class="badge badge-pasca">Pasca Tahfidz</span>`;
    }

    const chipNilai = getNilaiChipHtml(item.nilai);
    const sObj = UstadzState.santri.find(s => s.id === item.santriId);
    const jkBadge = getUstadzGenderBadgeHtml(getUstadzSantriGender(sObj || item));

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="text-align:center;"><input type="checkbox" class="check-setoran-item" value="${item.id}" onchange="updateSelectedSetoranUI()"></td>
      <td>
        <strong>${formatTanggalIndo(item.tanggal)}</strong>
        <div style="font-size:11.5px; color:var(--dark-500);">${escapeHtml(item.sesi || '-')}</div>
      </td>
      <td>
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
          <strong style="font-size:13px;">${escapeHtml(item.santriNama)}</strong>
          ${jkBadge}
        </div>
        ${(sObj && sObj.kelasSekolah) ? `<div style="font-size:11px; color:#0284c7; font-weight:600; margin-top:2px;">🏫 Kelas ${escapeHtml(sObj.kelasSekolah)}</div>` : ''}
      </td>
      <td>${badgeProgram}</td>
      <td><span style="font-weight:600; font-size:12px;">${escapeHtml(item.jenisSetoran)}</span></td>
      <td>
        ${formatSetoranRingkasUstadz(item)}
      </td>
      <td>${chipNilai}</td>
      <td style="font-size:12px; color:var(--dark-600); max-width:200px;">${escapeHtml(item.catatan || '-')}</td>
      <td style="font-size:12px; color:var(--dark-500);">${escapeHtml(item.penyimak || '-')}</td>
      <td style="text-align:right;">
        <button class="btn btn-secondary btn-sm" onclick="editSetoran('${item.id}')" title="Koreksi Setoran">✏️</button>
        <button class="btn btn-secondary btn-sm" onclick="hapusSetoran('${item.id}')" title="Hapus Setoran" style="color:var(--danger);">🗑️</button>
      </td>
    `;
    tbody.appendChild(tr);

    if (mobileSetoranList) {
      const mCard = document.createElement('div');
      mCard.className = 'm-setoran-card';
      mCard.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-bottom:6px;">
          <div style="min-width:0;">
            <strong style="font-size:13.5px; color:#0f172a;">${escapeHtml(item.santriNama)}</strong>
            <div style="font-size:11px; color:#64748b; margin-top:1px;">${formatTanggalIndo(item.tanggal)} • ${escapeHtml((item.sesi || '-').split('(')[0].trim())}</div>
          </div>
          ${chipNilai}
        </div>
        <div style="font-size:12.5px; color:#065f46; font-weight:700; margin-bottom:4px;">
          ${formatSetoranRingkasUstadz(item)}
        </div>
        ${item.catatan ? `<div style="font-size:11.5px; color:#475569; margin-bottom:6px;">📝 ${escapeHtml(item.catatan)}</div>` : ''}
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding-top:8px; border-top:1px solid #f1f5f9;">
          <span style="font-size:11px; color:#64748b;">Penyimak: ${escapeHtml(item.penyimak || '-')}</span>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="editSetoran('${item.id}')" style="padding:4px 10px; font-size:11.5px;">✏️ Edit</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="hapusSetoran('${item.id}')" style="padding:4px 10px; font-size:11.5px; color:var(--danger);">🗑️</button>
          </div>
        </div>
      `;
      mobileSetoranList.appendChild(mCard);
    }
  });

  updateSelectedSetoranUI();
}

function getNilaiChipHtml(nilai) {
  let badgeClass = 'badge-success';
  if (nilai?.includes('A')) badgeClass = 'badge-success';
  else if (nilai?.includes('B')) badgeClass = 'badge-info';
  else if (nilai?.includes('C')) badgeClass = 'badge-warning';
  else if (nilai?.includes('D')) badgeClass = 'badge-danger';
  return `<span class="badge ${badgeClass}">${escapeHtml(nilai || 'Belum Dinilai')}</span>`;
}

function isKelasE(target) {
  const h = typeof target === 'string'
    ? target
    : (target && target.halaqah ? target.halaqah : '');
  if (!h) return false;
  return /\bkelas\s*e\d*\b/i.test(h);
}

function isJilidSetoran(item) {
  if (!item) return false;
  return Boolean(item.jilid) || item.jenisSetoran === 'Bacaan Jilid (Kelas E)';
}

function formatSetoranHalamanBadge(item) {
  if (!item) return '';
  const hAwal = Number(item.halamanAwal);
  const hAkhir = Number(item.halamanAkhir);
  const jml = Number(item.halaman);
  if (hAwal > 0 && hAkhir > 0) {
    const rangeTxt = hAwal === hAkhir ? `Hlm ${hAwal}` : `Hlm ${hAwal}–${hAkhir}`;
    const cnt = jml > 0 ? jml : Math.max(1, hAkhir - hAwal + 1);
    return ` • ${rangeTxt} (${cnt} hlm)`;
  }
  if (jml > 0) return ` (${jml} hlm)`;
  return '';
}

function syncUstadzSetoranHalamanCount() {
  const aw = parseInt(document.getElementById('formSetoranHalamanAwal')?.value, 10);
  const ak = parseInt(document.getElementById('formSetoranHalamanAkhir')?.value, 10);
  const jmlEl = document.getElementById('formSetoranHalaman');
  if (!jmlEl) return;
  if (!isNaN(aw) && aw > 0 && !isNaN(ak) && ak >= aw) {
    jmlEl.value = ak - aw + 1;
  } else if (!isNaN(aw) && aw > 0 && (isNaN(ak) || !document.getElementById('formSetoranHalamanAkhir')?.value)) {
    jmlEl.value = 1;
  }
}
window.syncUstadzSetoranHalamanCount = syncUstadzSetoranHalamanCount;

function formatSetoranRingkasUstadz(item) {
  if (!item) return '-';
  if (isJilidSetoran(item)) {
    const jilidLabel = item.jilid || item.suratNama || 'Jilid 1';
    const hlmLabel = item.halaman ? ` • Halaman ${item.halaman}` : '';
    return `📘 ${escapeHtml(jilidLabel)}${hlmLabel}`;
  }
  return `<strong>Juz ${item.juz || '-'}</strong> • QS. ${escapeHtml(item.suratNama || '-')} : ${item.ayatAwal || 1}-${item.ayatAkhir || 1}<span style="font-size:11.5px; color:#64748b;">${formatSetoranHalamanBadge(item)}</span>`;
}

function syncModalSetoranMode(forceMode) {
  const jenisEl = document.getElementById('formSetoranJenis');
  const jilidWrap = document.getElementById('formSetoranJilidFields');
  const quranWrap = document.getElementById('formSetoranQuranFields');
  const jilidSelect = document.getElementById('formSetoranJilid');
  const hlmJilid = document.getElementById('formSetoranHalamanJilid');
  if (!jilidWrap || !quranWrap) return;

  const isJilidMode = typeof forceMode === 'boolean'
    ? forceMode
    : (jenisEl && jenisEl.value === 'Bacaan Jilid (Kelas E)');

  jilidWrap.style.display = isJilidMode ? 'block' : 'none';
  quranWrap.style.display = isJilidMode ? 'none' : 'block';
  if (jilidSelect) jilidSelect.required = isJilidMode;
  if (hlmJilid) hlmJilid.required = isJilidMode;
  if (typeof updateUstadzSetoranTasmiPutriBanner === 'function') updateUstadzSetoranTasmiPutriBanner();
}
window.syncModalSetoranMode = syncModalSetoranMode;

// ================= MODAL CATAT HASIL SETORAN =================
function populateModalSetoranHalaqahFilter() {
  const selectHalaqah = document.getElementById('formSetoranFilterHalaqah');
  if (!selectHalaqah) return;

  const genderFilter = document.getElementById('absensiFilterGender')?.value || '';
  const list = getDaftarUstadzHalaqah(genderFilter);
  const currentUstadz = UstadzState.selectedUstadz || '';

  const binnadzorList = [];
  const tahfidzList = [];
  list.forEach(item => {
    if (item.group === 'binnadzor' || item.name.toLowerCase().startsWith('kelas') || item.name.toLowerCase().includes('binnadzor')) {
      binnadzorList.push(item);
    } else {
      tahfidzList.push(item);
    }
  });

  selectHalaqah.innerHTML = `<option value="">-- Pilih Kelas / Ustadz --</option>`;

  const appendGroup = (label, items) => {
    if (!items.length) return;
    const grp = document.createElement('optgroup');
    grp.label = label;
    items.forEach(item => {
      const opt = document.createElement('option');
      opt.value = item.name;
      const selfTag = currentUstadz && isSameHalaqah(item.name, currentUstadz) ? ' (Kelas Anda)' : '';
      opt.textContent = `${item.name} (${item.count} santri)${selfTag}`;
      grp.appendChild(opt);
    });
    selectHalaqah.appendChild(grp);
  };

  appendGroup('Kelompok Binnadzor (Per Kelas)', binnadzorList);
  appendGroup('Kelompok Tahfidz (Per Ustadz)', tahfidzList);
}

function renderModalSetoranSantriList() {
  const container = document.getElementById('formSetoranSantriList');
  if (!container) return;

  const selectedHalaqah = document.getElementById('formSetoranFilterHalaqah')?.value || '';
  const query = (document.getElementById('formSetoranCariSantri')?.value || '').trim().toLowerCase();
  const genderFilter = document.getElementById('absensiFilterGender')?.value || '';
  const selectedSantriId = document.getElementById('formSetoranSantri')?.value || '';

  if (!selectedHalaqah && !query) {
    container.innerHTML = `
      <div style="padding:14px 12px; text-align:center; font-size:12px; color:#64748b; line-height:1.5;">
        💡 Pilih <strong>Kelas / Ustadz</strong> di atas atau <strong>ketik nama santri</strong> untuk langsung menemukan santri tanpa scroll panjang.
      </div>
    `;
    return;
  }

  let candidates = (UstadzState.santri || []).filter(s => {
    if (genderFilter && getUstadzSantriGender(s) !== genderFilter) return false;
    if (selectedHalaqah) {
      const matchHalaqah = isSameHalaqah(s.halaqah, selectedHalaqah) ||
        (s.program === 'Pasca Tahfidz' &&
          (selectedHalaqah.toLowerCase().includes('afif') || selectedHalaqah.toLowerCase().includes('pasca')) &&
          getUstadzSantriGender(s) === getUstadzHalaqahGender(selectedHalaqah));
      if (!matchHalaqah) return false;
    }
    if (query) {
      const hay = `${s.nama || ''} ${s.nis || ''} ${s.halaqah || ''} ${s.kelasSekolah || ''} ${s.program || ''}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  candidates.sort((a, b) => (a.nama || '').localeCompare(b.nama || ''));

  if (candidates.length === 0) {
    container.innerHTML = `
      <div style="padding:14px 12px; text-align:center; font-size:12px; color:#64748b;">
        🔍 Santri tidak ditemukan. Coba ubah pilihan kelas/ustadz atau ketik nama lain.
      </div>
    `;
    return;
  }

  const maxRender = 50;
  const shown = candidates.slice(0, maxRender);

  let html = '';
  shown.forEach(s => {
    const isPicked = s.id === selectedSantriId;
    const meModalAcc = UstadzState.loggedInUstadz;
    const hasOwnModalList = getUstadzAccountHalaqahList(meModalAcc).length > 0;
    const isBadal = hasOwnModalList
      ? Boolean(s.halaqah && !isOwnHalaqahForUstadz(s.halaqah, meModalAcc))
      : Boolean(UstadzState.selectedUstadz && s.halaqah && !isSameHalaqah(s.halaqah, UstadzState.selectedUstadz));
    const jkBadge = getUstadzGenderBadgeHtml(getUstadzSantriGender(s));
    html += `
      <button type="button"
        onclick="selectSetoranSantri('${escapeHtml(s.id)}')"
        style="width:100%; text-align:left; padding:8px 10px; border:none; border-bottom:1px solid #f1f5f9; background:${isPicked ? '#ecfdf5' : '#fff'}; cursor:pointer; display:flex; align-items:center; justify-content:space-between; gap:8px;"
        onmouseover="this.style.background='#f0fdf4'"
        onmouseout="this.style.background='${isPicked ? '#ecfdf5' : '#fff'}'">
        <div style="min-width:0; flex:1;">
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <strong style="font-size:12.5px; color:#0f172a;">${escapeHtml(s.nama)}</strong>
            ${jkBadge}
            ${isBadal ? '<span style="font-size:10px; font-weight:700; color:#92400e; background:#fef3c7; border:1px solid #fde68a; border-radius:999px; padding:1px 6px;">Kelas Lain</span>' : ''}
          </div>
          <div style="font-size:11px; color:#64748b; margin-top:2px;">
            ${escapeHtml(s.program || '-')}${s.kelasSekolah ? ' • Kls ' + escapeHtml(s.kelasSekolah) : ''} • ${escapeHtml(s.halaqah || 'Umum')}
          </div>
        </div>
        <span style="font-size:11px; font-weight:700; color:#047857; white-space:nowrap;">${isPicked ? '✓ Dipilih' : 'Pilih →'}</span>
      </button>
    `;
  });

  if (candidates.length > maxRender) {
    html += `
      <div style="padding:8px 10px; text-align:center; font-size:11px; color:#64748b; background:#f8fafc;">
        Menampilkan ${maxRender} dari ${candidates.length} santri. Ketik nama lebih spesifik untuk mempersempit hasil.
      </div>
    `;
  }

  container.innerHTML = html;
}
window.renderModalSetoranSantriList = renderModalSetoranSantriList;

function selectSetoranSantri(santriId, preserveNotes = false) {
  const hiddenInput = document.getElementById('formSetoranSantri');
  const card = document.getElementById('formSetoranSelectedSantriCard');
  const info = document.getElementById('formSetoranSelectedSantriInfo');
  const picker = document.getElementById('formSetoranSantriPicker');
  const s = (UstadzState.santri || []).find(x => x.id === santriId);

  if (!s) {
    if (hiddenInput) hiddenInput.value = '';
    if (card) card.style.display = 'none';
    if (picker) picker.style.display = 'block';
    renderModalSetoranSantriList();
    return;
  }

  if (hiddenInput) hiddenInput.value = s.id;
  const meAcc = UstadzState.loggedInUstadz;
  const hasOwnList = getUstadzAccountHalaqahList(meAcc).length > 0;
  const isBadal = hasOwnList
    ? Boolean(s.halaqah && !isOwnHalaqahForUstadz(s.halaqah, meAcc))
    : Boolean(UstadzState.selectedUstadz && s.halaqah && !isSameHalaqah(s.halaqah, UstadzState.selectedUstadz));
  const jkBadge = getUstadzGenderBadgeHtml(getUstadzSantriGender(s));

  if (info) {
    info.innerHTML = `
      <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
        <strong style="font-size:13.5px; color:#065f46;">${escapeHtml(s.nama)}</strong>
        ${jkBadge}
        ${isBadal ? '<span style="font-size:10.5px; font-weight:700; color:#92400e; background:#fef3c7; border:1px solid #fde68a; border-radius:999px; padding:1px 7px;">🔄 Santri Kelas Lain / Badal</span>' : ''}
      </div>
      <div style="font-size:11.5px; color:#047857; margin-top:2px;">
        ${escapeHtml(s.program || '-')}${s.kelasSekolah ? ' • Kelas ' + escapeHtml(s.kelasSekolah) : ''} • Pembimbing: <strong>${escapeHtml(s.halaqah || 'Umum')}</strong>
      </div>
    `;
  }
  if (card) card.style.display = 'flex';
  if (picker) picker.style.display = 'none';

  if (!preserveNotes) {
    const penyimakEl = document.getElementById('formSetoranPenyimak');
    const catatanEl = document.getElementById('formSetoranCatatan');
    const defaultMusyrif = getEffectivePenyimakLabel(s);
    const badalActor = (UstadzState.loggedInUstadz && UstadzState.loggedInUstadz.name) || UstadzState.selectedUstadz || s.halaqah;
    if (isBadal) {
      if (catatanEl && (!catatanEl.value || catatanEl.value.startsWith('[Setoran Titipan / Badal]') || catatanEl.value.startsWith('[Badal'))) {
        catatanEl.value = `[Setoran Badal] Ustadz pembimbing berhalangan, disimak oleh ${badalActor}`;
      }
    } else if (catatanEl && (catatanEl.value.startsWith('[Setoran Titipan / Badal]') || catatanEl.value.startsWith('[Setoran Badal]'))) {
      catatanEl.value = '';
    }
    if (penyimakEl && defaultMusyrif) {
      penyimakEl.value = defaultMusyrif;
    }

    // Otomatis aktifkan mode Jilid 1-6 + Halaman (tanpa ayat) jika santri Kelas E
    const jenisEl = document.getElementById('formSetoranJenis');
    if (isKelasE(s)) {
      if (jenisEl) jenisEl.value = 'Bacaan Jilid (Kelas E)';
      syncModalSetoranMode(true);
    } else {
      if (jenisEl && jenisEl.value === 'Bacaan Jilid (Kelas E)') {
        jenisEl.value = s.program === 'Binnadzor' ? "Bacaan Al-Qur'an (Bin-Nadzor)" : 'Ziyadah';
      }
      syncModalSetoranMode(false);
    }

    const evalPutri = evaluateUstadzTasmiGolonganPutri(s);
    const juzEl = document.getElementById('formSetoranJuz');
    if (evalPutri.applies && juzEl && juzEl.options.length > 0) {
      if (evalPutri.pending1JuzList.length > 0) {
        juzEl.value = String(evalPutri.pending1JuzList[evalPutri.pending1JuzList.length - 1]);
      } else if (!evalPutri.canAddNewJuz && evalPutri.juzZiyadahList.length > 0) {
        juzEl.value = String(evalPutri.juzZiyadahList[evalPutri.juzZiyadahList.length - 1]);
      }
    }
  }
  updateUstadzSetoranTasmiPutriBanner();
}
window.selectSetoranSantri = selectSetoranSantri;

function bukaPickerSantriSetoran() {
  const picker = document.getElementById('formSetoranSantriPicker');
  const searchInput = document.getElementById('formSetoranCariSantri');
  if (picker) picker.style.display = 'block';
  renderModalSetoranSantriList();
  if (searchInput) searchInput.focus();
}
window.bukaPickerSantriSetoran = bukaPickerSantriSetoran;

function openModalSetoran(preselectedSantriId = null, isKelasLain = false) {
  const form = document.getElementById('formSetoran');
  if (form) form.reset();
  document.getElementById('formSetoranId').value = '';
  document.getElementById('formSetoranSantri').value = '';
  document.getElementById('modalSetoranTitle').textContent = isKelasLain
    ? '📖 Catat Setoran Santri Kelas Lain'
    : '📖 Catat Hasil Setoran Harian Santri';

  // Isi filter Kelas / Ustadz di dalam picker
  populateModalSetoranHalaqahFilter();
  const searchInput = document.getElementById('formSetoranCariSantri');
  if (searchInput) searchInput.value = '';

  // Populate Sesi Dropdown
  const selectSesi = document.getElementById('formSetoranSesi');
  if (selectSesi) {
    selectSesi.innerHTML = '';
    (UstadzState.settings.sesiSetoran || []).forEach(sesi => {
      const opt = document.createElement('option');
      opt.value = sesi;
      opt.textContent = sesi;
      selectSesi.appendChild(opt);
    });
    // Sync with absensi active sesi
    const curAbsensiSesi = document.getElementById('absensiSesi')?.value;
    if (curAbsensiSesi) selectSesi.value = curAbsensiSesi;
  }

  // Default date mengikuti Tanggal Presensi yang sedang aktif (fallback hari ini)
  const curAbsensiTanggal = document.getElementById('absensiTanggal')?.value;
  document.getElementById('formSetoranTanggal').value = curAbsensiTanggal || new Date().toISOString().split('T')[0];
  toggleModalSetoranJadwal(false);
  updateModalSetoranJadwalSummary();

  // Default Musyrif / Penyimak mengikuti akun ustadz yang login (otomatis tandai Badal jika kelas lain)
  const preSantriObj = preselectedSantriId ? (UstadzState.santri || []).find(x => x.id === preselectedSantriId) : null;
  let defaultMusyrif = getEffectivePenyimakLabel(preSantriObj);
  if (isKelasLain && UstadzState.loggedInUstadz?.name && !defaultMusyrif.includes('(Badal)')) {
    defaultMusyrif = `${UstadzState.loggedInUstadz.name} (Badal)`;
  }
  document.getElementById('formSetoranPenyimak').value = defaultMusyrif;

  if (preselectedSantriId) {
    selectSetoranSantri(preselectedSantriId, false);
  } else {
    selectSetoranSantri('', false);
    // Jika ustadz aktif adalah pengajar Kelas E, default langsung siap mode Jilid
    const jenisEl = document.getElementById('formSetoranJenis');
    if (!isKelasLain && isKelasE(UstadzState.selectedUstadz)) {
      if (jenisEl) jenisEl.value = 'Bacaan Jilid (Kelas E)';
      syncModalSetoranMode(true);
    } else {
      syncModalSetoranMode(false);
    }
  }

  populateSurahDropdown();
  populateJuzDropdown();

  if (preselectedSantriId) {
    const sPre = (UstadzState.santri || []).find(x => x.id === preselectedSantriId);
    const evalPutri = evaluateUstadzTasmiGolonganPutri(sPre);
    if (evalPutri.applies) {
      const juzEl = document.getElementById('formSetoranJuz');
      if (juzEl && evalPutri.pending1JuzList.length > 0) {
        juzEl.value = String(evalPutri.pending1JuzList[evalPutri.pending1JuzList.length - 1]);
      } else if (juzEl && !evalPutri.canAddNewJuz && evalPutri.juzZiyadahList.length > 0) {
        juzEl.value = String(evalPutri.juzZiyadahList[evalPutri.juzZiyadahList.length - 1]);
      }
    }
  }
  updateUstadzSetoranTasmiPutriBanner();

  const modal = document.getElementById('modalSetoran');
  if (modal) {
    modal.classList.add('active');
    const modalBody = modal.querySelector('.modal-body');
    if (modalBody) modalBody.scrollTop = 0;
  }
  document.documentElement.classList.add('modal-open');
  document.body.classList.add('modal-open');

  if (!preselectedSantriId && searchInput) {
    setTimeout(() => searchInput.focus(), 120);
  }
}

function closeModalSetoran() {
  const modal = document.getElementById('modalSetoran');
  if (modal) modal.classList.remove('active');
  if (!document.querySelector('.modal-overlay.active')) {
    document.documentElement.classList.remove('modal-open');
    document.body.classList.remove('modal-open');
  }
}

function populateSurahDropdown() {
  const selectSurat = document.getElementById('formSetoranSurat');
  if (!selectSurat) return;
  selectSurat.innerHTML = '';

  const surahs = (typeof QURAN_SURAHS !== 'undefined') ? QURAN_SURAHS : [];
  surahs.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.no;
    opt.textContent = `${s.no}. QS. ${s.latin} (${s.arab}) - Juz ${s.juz} [${s.ayat} ayat]`;
    selectSurat.appendChild(opt);
  });
}

function populateJuzDropdown() {
  const selectJuz = document.getElementById('formSetoranJuz');
  if (!selectJuz) return;
  selectJuz.innerHTML = '';
  for (let j = 1; j <= 30; j++) {
    const opt = document.createElement('option');
    opt.value = j;
    opt.textContent = `Juz ${j}`;
    selectJuz.appendChild(opt);
  }
}

function onSuratChange() {
  const suratNo = parseInt(document.getElementById('formSetoranSurat')?.value, 10);
  if (!suratNo || typeof QURAN_SURAHS === 'undefined') return;
  const surat = QURAN_SURAHS.find(s => s.no === suratNo);
  if (surat) {
    document.getElementById('formSetoranJuz').value = surat.juz;
    document.getElementById('formSetoranAyatAwal').value = 1;
    document.getElementById('formSetoranAyatAkhir').value = Math.min(surat.ayat, 20);
    updateUstadzSetoranTasmiPutriBanner();
  }
}

function simpanSetoran(e) {
  e.preventDefault();
  const id = document.getElementById('formSetoranId').value;
  const santriId = document.getElementById('formSetoranSantri').value;
  const santri = UstadzState.santri.find(s => s.id === santriId);

  if (!santri) {
    showToast("Silakan pilih santri terlebih dahulu melalui pilihan Kelas/Ustadz atau kolom cari nama!", "warning");
    bukaPickerSantriSetoran();
    return;
  }

  const jenisSetoran = document.getElementById('formSetoranJenis').value;
  const isJilidMode = jenisSetoran === 'Bacaan Jilid (Kelas E)' || (document.getElementById('formSetoranJilidFields')?.style.display === 'block');

  const meBadalCheck = UstadzState.loggedInUstadz;
  const hasOwnSetoranList = getUstadzAccountHalaqahList(meBadalCheck).length > 0;
  const isBadalSetoran = Boolean(hasOwnSetoranList && santri.halaqah && !isOwnHalaqahForUstadz(santri.halaqah, meBadalCheck));
  let finalCatatanSetoran = document.getElementById('formSetoranCatatan').value.trim();
  if (isBadalSetoran && !finalCatatanSetoran.toLowerCase().includes('badal')) {
    finalCatatanSetoran = finalCatatanSetoran
      ? `${finalCatatanSetoran} [Disimak Badal: ${meBadalCheck.name}]`
      : `[Disimak Badal: ${meBadalCheck.name}]`;
  }
  const finalPenyimak = document.getElementById('formSetoranPenyimak').value.trim() || getEffectivePenyimakLabel(santri);

  let setoranData;
  let absKetLabel;
  if (isJilidMode) {
    const jilidVal = document.getElementById('formSetoranJilid')?.value || 'Jilid 1';
    const halamanJilid = parseInt(document.getElementById('formSetoranHalamanJilid')?.value, 10) || 1;
    setoranData = {
      id: id || ("STR-" + Date.now() + "-" + Math.floor(Math.random() * 1000)),
      santriId: santri.id,
      santriNama: santri.nama,
      program: santri.program,
      halaqah: santri.halaqah,
      tanggal: document.getElementById('formSetoranTanggal').value,
      sesi: document.getElementById('formSetoranSesi').value,
      jenisSetoran: jenisSetoran || 'Bacaan Jilid (Kelas E)',
      jilid: jilidVal,
      juz: null,
      suratNo: 0,
      suratNama: jilidVal,
      ayatAwal: null,
      ayatAkhir: null,
      halaman: halamanJilid,
      nilai: document.getElementById('formSetoranNilai').value,
      catatan: finalCatatanSetoran,
      penyimak: finalPenyimak,
      isBadal: isBadalSetoran,
      badalBy: isBadalSetoran ? meBadalCheck.name : ''
    };
    absKetLabel = `Telah setor ${jilidVal} Hlm ${halamanJilid}` + (isBadalSetoran ? ` [Badal: ${meBadalCheck.name}]` : '');
  } else {
    const juzVal = parseInt(document.getElementById('formSetoranJuz').value, 10);
    // Cek aturan Ujian Tasmi' Golongan Khusus Santri Putri (1 Juz & 5 Juz) saat menambah Ziyadah juz baru
    if (!id && jenisSetoran === 'Ziyadah') {
      const gate = checkUstadzTasmiGolonganPutriForZiyadah(santri, juzVal);
      if (!gate.allowed) {
        updateUstadzSetoranTasmiPutriBanner();
        alert(`🔒 Belum Boleh Menambah Juz Baru (${santri.nama})\n\n${gate.message}\n\nSilakan selesaikan & catat Ujian Tasmi' Golongan di Panel Pengurus (menu Ujian → Tasmi' Golongan Putri) terlebih dahulu, atau pilih Muraja'ah / lanjutkan juz aktif saat ini.`);
        showToast(gate.message, "warning");
        return;
      }
    }

    const suratNo = parseInt(document.getElementById('formSetoranSurat').value, 10);
    let suratNama = "";
    if (typeof QURAN_SURAHS !== 'undefined') {
      const sObj = QURAN_SURAHS.find(s => s.no === suratNo);
      if (sObj) suratNama = sObj.latin;
    }

    const hAwalVal = parseInt(document.getElementById('formSetoranHalamanAwal')?.value, 10) || null;
    const hAkhirRaw = parseInt(document.getElementById('formSetoranHalamanAkhir')?.value, 10) || null;
    const hAkhirVal = (hAwalVal && !hAkhirRaw) ? hAwalVal : hAkhirRaw;
    const manualJml = parseInt(document.getElementById('formSetoranHalaman')?.value, 10) || 1;
    const computedHalaman = (hAwalVal && hAkhirVal && hAkhirVal >= hAwalVal)
      ? (hAkhirVal - hAwalVal + 1)
      : manualJml;

    setoranData = {
      id: id || ("STR-" + Date.now() + "-" + Math.floor(Math.random() * 1000)),
      santriId: santri.id,
      santriNama: santri.nama,
      program: santri.program,
      halaqah: santri.halaqah,
      tanggal: document.getElementById('formSetoranTanggal').value,
      sesi: document.getElementById('formSetoranSesi').value,
      jenisSetoran: jenisSetoran,
      jilid: '',
      juz: juzVal,
      suratNo: suratNo,
      suratNama: suratNama,
      ayatAwal: parseInt(document.getElementById('formSetoranAyatAwal').value, 10) || 1,
      ayatAkhir: parseInt(document.getElementById('formSetoranAyatAkhir').value, 10) || 1,
      halamanAwal: hAwalVal,
      halamanAkhir: hAkhirVal,
      halaman: computedHalaman,
      nilai: document.getElementById('formSetoranNilai').value,
      catatan: finalCatatanSetoran,
      penyimak: finalPenyimak,
      isBadal: isBadalSetoran,
      badalBy: isBadalSetoran ? meBadalCheck.name : ''
    };
    absKetLabel = `Telah setor QS. ${suratNama}` + (isBadalSetoran ? ` [Badal: ${meBadalCheck.name}]` : '');
  }

  if (id) {
    const idx = UstadzState.setoran.findIndex(item => item.id === id);
    if (idx !== -1) UstadzState.setoran[idx] = setoranData;
  } else {
    UstadzState.setoran.unshift(setoranData);
  }

  // Also auto mark attendance as 'Hadir (Setor)' if not marked yet
  const tgl = setoranData.tanggal;
  const sesi = setoranData.sesi;
  let absRecord = UstadzState.absensi.find(a => a.tanggal === tgl && a.sesi === sesi && a.santriId === santri.id);
  if (absRecord) {
    absRecord.status = 'Hadir (Setor)';
    absRecord.dicatatOleh = setoranData.penyimak;
    if (isBadalSetoran) {
      absRecord.isBadal = true;
      absRecord.badalBy = meBadalCheck.name;
      if (!String(absRecord.keterangan || '').toLowerCase().includes('badal')) {
        absRecord.keterangan = absRecord.keterangan ? `${absRecord.keterangan} [Badal: ${meBadalCheck.name}]` : absKetLabel;
      }
    }
  } else {
    UstadzState.absensi.push({
      id: "ABS-" + Date.now() + "-" + Math.floor(Math.random() * 100),
      tanggal: tgl,
      sesi: sesi,
      santriId: santri.id,
      santriNama: santri.nama,
      program: santri.program,
      halaqah: santri.halaqah,
      status: 'Hadir (Setor)',
      keterangan: absKetLabel,
      dicatatOleh: setoranData.penyimak,
      isBadal: isBadalSetoran,
      badalBy: isBadalSetoran ? meBadalCheck.name : ''
    });
  }

  // Sinkronkan progres juz santri Tahfidz agar status Tasmi' Golongan & Peta Hafalan selalu update
  let santriProgressChanged = false;
  if (santri.program === 'Tahfidz' && !isJilidMode && setoranData.juz) {
    if (!santri.tahfidzProgress) {
      santri.tahfidzProgress = {
        totalJuzHafal: 0,
        juzMutqinList: [],
        juzZiyadahList: [],
        terakhirSetor: '',
        targetJuz: 30
      };
    }
    if (!Array.isArray(santri.tahfidzProgress.juzZiyadahList)) santri.tahfidzProgress.juzZiyadahList = [];
    if (!Array.isArray(santri.tahfidzProgress.juzMutqinList)) santri.tahfidzProgress.juzMutqinList = [];
    santri.tahfidzProgress.terakhirSetor = `Juz ${setoranData.juz}, QS. ${setoranData.suratNama} ayat ${setoranData.ayatAkhir}`;
    if (setoranData.jenisSetoran === 'Ziyadah' && !santri.tahfidzProgress.juzZiyadahList.includes(setoranData.juz)) {
      santri.tahfidzProgress.juzZiyadahList.push(setoranData.juz);
      santri.tahfidzProgress.totalJuzHafal = Math.max(santri.tahfidzProgress.totalJuzHafal || 0, santri.tahfidzProgress.juzZiyadahList.length);
    }
    santriProgressChanged = true;
  }

  delete ustadzAbsensiDraftMap[`${tgl}|${sesi}|${santri.id}`];
  if (UstadzState.expandedMobileSantriId === santri.id) {
    UstadzState.expandedMobileSantriId = '';
  }

  saveUstadzStorage(santriProgressChanged);
  closeModalSetoran();
  renderSetoranTable();
  renderPresensiTable();
  showToast(`✅ Alhamdulillah! Absensi Hadir & detail setoran ${santri.nama} berhasil disimpan & dikirim.`, "success");
}

function editSetoran(id) {
  const item = UstadzState.setoran.find(s => s.id === id);
  if (!item) return;

  openModalSetoran(item.santriId, false);
  document.getElementById('formSetoranId').value = item.id;
  document.getElementById('modalSetoranTitle').textContent = '✏️ Koreksi Hasil Setoran Harian';
  selectSetoranSantri(item.santriId, true);
  document.getElementById('formSetoranTanggal').value = item.tanggal;
  document.getElementById('formSetoranSesi').value = item.sesi;
  updateModalSetoranJadwalSummary();
  document.getElementById('formSetoranJenis').value = item.jenisSetoran || (isJilidSetoran(item) ? 'Bacaan Jilid (Kelas E)' : 'Ziyadah');
  if (isJilidSetoran(item)) {
    syncModalSetoranMode(true);
    const jilidEl = document.getElementById('formSetoranJilid');
    const hlmJilidEl = document.getElementById('formSetoranHalamanJilid');
    if (jilidEl) jilidEl.value = item.jilid || item.suratNama || 'Jilid 1';
    if (hlmJilidEl) hlmJilidEl.value = item.halaman || 1;
  } else {
    syncModalSetoranMode(false);
    document.getElementById('formSetoranJuz').value = item.juz || 1;
    document.getElementById('formSetoranSurat').value = item.suratNo || 1;
    document.getElementById('formSetoranAyatAwal').value = item.ayatAwal || 1;
    document.getElementById('formSetoranAyatAkhir').value = item.ayatAkhir || 1;
    const hAwEl = document.getElementById('formSetoranHalamanAwal');
    const hAkEl = document.getElementById('formSetoranHalamanAkhir');
    if (hAwEl) hAwEl.value = item.halamanAwal || '';
    if (hAkEl) hAkEl.value = item.halamanAkhir || '';
    document.getElementById('formSetoranHalaman').value = item.halaman || 1;
  }
  document.getElementById('formSetoranNilai').value = item.nilai || 'Mumtaz (A)';
  document.getElementById('formSetoranCatatan').value = item.catatan || '';
  document.getElementById('formSetoranPenyimak').value = item.penyimak || '';
}

function hapusSetoran(id) {
  const item = UstadzState.setoran.find(s => s.id === id);
  if (!item) return;
  const labelMateri = isJilidSetoran(item)
    ? `${item.jilid || item.suratNama || 'Jilid'} Hlm ${item.halaman || '-'}`
    : `QS. ${item.suratNama}`;
  if (!confirm(`Hapus catatan setoran ${item.santriNama} (${labelMateri})?`)) return;

  UstadzState.setoran = UstadzState.setoran.filter(s => s.id !== id);
  saveUstadzStorage();
  renderSetoranTable();
  showToast("Catatan setoran berhasil dihapus.", "info");
}

// ================= FITUR MULTI-SELECT SETORAN (PANEL USTADZ) =================
function toggleSelectAllSetoran(checked) {
  document.querySelectorAll('.check-setoran-item').forEach(cb => {
    cb.checked = checked;
  });
  updateSelectedSetoranUI();
}

function updateSelectedSetoranUI() {
  const allBoxes = Array.from(document.querySelectorAll('.check-setoran-item'));
  const checkedBoxes = allBoxes.filter(cb => cb.checked);
  const count = checkedBoxes.length;

  const checkAll = document.getElementById('checkAllSetoran');
  if (checkAll) {
    checkAll.checked = allBoxes.length > 0 && count === allBoxes.length;
    checkAll.indeterminate = count > 0 && count < allBoxes.length;
  }

  const bar = document.getElementById('setoranBulkActionBar');
  if (!bar) return;

  if (count === 0) {
    bar.style.display = 'none';
    bar.innerHTML = '';
    return;
  }

  bar.style.display = 'flex';
  bar.innerHTML = `
    <span class="bulk-count-badge">✓ Terpilih: <strong>${count}</strong> data setoran</span>
    <button type="button" class="bulk-btn bulk-btn-danger" onclick="hapusSetoranBulk()">🗑️ Hapus Setoran Terpilih</button>
    <button type="button" class="bulk-btn bulk-btn-secondary" onclick="batalPilihSetoran()">Batal</button>
  `;
}

function batalPilihSetoran() {
  document.querySelectorAll('.check-setoran-item').forEach(cb => { cb.checked = false; });
  const checkAll = document.getElementById('checkAllSetoran');
  if (checkAll) { checkAll.checked = false; checkAll.indeterminate = false; }
  updateSelectedSetoranUI();
}

function hapusSetoranBulk() {
  const checkedBoxes = Array.from(document.querySelectorAll('.check-setoran-item:checked'));
  const ids = checkedBoxes.map(cb => cb.value);
  if (ids.length === 0) return;
  if (!confirm(`Hapus ${ids.length} data riwayat setoran terpilih? Tindakan ini tidak dapat dibatalkan.`)) return;

  UstadzState.setoran = UstadzState.setoran.filter(s => !ids.includes(s.id));
  saveUstadzStorage();
  renderSetoranTable();
  showToast(`${ids.length} data setoran berhasil dihapus.`, "info");
}

// ================= UTILITIES =================
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatTanggalIndo(dateStr) {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function showToast(message, type = 'info') {
  let toastContainer = document.getElementById('toastContainer');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toastContainer';
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span>${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
  `;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('fade-out');
    setTimeout(() => {
      if (typeof toast.remove === 'function') {
        toast.remove();
      } else if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 400);
  }, 4000);
}

// ================= JADWAL HARI AKTIF & LIBUR PONDOK =================
function getDayInfo(dateStr) {
  if (!dateStr) return { namaHari: '', dayIndex: -1 };
  const parts = dateStr.split('-');
  if (parts.length < 3) return { namaHari: '', dayIndex: -1 };
  const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  const days = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const dayIdx = d.getDay();
  return { namaHari: days[dayIdx] || '', dayIndex: dayIdx };
}

function cekStatusHari(dateStr, settings) {
  if (!dateStr) return { isLibur: false, jenis: 'aktif', hari: '', keterangan: 'Hari Aktif' };
  const dayInfo = getDayInfo(dateStr);
  const dayIdx = dayInfo.dayIndex;
  const namaHari = dayInfo.namaHari;

  // 1. Libur Rutin Mingguan: Kamis (4) & Jumat (5)
  if (dayIdx === 4) {
    return {
      isLibur: true,
      jenis: 'rutin',
      hari: 'Kamis',
      keterangan: 'Libur Rutin Mingguan (Hari Kamis - Halaqah Libur)'
    };
  }
  if (dayIdx === 5) {
    return {
      isLibur: true,
      jenis: 'rutin',
      hari: 'Jumat',
      keterangan: 'Libur Rutin Mingguan (Hari Jumat - Halaqah Libur)'
    };
  }

  // 2. Libur Kondisional / Event Tertentu
  const liburList = (settings && settings.daftarHariLiburKondisional) || [];
  const found = liburList.find(item => item.tanggal === dateStr);
  if (found) {
    return {
      isLibur: true,
      jenis: 'kondisional',
      hari: namaHari,
      keterangan: found.keterangan || 'Libur Event Pondok'
    };
  }

  // 3. Hari Aktif Setoran (Sabtu, Ahad, Senin, Selasa, Rabu)
  return {
    isLibur: false,
    jenis: 'aktif',
    hari: namaHari,
    keterangan: 'Hari Aktif Setoran Halaqah (Sabtu - Rabu)'
  };
}

function renderStatusHariBanner(containerId, dateStr, settings) {
  const container = document.getElementById(containerId);
  if (!container) return;
  if (!dateStr) {
    container.style.display = 'none';
    return;
  }
  const status = cekStatusHari(dateStr, settings);

  if (status.isLibur) {
    const isRutin = status.jenis === 'rutin';
    container.innerHTML = `
      <div style="background:#fffbeb; border:1px solid #fde047; border-left:5px solid #eab308; border-radius:10px; padding:12px 16px; display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;">
        <div style="display:flex; align-items:center; gap:10px;">
          <span style="font-size:24px;">🏖️</span>
          <div>
            <div style="font-weight:700; color:#854d0e; font-size:13.5px;">
              ${isRutin ? `Hari Libur Rutin Halaqah (${status.hari})` : `Hari Libur Pondok: ${escapeHtml(status.keterangan)}`}
            </div>
            <div style="font-size:12px; color:#a16207; margin-top:2px;">
              ${isRutin 
                ? 'Sesuai jadwal resmi, hari Kamis & Jumat adalah hari libur mingguan halaqah setoran. Pengisian presensi & setoran bersifat opsional / badal.' 
                : `Halaqah santri diliburkan karena agenda: ${escapeHtml(status.keterangan)}.`}
            </div>
          </div>
        </div>
        <span style="font-size:11.5px; font-weight:700; background:#fef08a; color:#854d0e; padding:4px 10px; border-radius:20px; border:1px solid #facc15;">
          🏖️ LIBUR HALAQAH
        </span>
      </div>
    `;
    container.style.display = 'block';
  } else {
    container.innerHTML = `
      <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-left:5px solid #22c55e; border-radius:10px; padding:10px 16px; display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;">
        <div style="display:flex; align-items:center; gap:10px;">
          <span style="font-size:20px;">📖</span>
          <div>
            <div style="font-weight:700; color:#14532d; font-size:13px;">
              Hari Aktif Halaqah & Setoran (${status.hari}, ${formatTanggalIndo(dateStr)})
            </div>
            <div style="font-size:11.5px; color:#15803d; margin-top:1px;">
              Jadwal setoran santri aktif: Sabtu s/d Rabu. Silakan isi presensi kehadiran dan capaian setoran santri.
            </div>
          </div>
        </div>
        <span style="font-size:11px; font-weight:700; background:#dcfce7; color:#15803d; padding:3px 10px; border-radius:20px; border:1px solid #86efac;">
          ✅ HARI AKTIF SETORAN
        </span>
      </div>
    `;
    container.style.display = 'block';
  }
}

// ================= MODE SIMULASI SEMENTARA PANEL USTADZ (?demo=ustadz) =================
function previewUstadzDemoLoginScreen(showOverlay) {
  const overlay = document.getElementById('pinLockOverlay');
  if (!overlay) return;
  if (showOverlay) {
    overlay.style.display = 'flex';
    overlay.classList.add('active');
    let closeBtn = document.getElementById('btnDemoCloseLoginPreview');
    if (!closeBtn) {
      closeBtn = document.createElement('button');
      closeBtn.id = 'btnDemoCloseLoginPreview';
      closeBtn.type = 'button';
      closeBtn.onclick = () => previewUstadzDemoLoginScreen(false);
      closeBtn.style.cssText = 'position:fixed; top:56px; right:16px; z-index:100060; background:#fef08a; color:#422006; border:1.5px solid #ca8a04; border-radius:999px; padding:7px 14px; font-size:12px; font-weight:800; cursor:pointer; box-shadow:0 4px 12px rgba(0,0,0,0.25);';
      closeBtn.textContent = '✕ Tutup Preview Layar Login';
      document.body.appendChild(closeBtn);
    }
    closeBtn.style.display = 'inline-block';
  } else {
    overlay.style.display = 'none';
    overlay.classList.remove('active');
    const closeBtn = document.getElementById('btnDemoCloseLoginPreview');
    if (closeBtn) closeBtn.style.display = 'none';
  }
}
window.previewUstadzDemoLoginScreen = previewUstadzDemoLoginScreen;

function activateUstadzDemoSimulation(profileKey = 'putra') {
  window.isUstadzDemoMode = true;
  previewUstadzDemoLoginScreen(false);

  const todayStr = new Date().toISOString().split('T')[0];
  const hPutra1 = 'Halaqah Ust. Misbahul Mujtahidin (Tahfidz Putra)';
  const hPutra2 = 'Halaqah Ust. Ahmad Burhanuddin (Tahfidz Putra)';
  const hPutri1 = 'Kelas Putri Binnadzor A1 (Ustdzh. Maryam)';
  const hPutri2 = 'Halaqah Tahfidz Putri 1 (Ustdzh. Latifah)';

  UstadzState.settings = {
    ...(typeof DEFAULT_SETTINGS !== 'undefined' ? DEFAULT_SETTINGS : {}),
    namaPondok: 'Asrama Tahfidz Sunan Bonang',
    kepalaTahfidz: 'Ust. Misbahul Mujtahidin',
    daftarKelasBinnadzor: ['Kelas A (Ust. Fatih Prayogi)'],
    daftarKelasBinnadzorPutri: [hPutri1],
    daftarHalaqahTahfidz: [hPutra1, hPutra2],
    daftarHalaqahTahfidzPutri: [hPutri2],
    daftarHalaqahPascaTahfidz: [],
    daftarHalaqahPascaTahfidzPutri: [],
    daftarHalaqah: [hPutra1, hPutra2, hPutri1, hPutri2],
    hariAktifSetoran: ['Sabtu', 'Ahad', 'Senin', 'Selasa', 'Rabu'],
    hariLiburRutin: ['Kamis', 'Jumat'],
    daftarHariLiburKondisional: [],
    isPinProtected: false
  };

  if (!UstadzState._demoSeeded) {
    UstadzState._demoSeeded = true;
    UstadzState.santri = [
      { id: 'DM-U-1', nis: '20270001', nama: 'Ahmad Fauzan Al-Ghifari', jenisKelamin: 'L', program: 'Tahfidz', halaqah: hPutra1, kelasSekolah: '8 MTsN 4', asrama: 'Kamar 04', tahfidzProgress: { totalJuzHafal: 11, juzZiyadahList: [1,2,3,4,5,6,7,8,9,29,30], juzMutqinList: [1,2,3,4,5,6,7,29,30], terakhirSetor: 'Juz 9 QS. Al-Anfal' } },
      { id: 'DM-U-2', nis: '20270002', nama: 'Muhammad Rizqi Maulana', jenisKelamin: 'L', program: 'Tahfidz', halaqah: hPutra1, kelasSekolah: '9 MTs MM', asrama: 'Kamar 04', tahfidzProgress: { totalJuzHafal: 6, juzZiyadahList: [1,2,3,4,5,30], juzMutqinList: [1,2,3,30], terakhirSetor: 'Juz 5 QS. An-Nisa' } },
      { id: 'DM-U-3', nis: '20270003', nama: 'Naufal Hakim Ramadhan', jenisKelamin: 'L', program: 'Tahfidz', halaqah: hPutra1, kelasSekolah: '10 MAN 4', asrama: 'Kamar 05', tahfidzProgress: { totalJuzHafal: 15, juzZiyadahList: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15], juzMutqinList: [1,2,3,4,5,6,7,8,9,10], terakhirSetor: 'Juz 15 QS. Al-Isra' } },
      { id: 'DM-U-4', nis: '20270004', nama: 'Dzaky Fairuz Abdillah', jenisKelamin: 'L', program: 'Tahfidz', halaqah: hPutra1, kelasSekolah: '7 MTsN 4', asrama: 'Kamar 03', tahfidzProgress: { totalJuzHafal: 3, juzZiyadahList: [1,2,30], juzMutqinList: [1,30], terakhirSetor: 'Juz 2 QS. Al-Baqarah' } },
      { id: 'DM-U-5', nis: '20270005', nama: 'Farhan Syauqi (Halaqah Badal)', jenisKelamin: 'L', program: 'Tahfidz', halaqah: hPutra2, kelasSekolah: '8 SMP MM', asrama: 'Kamar 06', tahfidzProgress: { totalJuzHafal: 8, juzZiyadahList: [1,2,3,4,5,6,7,8], juzMutqinList: [1,2,3,4,5], terakhirSetor: 'Juz 8 QS. Al-Anam' } },
      { id: 'DM-U-6', nis: '20270006', nama: 'Ilham Firdaus (Halaqah Badal)', jenisKelamin: 'L', program: 'Tahfidz', halaqah: hPutra2, kelasSekolah: '10 MAMM', asrama: 'Kamar 06', tahfidzProgress: { totalJuzHafal: 12, juzZiyadahList: [1,2,3,4,5,6,7,8,9,10,11,12], juzMutqinList: [1,2,3,4,5,6,7,8], terakhirSetor: 'Juz 12 QS. Hud' } },
      { id: 'DM-U-7', nis: '20270007', nama: 'Siti Aisyah Rahmawati', jenisKelamin: 'P', program: 'Binnadzor', halaqah: hPutri1, kelasSekolah: '7 MTs MM', asrama: 'Putri Kamar 02', binnadzorProgress: { terakhirBacaan: 'Juz 24 (QS. Az-Zumar)', hafalanJuz30: 100, hafalanJuz29: 90, hafalanJuz28: 75 } },
      { id: 'DM-U-8', nis: '20270008', nama: 'Nayla Khairunnisa', jenisKelamin: 'P', program: 'Binnadzor', halaqah: hPutri1, kelasSekolah: '8 MTsN 4', asrama: 'Putri Kamar 02', binnadzorProgress: { terakhirBacaan: 'Juz 19 (QS. Al-Furqan)', hafalanJuz30: 100, hafalanJuz29: 80, hafalanJuz28: 40 } },
      { id: 'DM-U-9', nis: '20270009', nama: 'Fatimah Az-Zahra', jenisKelamin: 'P', program: 'Binnadzor', halaqah: hPutri1, kelasSekolah: '7 SMP MM', asrama: 'Putri Kamar 01', binnadzorProgress: { terakhirBacaan: 'Juz 12 (QS. Yusuf)', hafalanJuz30: 95, hafalanJuz29: 50, hafalanJuz28: 20 } },
      { id: 'DM-U-10', nis: '20270010', nama: 'Hafshah Al-Mubarokah (Badal Putri)', jenisKelamin: 'P', program: 'Tahfidz', halaqah: hPutri2, kelasSekolah: '10 MAN 4', asrama: 'Putri Kamar 05', tahfidzProgress: { totalJuzHafal: 4, juzZiyadahList: [1,2,3,30], juzMutqinList: [1,2,30] } }
    ];

    UstadzState.setoran = [
      { id: 'DM-SET-1', santriId: 'DM-U-1', santriNama: 'Ahmad Fauzan Al-Ghifari', program: 'Tahfidz', halaqah: hPutra1, tanggal: todayStr, sesi: 'Shubuh', jenisSetoran: 'Ziyadah', juz: 9, suratNo: 8, suratNama: 'Al-Anfal', ayatAwal: 1, ayatAkhir: 40, halamanAwal: 177, halamanAkhir: 181, halaman: 5, nilai: 'Mumtaz (A)', catatan: 'Bacaan lancar, makhraj sangat jelas.', penyimak: 'Ust. Misbahul Mujtahidin' },
      { id: 'DM-SET-2', santriId: 'DM-U-7', santriNama: 'Siti Aisyah Rahmawati', program: 'Binnadzor', halaqah: hPutri1, tanggal: todayStr, sesi: 'Shubuh', jenisSetoran: "Bacaan Al-Qur'an (Bin-Nadzor)", juz: 24, suratNo: 39, suratNama: 'Az-Zumar', ayatAwal: 32, ayatAkhir: 52, halamanAwal: 462, halamanAkhir: 465, halaman: 4, nilai: 'Mumtaz (A)', catatan: 'Tajwid & waqaf sangat rapi.', penyimak: 'Ustdzh. Maryam' }
    ];

    UstadzState.absensi = [
      { id: 'DM-ABS-1', tanggal: todayStr, sesi: 'Shubuh', santriId: 'DM-U-1', santriNama: 'Ahmad Fauzan Al-Ghifari', program: 'Tahfidz', halaqah: hPutra1, status: 'Hadir (Setor)', keterangan: 'Setor QS. Al-Anfal (Hlm 177-181)', dicatatOleh: 'Ust. Misbahul Mujtahidin' },
      { id: 'DM-ABS-2', tanggal: todayStr, sesi: 'Shubuh', santriId: 'DM-U-7', santriNama: 'Siti Aisyah Rahmawati', program: 'Binnadzor', halaqah: hPutri1, status: 'Hadir (Setor)', keterangan: 'Binnadzor QS. Az-Zumar', dicatatOleh: 'Ustdzh. Maryam' }
    ];
  }

  const isPutri = profileKey === 'putri';
  UstadzState.loggedInUstadz = isPutri
    ? { username: 'maryam', name: 'Ustdzh. Maryam', halaqah: hPutri1, halaqahList: [hPutri1], active: true }
    : { username: 'misbah', name: 'Ust. Misbahul Mujtahidin', halaqah: hPutra1, halaqahList: [hPutra1, hPutri2], active: true };

  initUstadzHeader();
  initUstadzDropdowns();
  autoSelectActiveSesi();
  pilihMyUstadz(UstadzState.loggedInUstadz.halaqah);
  updateUstadzPersonalBarUI();
  syncUstadzWorkspaceVisibility();

  // Banner simulasi atas
  let banner = document.getElementById('ustadzDemoSimBanner');
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'ustadzDemoSimBanner';
    banner.style.cssText = 'background:#fef08a; color:#422006; border-bottom:1.5px solid #eab308; padding:9px 12px; font-size:12px; display:flex; align-items:center; justify-content:center; flex-wrap:wrap; gap:6px; position:sticky; top:0; z-index:100050; text-align:center;';
    banner.innerHTML = `
      <span><strong>SIMULASI PANEL USTADZ</strong> (Aman di memori):</span>
      <button type="button" id="btnDemoUstPutra" onclick="activateUstadzDemoSimulation('putra')" style="border:none; border-radius:999px; padding:4px 10px; font-size:11.5px; font-weight:700; cursor:pointer;">1. Ust. Misbah (Putra)</button>
      <button type="button" id="btnDemoUstPutri" onclick="activateUstadzDemoSimulation('putri')" style="border:none; border-radius:999px; padding:4px 10px; font-size:11.5px; font-weight:700; cursor:pointer;">2. Ustdzh. Maryam (Putri)</button>
      <button type="button" onclick="previewUstadzDemoLoginScreen(true)" style="background:#fff; color:#0a3629; border:1px solid #0a3629; border-radius:999px; padding:3px 10px; font-size:11.5px; font-weight:700; cursor:pointer;">3. Layar Login &amp; PWA</button>
      <span style="opacity:0.4;">|</span>
      <a href="index.html?demo=psb" style="background:#fff; color:#1f2522; border:1px solid #a16207; text-decoration:none; border-radius:999px; padding:3px 9px; font-size:11px; font-weight:700;">PSB</a>
      <a href="admin-tahfidz.html?demo=pengurus" style="background:#fff; color:#1f2522; border:1px solid #a16207; text-decoration:none; border-radius:999px; padding:3px 9px; font-size:11px; font-weight:700;">Keamanan &amp; Ubudiyah</a>
      <a href="portal-wali.html?demo=wali" style="background:#fff; color:#1f2522; border:1px solid #a16207; text-decoration:none; border-radius:999px; padding:3px 9px; font-size:11px; font-weight:700;">Portal Wali</a>
      <a href="panel-ustadz.html" style="background:#422006; color:#fef08a; text-decoration:none; border-radius:999px; padding:3px 9px; font-size:11px; font-weight:700;">Keluar</a>
    `;
    document.body.insertBefore(banner, document.body.firstChild);
  }

  const bP = document.getElementById('btnDemoUstPutra');
  const bPi = document.getElementById('btnDemoUstPutri');
  if (bP) {
    bP.style.background = !isPutri ? '#0a3629' : '#ffffff';
    bP.style.color = !isPutri ? '#ffffff' : '#0a3629';
  }
  if (bPi) {
    bPi.style.background = isPutri ? '#9d174d' : '#ffffff';
    bPi.style.color = isPutri ? '#ffffff' : '#9d174d';
  }

  showToast(`Mode Simulasi aktif sebagai ${UstadzState.loggedInUstadz.name}. Silakan coba absen, catat setoran, & tombol "+ Badal Guru Lain" (aman di memori).`, 'info');
}
window.activateUstadzDemoSimulation = activateUstadzDemoSimulation;
