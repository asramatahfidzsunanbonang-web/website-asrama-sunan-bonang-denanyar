// =========================================================================
// Cloudflare Worker Proxy Aman — Asrama Tahfidz Sunan Bonang Denanyar
// Endpoints:
//   GET  /api/health        -> Cek status Worker & konfigurasi secret proxy
//   GET  /api/public-stats  -> Statistik agregat beranda (Santri & Asatidz saja)
//   POST /api/wali-login    -> Verifikasi No. WA + Password/NIS di server, kembalikan data 1 santri saja
//   POST /api/wali-session  -> Pulihkan/segarkan sesi rapor wali dengan token bertanda tangan HMAC-SHA256
// =========================================================================

const FIREBASE_PROJECT_ID = 'website-utama-asrama';
const FIREBASE_API_KEY = 'AIzaSyAdFsegVP0K-HsOf1lX1ZTgHDIf7GMihR4';
const DEFAULT_PROXY_EMAIL = 'portal-proxy@sunanbonang.pondok.id';
const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents`;

const SAFE_PUBLIC_SETTING_KEYS = [
  'namaPondok', 'alamatPondok', 'pengasuhPondok', 'kepalaTahfidz',
  'noWaAdmin', 'noWaAdminPutri', 'noWaPutra', 'noWaPutri',
  'hariAktifSetoran', 'hariLiburRutin', 'daftarHariLiburKondisional',
  'sesiSetoran', 'logoPondok'
];

// Cache token Firebase Auth di memori isolate Worker (~50 menit)
let cachedAuthToken = { token: '', expiresAt: 0 };
// Cache statistik agregat beranda (~5 menit)
let cachedPublicStats = { data: null, expiresAt: 0 };

function jsonResp(obj, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders
    }
  });
}

function normalizePhone(p) {
  if (!p) return '';
  let clean = String(p).replace(/\D/g, '');
  if (clean.startsWith('62')) clean = clean.substring(2);
  if (clean.startsWith('0')) clean = clean.substring(1);
  return clean;
}

// ================= DECODER REST API FIRESTORE =================
function fromFsVal(val) {
  if (!val || typeof val !== 'object') return null;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('nullValue' in val) return null;
  if ('timestampValue' in val) return val.timestampValue;
  if ('arrayValue' in val) {
    const arr = val.arrayValue && Array.isArray(val.arrayValue.values) ? val.arrayValue.values : [];
    return arr.map(fromFsVal);
  }
  if ('mapValue' in val) {
    const out = {};
    const fields = (val.mapValue && val.mapValue.fields) || {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = fromFsVal(v);
    }
    return out;
  }
  return null;
}

function fromFsDoc(doc) {
  if (!doc || !doc.fields) return null;
  const out = {};
  for (const [k, v] of Object.entries(doc.fields)) {
    out[k] = fromFsVal(v);
  }
  return out;
}

// ================= FIREBASE AUTH PROXY TOKEN (READ-ONLY) =================
async function getProxyIdToken(env) {
  const secretPass = String(env.FIREBASE_PROXY_PASSWORD || '').trim();
  if (!secretPass) {
    throw new Error('PROXY_NOT_CONFIGURED');
  }
  const now = Date.now();
  if (cachedAuthToken.token && cachedAuthToken.expiresAt > now + 60_000) {
    return cachedAuthToken.token;
  }
  const email = String(env.FIREBASE_PROXY_EMAIL || DEFAULT_PROXY_EMAIL).trim();
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${FIREBASE_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: secretPass, returnSecureToken: true })
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`PROXY_AUTH_FAILED:${res.status}:${txt.slice(0, 120)}`);
  }
  const data = await res.json();
  const ttlSec = Math.max(300, Number(data.expiresIn || 3600) - 300);
  cachedAuthToken = {
    token: data.idToken,
    expiresAt: now + ttlSec * 1000
  };
  return data.idToken;
}

async function fetchFsDoc(docPath, idToken) {
  const res = await fetch(`${FIRESTORE_BASE}/${docPath}`, {
    headers: { Authorization: `Bearer ${idToken}` }
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`FS_DOC_${res.status}:${docPath}`);
  const raw = await res.json();
  return fromFsDoc(raw);
}

async function fetchFsCollectionDocs(colName, idToken) {
  const docs = [];
  let pageToken = '';
  for (let guard = 0; guard < 20; guard++) {
    const qs = pageToken ? `?pageSize=100&pageToken=${encodeURIComponent(pageToken)}` : '?pageSize=100';
    const res = await fetch(`${FIRESTORE_BASE}/${colName}${qs}`, {
      headers: { Authorization: `Bearer ${idToken}` }
    });
    if (res.status === 404) break;
    if (!res.ok) throw new Error(`FS_COL_${res.status}:${colName}`);
    const raw = await res.json();
    if (Array.isArray(raw.documents)) {
      for (const d of raw.documents) {
        const parsed = fromFsDoc(d);
        if (parsed) docs.push(parsed);
      }
    }
    if (!raw.nextPageToken) break;
    pageToken = raw.nextPageToken;
  }
  return docs;
}

async function fetchShardedItems(colName, idToken) {
  const docs = await fetchFsCollectionDocs(colName, idToken);
  const items = [];
  for (const d of docs) {
    if (Array.isArray(d.items)) {
      for (const it of d.items) {
        if (it) items.push(it);
      }
    }
  }
  return items;
}

// ================= CRYPTO HELPERS (SHA-256 & HMAC SESSION) =================
async function hashWaliPasswordSha256(santriKey, rawPass) {
  const cleanPass = String(rawPass || '').trim();
  if (!cleanPass) return '';
  const salted = `sb-wali-v1:${String(santriKey || '').trim()}:${cleanPass}`;
  const buf = new TextEncoder().encode(salted);
  const digest = await crypto.subtle.digest('SHA-256', buf);
  const hex = Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
  return 'sha256:' + hex;
}

function toBase64Url(bytes) {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str) {
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
  const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function signSessionToken(payloadObj, secret) {
  const keyData = new TextEncoder().encode('sb-wali-session-v1:' + secret);
  const key = await crypto.subtle.importKey('raw', keyData, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const payloadB64 = toBase64Url(new TextEncoder().encode(JSON.stringify(payloadObj)));
  const sigBuf = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payloadB64));
  const sigB64 = toBase64Url(new Uint8Array(sigBuf));
  return `${payloadB64}.${sigB64}`;
}

async function verifySessionToken(token, secret) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payloadB64, sigB64] = token.split('.');
  if (!payloadB64 || !sigB64) return null;
  try {
    const keyData = new TextEncoder().encode('sb-wali-session-v1:' + secret);
    const key = await crypto.subtle.importKey('raw', keyData, { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('HMAC', key, fromBase64Url(sigB64), new TextEncoder().encode(payloadB64));
    if (!ok) return null;
    const payload = JSON.parse(new TextDecoder().decode(fromBase64Url(payloadB64)));
    if (!payload || !payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch (e) {
    return null;
  }
}

// ================= HELPER USTADZ DEDUP & FILTER =================
function canonicalUstadzKey(raw) {
  const cleaned = String(raw || '')
    .toLowerCase()
    .replace(/kelas\s+[a-e][0-9]*/gi, ' ')
    .replace(/\b(halaqah|pasca|tahfidz|binnadzor|putra|putri|ust\.?|ustadz|ustadzah|ustdzh\.?|kh\.?|h\.?|hj\.?|m\.?|lc\.?|m\.ag\.?|m\.pd\.?|m\.si\.?|al-?hafidz)\b/gi, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  return cleaned.split(' ').filter(w => w.length >= 2).slice(0, 2).join(' ');
}

function findMatchingUstadz(halaqah, allUstadz) {
  if (!halaqah || !Array.isArray(allUstadz)) return [];
  const raw = String(halaqah).trim().toLowerCase();
  const match = allUstadz.find(u => {
    const uh = String(u?.halaqah || '').trim().toLowerCase();
    const un = String(u?.nama || '').trim().toLowerCase();
    return uh === raw || un === raw;
  }) || allUstadz.find(u => {
    const cm1 = raw.match(/kelas\s*([a-e][1-3]?)\b/i);
    if (!cm1) return false;
    const cm2 = String(u?.halaqah || '').match(/kelas\s*([a-e][1-3]?)\b/i);
    return cm2 && cm2[1].toUpperCase() === cm1[1].toUpperCase();
  }) || allUstadz.find(u => {
    const k1 = canonicalUstadzKey(raw);
    const k2 = canonicalUstadzKey(u?.nama || u?.halaqah || '');
    return k1 && k2 && (k1 === k2 || k1.includes(k2) || k2.includes(k1));
  });
  if (!match) return [];
  return [{
    nama: match.nama || '',
    halaqah: match.halaqah || '',
    noHp: match.noHp || match.noWa || ''
  }];
}

function stripSensitiveSantriFields(s) {
  if (!s || typeof s !== 'object') return s;
  const clone = { ...s };
  delete clone.passwordWali;
  delete clone.passwordWaliHash;
  return clone;
}

async function buildSingleSantriBundle(santri, idToken, secret) {
  const sId = String(santri.id || '');
  const sNis = String(santri.nis || '');
  const matchItem = (it) => it && ((sId && String(it.santriId || '') === sId) || (sNis && String(it.nis || '') === sNis));

  const [
    allSetoran,
    allAbsensi,
    allPelanggaran,
    allPerizinan,
    allJamaah,
    allEkskul,
    settingsDoc,
    ustadzDoc,
    brandDoc
  ] = await Promise.all([
    fetchShardedItems('sitahfidz_v2_setoran', idToken),
    fetchShardedItems('sitahfidz_v2_absensi', idToken),
    fetchShardedItems('sitahfidz_v2_pelanggaran', idToken),
    fetchShardedItems('sitahfidz_v2_perizinan', idToken),
    fetchShardedItems('sitahfidz_v2_ubudiyah_jamaah', idToken),
    fetchShardedItems('sitahfidz_v2_ubudiyah_ekskul', idToken),
    fetchFsDoc('sitahfidz_v2_config/settings', idToken),
    fetchFsDoc('sitahfidz_v2_config/ustadz', idToken),
    fetchFsDoc('sitahfidz_v2_media/brand', idToken)
  ]);

  const rawSettings = (settingsDoc && settingsDoc.settings) || {};
  const safeSettings = {};
  for (const k of SAFE_PUBLIC_SETTING_KEYS) {
    if (rawSettings[k] !== undefined) safeSettings[k] = rawSettings[k];
  }
  if (!safeSettings.logoPondok && brandDoc && brandDoc.logoPondok) {
    safeSettings.logoPondok = brandDoc.logoPondok;
  }

  const matchedUstadz = findMatchingUstadz(santri.halaqah, ustadzDoc ? ustadzDoc.ustadz : []);
  const sessionToken = await signSessionToken(
    { sid: sId, nis: sNis, exp: Date.now() + 12 * 60 * 60 * 1000 },
    secret
  );

  return {
    ok: true,
    sessionToken,
    santri: stripSensitiveSantriFields(santri),
    setoran: allSetoran.filter(matchItem),
    absensi: allAbsensi.filter(matchItem),
    pelanggaran: allPelanggaran.filter(matchItem),
    perizinan: allPerizinan.filter(matchItem),
    jamaah: allJamaah.filter(matchItem),
    ekskul: allEkskul.filter(matchItem),
    ustadz: matchedUstadz,
    settings: safeSettings
  };
}

// ================= HANDLERS =================
async function handlePublicStats(env) {
  const now = Date.now();
  if (cachedPublicStats.data && cachedPublicStats.expiresAt > now) {
    return jsonResp(cachedPublicStats.data, 200, { 'Cache-Control': 'public, max-age=300' });
  }
  const idToken = await getProxyIdToken(env);
  const [santriItems, ustadzDoc] = await Promise.all([
    fetchShardedItems('sitahfidz_v2_santri', idToken),
    fetchFsDoc('sitahfidz_v2_config/ustadz', idToken)
  ]);
  const deletedIds = new Set(Array.isArray(ustadzDoc?.deletedSantriIds) ? ustadzDoc.deletedSantriIds : []);
  const santriCount = santriItems.filter(s => s && s.id && !deletedIds.has(s.id)).length;

  const uniqueUstadz = new Set();
  const ustArr = Array.isArray(ustadzDoc?.ustadz) ? ustadzDoc.ustadz : [];
  for (const u of ustArr) {
    const k = canonicalUstadzKey(u?.nama || u?.halaqah || '');
    if (k) uniqueUstadz.add(k);
  }

  const data = {
    ok: true,
    santriCount,
    ustadzCount: uniqueUstadz.size
  };
  cachedPublicStats = { data, expiresAt: now + 5 * 60 * 1000 };
  return jsonResp(data, 200, { 'Cache-Control': 'public, max-age=300' });
}

async function handleWaliLogin(request, env) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResp({ ok: false, error: 'Format permintaan tidak valid.' }, 400);
  }
  const cleanWa = normalizePhone(body?.wa || '');
  const rawPass = String(body?.password || '').trim();
  const chosenSantriId = String(body?.santriId || '').trim();

  if (!cleanWa || cleanWa.length < 8 || !rawPass) {
    return jsonResp({ ok: false, error: 'Masukkan Nomor WhatsApp wali terdaftar dan password akses ananda.' }, 400);
  }

  const idToken = await getProxyIdToken(env);
  const [santriItems, ustadzDoc] = await Promise.all([
    fetchShardedItems('sitahfidz_v2_santri', idToken),
    fetchFsDoc('sitahfidz_v2_config/ustadz', idToken)
  ]);
  const deletedIds = new Set(Array.isArray(ustadzDoc?.deletedSantriIds) ? ustadzDoc.deletedSantriIds : []);

  const candidates = santriItems.filter(s => {
    if (!s || !s.id || deletedIds.has(s.id)) return false;
    const sWa = normalizePhone(s.noHpWali || s.noWaWali || '');
    return Boolean(sWa && sWa === cleanWa);
  });

  const matches = [];
  for (const s of candidates) {
    const storedHash = String(s.passwordWaliHash || '').trim();
    const customPassLegacy = String(s.passwordWali || '').trim();
    if (storedHash) {
      const inputHash = await hashWaliPasswordSha256(s.id || s.nis, rawPass);
      if (inputHash === storedHash) matches.push(s);
      continue;
    }
    if (customPassLegacy) {
      if (rawPass === customPassLegacy) matches.push(s);
      continue;
    }
    const nisExact = String(s.nis || '').trim();
    if (!nisExact) continue;
    const nisDigits = nisExact.replace(/\D/g, '');
    const passDigits = rawPass.replace(/\D/g, '');
    if (
      rawPass.toLowerCase() === nisExact.toLowerCase() ||
      (nisDigits.length >= 4 && nisDigits === passDigits && passDigits === rawPass)
    ) {
      matches.push(s);
    }
  }

  if (matches.length === 0) {
    return jsonResp({
      ok: false,
      error: 'Kombinasi Nomor WhatsApp Wali dan Password tidak cocok. Pastikan menggunakan NIS ananda (atau password khusus dari Admin Utama jika pernah diganti).'
    }, 401);
  }

  if (matches.length > 1) {
    const picked = chosenSantriId ? matches.find(m => m.id === chosenSantriId || m.nis === chosenSantriId) : null;
    if (!picked) {
      return jsonResp({
        ok: true,
        multiple: true,
        candidates: matches.map(m => ({
          id: m.id,
          nis: m.nis,
          nama: m.nama,
          program: m.program || '-',
          halaqah: m.halaqah || '-',
          namaWali: m.namaWali || '-'
        }))
      }, 200);
    }
    const bundle = await buildSingleSantriBundle(picked, idToken, env.FIREBASE_PROXY_PASSWORD);
    return jsonResp(bundle, 200);
  }

  const bundle = await buildSingleSantriBundle(matches[0], idToken, env.FIREBASE_PROXY_PASSWORD);
  return jsonResp(bundle, 200);
}

async function handleWaliSession(request, env) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResp({ ok: false, error: 'Sesi tidak valid.' }, 400);
  }
  const secret = String(env.FIREBASE_PROXY_PASSWORD || '').trim();
  if (!secret) throw new Error('PROXY_NOT_CONFIGURED');

  const payload = await verifySessionToken(body?.sessionToken, secret);
  if (!payload || (!payload.sid && !payload.nis)) {
    return jsonResp({ ok: false, error: 'Sesi telah berakhir. Silakan login kembali.' }, 401);
  }

  const idToken = await getProxyIdToken(env);
  const santriItems = await fetchShardedItems('sitahfidz_v2_santri', idToken);
  const santri = santriItems.find(s => s && ((payload.sid && s.id === payload.sid) || (payload.nis && s.nis === payload.nis)));
  if (!santri) {
    return jsonResp({ ok: false, error: 'Data santri tidak ditemukan.' }, 404);
  }

  const bundle = await buildSingleSantriBundle(santri, idToken, secret);
  return jsonResp(bundle, 200);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      try {
        if (url.pathname === '/api/health' && request.method === 'GET') {
          return jsonResp({
            ok: true,
            proxyConfigured: Boolean(String(env.FIREBASE_PROXY_PASSWORD || '').trim())
          });
        }
        if (url.pathname === '/api/public-stats' && request.method === 'GET') {
          return await handlePublicStats(env);
        }
        if (url.pathname === '/api/wali-login' && request.method === 'POST') {
          return await handleWaliLogin(request, env);
        }
        if (url.pathname === '/api/wali-session' && request.method === 'POST') {
          return await handleWaliSession(request, env);
        }
        return jsonResp({ ok: false, error: 'Endpoint tidak ditemukan.' }, 404);
      } catch (err) {
        const msg = String(err?.message || err);
        if (msg === 'PROXY_NOT_CONFIGURED') {
          return jsonResp({ ok: false, code: 'PROXY_NOT_CONFIGURED', error: 'Server proxy belum dikonfigurasi.' }, 503);
        }
        return jsonResp({ ok: false, error: 'Terjadi gangguan pada server proxy. Coba lagi sesaat.' }, 500);
      }
    }

    return env.ASSETS.fetch(request);
  }
};
