// ========================================================
// Website Resmi Pondok Pesantren Tahfidz Al-Qur'an
// Controller & Data Handler (Offline-First / LocalStorage)
// ========================================================

const STORAGE_KEYS = {
  ARTICLES: 'pondok_articles_data',
  GALLERY: 'pondok_gallery_data',
  PSB: 'psb_pendaftar_list',
  SETTINGS: 'sitahfidz_settings',
  CONTENT: 'sitahfidz_website_content',
  FACILITIES: 'sitahfidz_web_facilities',
  SEKOLAH_FORMAL: 'sitahfidz_sekolah_formal',
  EKSTRAKURIKULER: 'sitahfidz_ekstrakurikuler',
  BIAYA: 'sitahfidz_web_biaya',
  REKENING: 'sitahfidz_web_rekening',
  ALUMNI: 'sitahfidz_web_alumni'
};

// ================= DEFAULT SAMPLE DATA =================
const DEFAULT_ARTICLES = [];

const DEFAULT_GALLERY = [];

// ================= SARANA & FASILITAS PESANTREN =================
const DEFAULT_FACILITIES = [
  {
    id: "FAC-01",
    title: "Masjid Jami' Pesantren",
    icon: "🕌",
    badge: "Pusat Ibadah & Tahfidz",
    capacity: "500 Jamaah",
    image: "https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&w=1200&q=80",
    snippet: "Pusat shalat berjamaah 5 waktu, qiyamul lail, dan halaqah setoran hafalan santri.",
    fullDesc: "Masjid Jami' Pesantren merupakan pusat gravitasi spiritual santri Asrama Tahfidz Sunan Bonang. Dilengkapi karpet tebal berkualitas tinggi, tata suara akustik jernih, area serambi luas untuk halaqah setoran, dan wudhu modern yang suci. Seluruh santri diwajibkan mendirikan shalat fardhu 5 waktu secara berjamaah tepat waktu.",
    specs: [
      "Kapasitas 500 Jamaah shalat berjamaah",
      "Full karpet empuk & wangi terjaga kebersihannya",
      "Sound system akustik jernih untuk bacaan tartil",
      "Area halaqah tahfidz putra dan putri terpisah mandiri",
      "Tempat wudhu luas dengan sirkulasi air mengalir suci"
    ],
    schedule: "Kegiatan: Shalat Fardhu 5 Waktu, Halaqah Ba'da Shubuh, Ba'da Ashar, Ba'da Maghrib, dan Qiyamul Lail rutin."
  },
  {
    id: "FAC-02",
    title: "Asrama Nyaman & Bersih",
    icon: "🏢",
    badge: "Hunian Santri Representatif",
    capacity: "Kamar 6-8 Santri",
    image: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80",
    snippet: "Asrama representatif dengan pemisahan area komplek putra dan putri secara mandiri.",
    fullDesc: "Kompleks asrama dirancang dengan ventilasi silang yang sejuk, pencahayaan matahari melimpah, dan ranjang kayu bertingkat yang kokoh. Setiap santri mendapatkan lemari pribadi terkunci. Asrama didampingi Musyrif Asrama 24 jam untuk membimbing adab istirahat, kebersihan harian, dan ketertiban belajar mandiri.",
    specs: [
      "Ranjang tingkat kayu jati kokoh & kasur busa nyaman",
      "Lemari pribadi penyimpanan baju dan mushaf tiap santri",
      "Sirkulasi udara alami melimpah dan tidak pengap",
      "Musyrif pembimbing mendampingi dan standby 24 jam",
      "Area jemuran luas beratap terik dan kamar mandi bersih"
    ],
    schedule: "Kegiatan: Waktu istirahat qoilulah (tidur siang), waktu tidur malam (22.00 WIB), dan bangun qiyamul lail (03.30 WIB)."
  },
  {
    id: "FAC-03",
    title: "Aula Halaqah Ber-AC",
    icon: "📖",
    badge: "Ruang Tahfidz Khusus",
    capacity: "12 Kelompok Halaqah",
    image: "https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=1200&q=80",
    snippet: "Ruang bimbingan tahfidz yang sejuk dan tenang untuk kenyamanan santri menyimak.",
    fullDesc: "Ruang aula khusus tahfidz berpendingin ruangan (AC) yang hening dan tenang untuk mengoptimalkan fokus hafalan. Digunakan untuk bimbingan fashahah Binnadzor, ujian tasmi' bil-ghaib bertingkat, sertifikasi hafalan, serta program karantina tahfidz jelang wisuda.",
    specs: [
      "Pendingin udara (Full AC) sejuk & kedap kebisingan luar",
      "Meja rehal kayu jati ukir standar halaqah tahfidz",
      "Papan progres monitoring hafalan santri terupdate",
      "Sistem micro-audio untuk listening murattal standar Imam Masjidil Haram",
      "Kapasitas simultan untuk 12 kelompok bimbingan asatidz"
    ],
    schedule: "Kegiatan: Sesi Ziyadah pagi (07.30 - 10.30 WIB) dan Tasmi' mandiri sore hari."
  },
  {
    id: "FAC-04",
    title: "Perpustakaan Kitab & Mushaf",
    icon: "📚",
    badge: "Khazanah Keilmuan Islam",
    capacity: "2.000+ Judul Kitab",
    image: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=80",
    snippet: "Koleksi kitab tafsir, hadits, fiqih, serta berbagai mushaf rasm Utsmani.",
    fullDesc: "Pusat literasi pesantren yang mengoleksi ribuan kitab rujukan salafush shalih: Tafsir Ibnu Katsir, Tafsir Jalalain, Fathul Qorib, Tuhfatul Athfal, Matan Al-Jazariyah, serta beragam mushaf cetakan Madinah dan Kemenag RI. Santri dibiasakan muthala'ah untuk memperdalam adab, fiqih ibadah, dan ilmu tajwid.",
    specs: [
      "Koleksi 2.000+ judul kitab kuning, hadits, dan syarah",
      "Koleksi Mushaf Al-Qur'an Standar Madinah & Rasm Utsmani",
      "Ruang baca lesehan berkarpet empuk dan meja muthala'ah",
      "Buku wawasan sejarah Islam dan biografi ulama huffadz",
      "Katalog penataan rapi dengan bimbingan pustakawan pondok"
    ],
    schedule: "Kegiatan: Dibuka setiap hari untuk muthala'ah mandiri dan kajian kitab kuning ba'da Ashar."
  },
  {
    id: "FAC-05",
    title: "Dapur & Ruang Makan",
    icon: "🍽️",
    badge: "Gizi & Kehalalan Terjamin",
    capacity: "Layanan 2x Sehari",
    image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1200&q=80",
    snippet: "Penyediaan menu makan santri bergizi, higienis, dan terjaga kehalalannya 2x sehari.",
    fullDesc: "Dikelola oleh tim juru masak pesantren dengan standar kebersihan tinggi. Menggunakan bahan makanan segar pilihan bersertifikasi halal untuk mencukupi kebutuhan gizi, protein, dan stamina fisik santri selama menempuh hafalan Al-Qur'an sepanjang hari.",
    specs: [
      "Penyajian makan 2 kali sehari (Pagi dan Sore/Malam)",
      "Menu variatif 4 sehat seimbang (protein hewani/nabati, sayuran, buah)",
      "Sistem air minum filter RO (Reverse Osmosis) higienis tanpa batas",
      "Peralatan memasak dan makan stainless steel standar food-grade",
      "Ruang makan luas dengan adab makan sunnah Rasulullah SAW"
    ],
    schedule: "Jadwal Makan: Pagi (06.30 WIB), Siang (12.30 WIB), dan Sore (17.00 WIB)."
  },
  {
    id: "FAC-06",
    title: "Sarana Olahraga & Lapangan",
    icon: "⚽",
    badge: "Kebugaran & Sportivitas",
    capacity: "Lapangan Futsal & Badminton",
    image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80",
    snippet: "Lapangan futsal, bulu tangkis, dan tenis meja untuk menjaga kebugaran jasmani santri.",
    fullDesc: "Menghafal Al-Qur'an membutuhkan stamina raga yang prima. Pesantren menyediakan area olahraga terbuka untuk futsal, bulu tangkis, tenis meja, dan senam santri. Olahraga diselenggarakan pada jadwal khusus agar santri tetap bugar, rileks, dan memiliki ukhuwah yang erat.",
    specs: [
      "Lapangan futsal luas dengan jaring pengaman keliling",
      "2 lapangan bulu tangkis (badminton) dengan pencahayaan",
      "Meja tenis meja (pingpong) indoor untuk rekreasi sehat",
      "Peralatan olahraga panahan (archery) sunnah",
      "Didukung Pos Kesehatan Pesantren (UKS) siaga"
    ],
    schedule: "Jadwal Olahraga: Sore hari ba'da Ashar (Selasa & Jumat) serta hari Ahad pagi."
  }
];

// ================= PROGRAM PENDIDIKAN PESANTREN =================
const DEFAULT_PROGRAMS = [
  {
    id: "PROG-01",
    title: "1. Program Binnadzor",
    badge: "Sistem Kelas A s.d. E",
    stage: "Tahap 1 - Fondasi Fashahah",
    icon: "📖",
    image: "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=1200&q=80",
    snippet: "Jenjang awal wajib bagi santri baru. Dikelompokkan ke Kelas A s.d. E (rombel A1, A2...) dibina langsung Asatidz pengampu.",
    fullDesc: "Program pondasi fashahah yang wajib dilalui setiap santri baru sebelum memasuki tahfidz 30 juz. Fokus meluruskan makharijul huruf, ketertiban hukum tajwid, mad, waqaf ibtida, dan pemahaman tanda ghorib Al-Qur'an secara talaqqi tatap muka huruf demi huruf.",
    targetHafalan: "Khatam 30 Juz Bi-An-Nadzor secara tartil + Wajib Hafal Juz 28, 29, 30 + Surat Pilihan (Yasin, Al-Waqi'ah, Ar-Rahman, Al-Mulk).",
    metode: "Talaqqi musyafahah tatap muka, pembagian kelas berjenjang (A1, A2, B1...), evaluasi setoran tajwid harian.",
    evaluasi: "Tes harian makhraj huruf, ujian tengah semester fashahah, dan persiapan menuju Tes Maqbul triwulanan.",
    features: [
      "Khotmil Qur'an 30 Juz Bi-An-Nadzor (Kefasihan tajwid & ghorib)",
      "Target Wajib Hafalan 3 Juz: Juz 28, Juz 29, dan Juz 30",
      "Hafalan Surat Pilihan: Surat Yasin, Ar-Rahman, Al-Waqi'ah, Al-Mulk",
      "Pembagian rombel fleksibel (A1, A2, B1...) dengan Asatidz pendamping"
    ]
  },
  {
    id: "PROG-02",
    title: "2. Tes Maqbul & Program Maqbul",
    badge: "Evaluasi Tiap 3 Bulan",
    stage: "Tahap 2 - Jembatan Akselerasi",
    icon: "🌟",
    image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80",
    snippet: "Jembatan akselerasi pra-tahfidz. Setiap 3 bulan diadakan Tes Maqbul untuk menguji ketuntasan bacaan santri Binnadzor.",
    fullDesc: "Gerbang penyaringan kualitas santri. Setiap 3 bulan sekali diadakan sidang evaluasi komprehensif (Tes Maqbul). Santri yang dinyatakan Maqbul (Lulus) dipromosikan ke Program Maqbul untuk pembinaan intensif persiapan metode hafalan 30 Juz sambil menanti prosesi wisuda resmi.",
    targetHafalan: "Kelulusan seluruh parameter fashahah, tuntas ujian tasmi' Juz 28-30, dan pembekalan metode ziyadah mandiri.",
    metode: "Sidang dewan asatidz penguji, karantina pra-tahfidz, pendalaman teknik muraja'ah dan manajemen waktu hafalan.",
    evaluasi: "Sidang Dewan Asatidz penguji fashahah dan kelayakan hafalan sebelum berhak diwisuda Binnadzor.",
    features: [
      "Tes Maqbul Triwulanan: Ujian komprehensif fashahah & hafalan target",
      "Lolos Tes Maqbul: Santri resmi masuk ke Kelas Akselerasi Program Maqbul",
      "Program Maqbul: Pembinaan intensif persiapan hafalan 30 juz",
      "Wisuda Binnadzor: Pengukuhan resmi kelulusan berhak naik ke jenjang Tahfidz"
    ]
  },
  {
    id: "PROG-03",
    title: "3. Program Tahfidz",
    badge: "Sistem Halaqah Ustadz",
    stage: "Tahap 3 - Target 30 Juz Bil-Ghaib",
    icon: "🕌",
    image: "https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=1200&q=80",
    snippet: "Dibina langsung per Halaqah Ustadz dengan 4 pilihan jalur: Target 10 Bulan, 15 Bulan, 20 Bulan Khatam, dan Reguler (tanpa target khusus).",
    fullDesc: "Jenjang inti tahfidzul Qur'an. Santri dibimbing dalam halaqah kecil oleh Ustadz spesialis tahfidz dengan pilihan 4 jalur pembinaan — Target 10 Bulan Khatam, Target 15 Bulan Khatam, Target 20 Bulan Khatam, serta Jalur Reguler (tanpa target waktu khusus, menyesuaikan ritme belajar & sekolah formal santri). Menerapkan disiplin setoran hafalan baru (Ziyadah) dan kewajiban mengulang hafalan lama (Muraja'ah) terpimpin setiap harinya.",
    targetHafalan: "4 Pilihan Jalur: Target Khatam 30 Juz dalam 10 Bulan, 15 Bulan, 20 Bulan, atau Jalur Reguler (tanpa target waktu khusus) secara Bil-Ghaib mutqin.",
    metode: "Sistem Ziyadah (Hafalan Baru) sesuai jalur target masing-masing santri, Sabqi (hafalan kemarin), Manzil (hafalan lama), dan Muraja'ah Kubro mingguan.",
    evaluasi: "Ujian kenaikan juz (Tasmi' 1 Juz sekali duduk), evaluasi bulanan, dan sidang kelayakan wisuda akbar 30 Juz.",
    features: [
      "Program Target 10 Bulan Khatam 30 Juz (Intensif akselerasi tinggi)",
      "Program Target 15 Bulan Khatam 30 Juz (Intensif menengah)",
      "Program Target 20 Bulan Khatam 30 Juz (Terukur & seimbang)",
      "Program Reguler (Tanpa target waktu khusus, fleksibel menyesuaikan kemampuan & sekolah santri)",
      "Pembagian per Halaqah Ustadz spesialis tahfidz + Ziyadah & Muraja'ah harian terpimpin"
    ]
  },
  {
    id: "PROG-04",
    title: "4. Kelas Pasca Tahfidz (Tasmi' & Sanad)",
    badge: "Khusus Wisuda 30 Juz",
    stage: "Tahap 4 - Puncak Sanad & Fashahah",
    icon: "👑",
    image: "https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=1200&q=80",
    snippet: "Dikhususkan bagi mahasantri yang khatam 30 Juz dan lulus wisuda. Dibina langsung per Ustadz Pengampu Pasca Tahfidz.",
    fullDesc: "Kelas tertinggi bagi para penjaga Al-Qur'an. Mahasantri yang telah khatam 30 Juz diuji ketahanan dan kekuatan hafalannya melalui tasmi' bil-ghaib 5 juz, 10 juz, 15 juz, hingga 30 juz sekali duduk di hadapan Masyaikh, serta pendalaman Matan Tajwid Al-Jazariyah untuk sertifikasi sanad muttashil.",
    targetHafalan: "Tasmi' Kubro 30 Juz Sekali Duduk + Sertifikasi Ijazah Sanad Al-Qur'an Muttashil hingga Rasulullah SAW.",
    metode: "Talaqqi Ardhul Qur'an dari Al-Fatihah sampai An-Nas kepada Syaikh pemegang sanad, penguasaan matan tajwid Jazariyah & Tuhfah.",
    evaluasi: "Sidang Terbuka Tasmi' Bil-Ghaib dihadapan Dewan Masyaikh dan Wali Santri.",
    features: [
      "Pembagian per Ustadz Pengampu: Bimbingan intensif per Ustadz spesialis pasca tahfidz",
      "Progres Tasmi' Bil-Ghaib Bertingkat: 5 Juz, 10 Juz, 20 Juz hingga 30 Juz Sekali Duduk",
      "Pendalaman Kaidah Tajwid: Penguasaan Matan Al-Jazariyah & Tuhfatul Athfal",
      "Sertifikasi Sanad Al-Qur'an: Ijazah sanad muttashil bagi santri mutqin"
    ]
  }
];

function getFacilityFallbackSvg(index) {
  const f = DEFAULT_FACILITIES[index] || DEFAULT_FACILITIES[0];
  const colors = [
    ['#064e3b', '#047857', '#f59e0b'],
    ['#0f172a', '#1e293b', '#38bdf8'],
    ['#312e81', '#4338ca', '#a5b4fc'],
    ['#78350f', '#92400e', '#fde047'],
    ['#14532d', '#15803d', '#f97316'],
    ['#0e7490', '#0369a1', '#34d399']
  ];
  const pair = colors[index % colors.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
    <defs>
      <linearGradient id="g_${index}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${pair[0]}"/>
        <stop offset="100%" stop-color="${pair[1]}"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#g_${index})"/>
    <circle cx="400" cy="180" r="100" fill="rgba(255,255,255,0.08)"/>
    <circle cx="400" cy="180" r="75" fill="none" stroke="${pair[2]}" stroke-width="2" opacity="0.4"/>
    <text x="400" y="195" font-size="64" text-anchor="middle">${f.icon}</text>
    <text x="400" y="260" font-family="system-ui, sans-serif" font-size="24" fill="#ffffff" font-weight="bold" text-anchor="middle">${escapeHtml(f.title.toUpperCase())}</text>
    <text x="400" y="295" font-family="system-ui, sans-serif" font-size="14" fill="${pair[2]}" font-weight="600" text-anchor="middle">Fasilitas Asrama Tahfidz Sunan Bonang Denanyar</text>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

function getProgramFallbackSvg(index) {
  const p = DEFAULT_PROGRAMS[index] || DEFAULT_PROGRAMS[0];
  const colors = [
    ['#0369a1', '#0284c7', '#38bdf8'],
    ['#c2410c', '#ea580c', '#fdba74'],
    ['#065f46', '#047857', '#6ee7b7'],
    ['#854d0e', '#a16207', '#fde047']
  ];
  const pair = colors[index % colors.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
    <defs>
      <linearGradient id="gp_${index}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${pair[0]}"/>
        <stop offset="100%" stop-color="${pair[1]}"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#gp_${index})"/>
    <circle cx="400" cy="180" r="100" fill="rgba(255,255,255,0.08)"/>
    <circle cx="400" cy="180" r="75" fill="none" stroke="${pair[2]}" stroke-width="2" opacity="0.4"/>
    <text x="400" y="195" font-size="64" text-anchor="middle">${p.icon}</text>
    <text x="400" y="260" font-family="system-ui, sans-serif" font-size="24" fill="#ffffff" font-weight="bold" text-anchor="middle">${escapeHtml(p.title.toUpperCase())}</text>
    <text x="400" y="295" font-family="system-ui, sans-serif" font-size="14" fill="${pair[2]}" font-weight="600" text-anchor="middle">${escapeHtml(p.stage)}</text>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}


// ================= DEFAULT ALUMNI DATA =================
const DEFAULT_ALUMNI_DATA = [];

// ================= APP STATE =================
let WebState = {
  settings: {},
  articles: [],
  gallery: [],
  psbPendaftar: [],
  alumni: [],
  alumniFilterCategory: 'all',
  alumniFilterYear: 'all',
  alumniSearchQuery: '',
  alumniViewMode: 'grid',
  articleFilter: 'Semua',
  galleryFilter: 'Semua'
};

// ================= INITIALIZATION =================
document.addEventListener('DOMContentLoaded', () => {
  initStorage();
  initPondokIdentity();
  renderDynamicWebContent();
  renderDynamicFacilities();
  renderFormalSchools();
  renderEkstrakurikuler();
  renderAlumni();
  checkAlumniAdminStatus();
  renderWebsitePembayaran();
  renderArticles();
  if (typeof updateWebsiteWriterControls === 'function') updateWebsiteWriterControls();
  renderWebsitePhotoSlider();
  renderGallery();
  initPortalViewRouting();
  initScrollReveal();
  initStatCounters();
  initInteractiveCardClicks();
  if (typeof initCard3DTilt === 'function') {
    initCard3DTilt('.facility-card, .program-card, .photo-card-tilt, .about-bento-card, .school-card, .ekskul-card');
  }
  initModalKeyboardNav();
  initDragToScroll('navbarScrollableTrack');
  initDragToScroll('portalCardsTrack');
  initDragToScroll('mobileNavChipsBar');
  initDragToScroll('quickLauncherGrid');
  initHeroFloatingPhoto();
  checkAdminQuickControls();

  // Mode Simulasi Sementara PSB (?demo=psb) — 100% di memori browser, tidak menulis ke database/Sheets asli
  try {
    if (new URLSearchParams(window.location.search).get('demo') === 'psb') {
      initPsbDemoSimulation();
    }
  } catch (e) {}
});

function initStorage() {
  // Settings (Utamakan dari LocalStorage atau DEFAULT_SETTINGS resmi Asrama Tahfidz Sunan Bonang)
  const s = localStorage.getItem(STORAGE_KEYS.SETTINGS);
  WebState.settings = (s && s !== '{}') ? JSON.parse(s) : {
    ...(typeof DEFAULT_SETTINGS !== 'undefined' ? DEFAULT_SETTINGS : {}),
    namaPondok: "Asrama Tahfidz Sunan Bonang",
    yayasanPondok: "Yayasan PP. Mamba'ul Ma'arif",
    lokasiPondok: "Denanyar Jombang",
    alamatPondok: "Jl. KH. Bisri Syansuri RT 007 RW 002, Denanyar, Jombang, Jawa Timur",
    noKontakPondok: "0856-6808-0888",
    noKontakPutri: "0812-3335-5441",
    pengasuhPondok: "H. M. Jauharul Afif, Lc., M.Ag., M.Pd.",
    pengasuhIstri: "Hj. Mazidatul Faizah, M.Si.",
    deskripsiPengasuh: "Ulama huffadz alumnus pesantren tahfidz salaf yang mengabdikan hidupnya dalam pembinaan qira'at Al-Qur'an dan kajian kitab kuning.",
    deskripsiPengasuhIstri: "Membimbing akhlaqul karimah santriwati, ketertiban asrama putri, dan keteladanan ibadah harian.",
    fotoPengasuh: "",
    fotoPengasuhIstri: "",
    heroFloatingPhoto: "foto-masyayikh.png",
    kepalaTahfidz: "Ust. Misbahul Mujtahidin"
  };

  // Auto-upgrade jika data lokal masih berisi nama contoh bawaan lama
  if (!WebState.settings.pengasuhPondok || WebState.settings.pengasuhPondok.includes('Ahmad Dahlan Masykur')) {
    WebState.settings.pengasuhPondok = "H. M. Jauharul Afif, Lc., M.Ag., M.Pd.";
  }
  if (!WebState.settings.pengasuhIstri || WebState.settings.pengasuhIstri.includes('Siti Fatimah')) {
    WebState.settings.pengasuhIstri = "Hj. Mazidatul Faizah, M.Si.";
  }
  if (!WebState.settings.kepalaTahfidz || WebState.settings.kepalaTahfidz.includes('Muhammad Ridwan') || WebState.settings.kepalaTahfidz.includes('Misbakhul')) {
    WebState.settings.kepalaTahfidz = "Ust. Misbahul Mujtahidin";
  }
  if (!WebState.settings.medsos) {
    WebState.settings.medsos = (typeof DEFAULT_SETTINGS !== 'undefined' && DEFAULT_SETTINGS.medsos) ? { ...DEFAULT_SETTINGS.medsos } : {
      igPutra: "@sunanbonang_putra",
      igPutri: "@sunanbonang_putri",
      tiktokPutra: "@tahfidz_sunanbonang",
      tiktokPutri: "@tahfidz_sunanbonang_pi",
      youtube: "Asrama Tahfidz Sunan Bonang TV",
      facebook: "Asrama Tahfidz Sunan Bonang Denanyar"
    };
  }

  // Pisahkan total foto banner hero depan dengan foto pengasuh di profil:
  // Jika fotoPengasuh sempat tertaut dengan lukisan masyayikh depan, lepaskan tautannya
  if (WebState.settings.fotoPengasuh === 'foto-masyayikh.png' || WebState.settings.fotoPengasuh === 'foto-masyayikh.jpg') {
    WebState.settings.fotoPengasuh = "";
  }
  if (!WebState.settings.heroFloatingPhoto || WebState.settings.heroFloatingPhoto === 'foto-masyayikh.jpg' || (WebState.settings.heroFloatingPhoto && WebState.settings.heroFloatingPhoto.startsWith('data:image/jpeg'))) {
    WebState.settings.heroFloatingPhoto = 'foto-masyayikh.png';
  }

  // Articles (filter yang dihapus + pastikan berita resmi PSB 2027/2028 tampil jika belum dihapus admin)
  const deletedArtIds = (typeof getDeletedArticleIds === 'function') ? getDeletedArticleIds() : [];
  const arts = localStorage.getItem(STORAGE_KEYS.ARTICLES);
  try {
    const parsed = arts !== null ? JSON.parse(arts) : null;
    const rawArts = Array.isArray(parsed) ? parsed : [];
    const filteredArts = rawArts.filter(a => a && (!a.id || !deletedArtIds.includes(a.id)));
    WebState.articles = (typeof window.mergeOfficialPsbArticle === 'function')
      ? window.mergeOfficialPsbArticle(filteredArts, deletedArtIds)
      : filteredArts;
  } catch (e) {
    WebState.articles = (typeof window.mergeOfficialPsbArticle === 'function')
      ? window.mergeOfficialPsbArticle([], deletedArtIds)
      : [];
  }

  // Gallery (kosong secara default & bersihkan 6 foto contoh bawaan lama + foto terhapus)
  const deletedGalIds = (typeof getDeletedGalleryIds === 'function') ? getDeletedGalleryIds() : [];
  const legacyDummyGalIds = (typeof LEGACY_DUMMY_GALLERY_IDS !== 'undefined') ? LEGACY_DUMMY_GALLERY_IDS : ['GAL-001', 'GAL-002', 'GAL-003', 'GAL-004', 'GAL-005', 'GAL-006', 'GAL-201', 'GAL-202', 'GAL-203', 'GAL-204', 'GAL-205', 'GAL-206'];
  const gal = localStorage.getItem(STORAGE_KEYS.GALLERY);
  try {
    const parsed = gal !== null ? JSON.parse(gal) : null;
    const rawGal = Array.isArray(parsed) ? parsed : [];
    WebState.gallery = rawGal.filter(g => g && (!g.id || (!deletedGalIds.includes(g.id) && !legacyDummyGalIds.includes(g.id))));
  } catch (e) {
    WebState.gallery = [];
  }

  // PSB - Inisialisasi daftar calon santri pendaftar
  let loadedPsb = [];
  try {
    const psb = localStorage.getItem(STORAGE_KEYS.PSB);
    loadedPsb = psb ? JSON.parse(psb) : [];
  } catch (e) {
    loadedPsb = [];
  }
  // Bersihkan data contoh bawaan jika masih ada
  WebState.psbPendaftar = Array.isArray(loadedPsb)
    ? loadedPsb.filter(p => p.noRegistrasi !== 'PSB-2025-1024' && p.noRegistrasi !== 'PSB-2025-1025' && p.nama !== 'Muhammad Ilham Pratama' && p.nama !== 'Aisyah Zahira Khairunnisa')
    : [];


  // Alumni Data (Kosongkan data contoh/dummy bawaan)
  try {
    const alm = localStorage.getItem(STORAGE_KEYS.ALUMNI);
    let loadedAlumni = alm ? JSON.parse(alm) : [];
    if (!Array.isArray(loadedAlumni)) loadedAlumni = [];

    // Filter keluar data dummy (alm-001 s.d. alm-008) jika masih tersimpan di cache browser
    loadedAlumni = loadedAlumni.filter(a => {
      if (!a || !a.id) return false;
      const strId = String(a.id);
      return !strId.startsWith('alm-00');
    });

    WebState.alumni = loadedAlumni;
    localStorage.setItem(STORAGE_KEYS.ALUMNI, JSON.stringify(WebState.alumni));
  } catch (e) {
    WebState.alumni = [];
  }

  saveWebStorage();
  updatePendaftarCount();

  // Auto-heal logo pondok jika tersimpan dengan latar hitam akibat ekspor JPEG lama
  if (WebState.settings.logoPondok && typeof cleanBlackBackgroundFromLogo === 'function') {
    cleanBlackBackgroundFromLogo(WebState.settings.logoPondok, function(cleaned) {
      if (cleaned && cleaned !== WebState.settings.logoPondok) {
        WebState.settings.logoPondok = cleaned;
        try {
          localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(WebState.settings));
        } catch (e) {}
        const logoWraps = document.querySelectorAll('.brand-logo');
        logoWraps.forEach(wrap => {
          wrap.style.background = 'transparent';
          wrap.style.border = 'none';
          wrap.style.boxShadow = 'none';
          wrap.innerHTML = `<img src="${cleaned}" alt="Logo" style="width:100%; height:100%; object-fit:contain; background:transparent;">`;
        });
      }
    });
  }
}

function cleanBlackBackgroundFromLogo(imageSrc, callback) {
  if (!imageSrc || typeof imageSrc !== 'string' || !imageSrc.startsWith('data:image/')) {
    if (callback) callback(imageSrc);
    return;
  }

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = function () {
    try {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      if (!w || !h) {
        if (callback) callback(imageSrc);
        return;
      }

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);

      const imgData = ctx.getImageData(0, 0, w, h);
      const data = imgData.data;

      // Cek 4 sudut gambar
      const cornerIndices = [
        0,
        (w - 1) * 4,
        ((h - 1) * w) * 4,
        ((h - 1) * w + (w - 1)) * 4
      ];

      // Jika sudut-sudut sudah transparan murni, tidak ada background hitam
      const allCornersTransparent = cornerIndices.every(idx => data[idx + 3] === 0);
      if (allCornersTransparent) {
        if (callback) callback(imageSrc);
        return;
      }

      // Deteksi apakah sudut-sudut berwarna hitam pekat
      const isCornerBlack = (idx) => {
        if (data[idx + 3] < 80) return false;
        return (data[idx] <= 36 && data[idx + 1] <= 36 && data[idx + 2] <= 36);
      };

      const blackCornersCount = cornerIndices.filter(isCornerBlack).length;
      if (blackCornersCount < 2) {
        if (callback) callback(imageSrc);
        return;
      }

      // BFS flood-fill dari 4 tepi gambar untuk menghapus latar belakang hitam
      const visited = new Uint8Array(w * h);
      const queue = [];

      const isBgBlack = (idx) => {
        if (data[idx + 3] === 0) return false;
        return (data[idx] <= 36 && data[idx + 1] <= 36 && data[idx + 2] <= 36);
      };

      for (let x = 0; x < w; x++) {
        const topIdx = x * 4;
        if (isBgBlack(topIdx)) {
          visited[x] = 1;
          queue.push(x, 0);
        }
        const botY = h - 1;
        const botFlat = botY * w + x;
        const botIdx = botFlat * 4;
        if (isBgBlack(botIdx)) {
          visited[botFlat] = 1;
          queue.push(x, botY);
        }
      }

      for (let y = 1; y < h - 1; y++) {
        const leftFlat = y * w;
        const leftIdx = leftFlat * 4;
        if (!visited[leftFlat] && isBgBlack(leftIdx)) {
          visited[leftFlat] = 1;
          queue.push(0, y);
        }
        const rightFlat = y * w + (w - 1);
        const rightIdx = rightFlat * 4;
        if (!visited[rightFlat] && isBgBlack(rightIdx)) {
          visited[rightFlat] = 1;
          queue.push(w - 1, y);
        }
      }

      let head = 0;
      while (head < queue.length) {
        const qx = queue[head++];
        const qy = queue[head++];
        const pIndex = (qy * w + qx) * 4;
        data[pIndex + 3] = 0;

        const neighbors = [
          [qx + 1, qy],
          [qx - 1, qy],
          [qx, qy + 1],
          [qx, qy - 1]
        ];

        for (let i = 0; i < 4; i++) {
          const nx = neighbors[i][0];
          const ny = neighbors[i][1];
          if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
            const nFlat = ny * w + nx;
            if (!visited[nFlat]) {
              visited[nFlat] = 1;
              const nIdx = nFlat * 4;
              if (isBgBlack(nIdx)) {
                queue.push(nx, ny);
              } else {
                const maxVal = Math.max(data[nIdx], data[nIdx + 1], data[nIdx + 2]);
                if (maxVal < 65) {
                  const alpha = Math.round(((maxVal - 30) / 35) * 255);
                  data[nIdx + 3] = Math.max(0, Math.min(255, alpha));
                }
              }
            }
          }
        }
      }

      ctx.putImageData(imgData, 0, 0);
      const cleanDataUrl = canvas.toDataURL('image/png');
      if (callback) callback(cleanDataUrl);
    } catch (err) {
      console.warn("cleanBlackBackgroundFromLogo error:", err);
      if (callback) callback(imageSrc);
    }
  };

  img.onerror = function () {
    if (callback) callback(imageSrc);
  };

  img.src = imageSrc;
}

function saveWebStorage() {
  if (window.isPsbDemoMode) return;
  localStorage.setItem(STORAGE_KEYS.ARTICLES, JSON.stringify(WebState.articles));
  localStorage.setItem(STORAGE_KEYS.GALLERY, JSON.stringify(WebState.gallery));
  localStorage.setItem(STORAGE_KEYS.PSB, JSON.stringify(WebState.psbPendaftar));
  // Catatan: saveWebStorage() hanya menyimpan cache tampilan website publik lokal.
  // Tidak memicu pushLocalToCloud(true) agar halaman pengunjung umum tidak menimpa data pengurus di Cloud.
}

function initPondokIdentity() {
  const defaultNama = "Asrama Tahfidz Sunan Bonang";
  const defaultYayasan = "Yayasan PP. Mamba'ul Ma'arif";
  const defaultLokasi = "Denanyar Jombang";
  const defaultAlamat = "Jl. KH. Bisri Syansuri RT 007 RW 002, Denanyar, Jombang, Jawa Timur";

  const nameElements = document.querySelectorAll('.bind-nama-pondok');
  nameElements.forEach(el => el.textContent = WebState.settings.namaPondok || defaultNama);

  const yayasanElements = document.querySelectorAll('.bind-yayasan-pondok');
  yayasanElements.forEach(el => el.textContent = WebState.settings.yayasanPondok || defaultYayasan);

  const lokasiElements = document.querySelectorAll('.bind-lokasi-pondok');
  lokasiElements.forEach(el => el.textContent = WebState.settings.lokasiPondok || defaultLokasi);

  let resolvedAlamat = (WebState.settings.alamatPondok || defaultAlamat).trim();
  if (/^Jl\.?\s*KH\.?\s*Bisri\s+Syansuri,\s*Denanyar/i.test(resolvedAlamat) && !/RT\s*0*7/i.test(resolvedAlamat)) {
    resolvedAlamat = resolvedAlamat.replace(/^(Jl\.?\s*KH\.?\s*Bisri\s+Syansuri)/i, '$1 RT 007 RW 002');
  }
  const alamatElements = document.querySelectorAll('.bind-alamat-pondok');
  alamatElements.forEach(el => el.textContent = resolvedAlamat);

  const telpElements = document.querySelectorAll('.bind-kontak-pondok');
  telpElements.forEach(el => el.textContent = WebState.settings.noKontakPondok || "0812-3456-7890");

  const rawPhone = (WebState.settings.noKontakPondok || "0812-3456-7890").replace(/\D/g, '');
  const cleanPhone = rawPhone.startsWith('0') ? '62' + rawPhone.slice(1) : (rawPhone.startsWith('62') ? rawPhone : '6285668080888');
  const namaPondok = WebState.settings.namaPondok || defaultNama;

  const floatingWaBtn = document.getElementById('floatingWaBtn');
  if (floatingWaBtn) {
    floatingWaBtn.href = `https://wa.me/${cleanPhone}?text=Assalamu%27alaikum%20Admin%20Pondok,%20saya%20ingin%20bertanya%20informasi%20${encodeURIComponent(namaPondok)}`;
  }

  // Bind WhatsApp PSB Admin & CP Links
  const waPsbPutra = document.querySelectorAll('.bind-wa-psb-putra');
  waPsbPutra.forEach(btn => {
    btn.href = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Assalamu'alaikum Admin Panitia PSB Putra ${namaPondok}, saya ingin bertanya dan konsultasi mengenai pendaftaran santri baru...`)}`;
  });

  // Bind WhatsApp PSB Putri (Ustadzah / Konsultasi Wali)
  const putriPhone = WebState.settings.noKontakPutri || "0812-3335-5441";
  const rawPutri = putriPhone.replace(/\D/g, '');
  const cleanPutriPhone = rawPutri.startsWith('0') ? '62' + rawPutri.slice(1) : (rawPutri.startsWith('62') ? rawPutri : cleanPhone);

  const kontakPutriElements = document.querySelectorAll('.bind-kontak-putri');
  kontakPutriElements.forEach(el => el.textContent = putriPhone);

  const waPsbPutri = document.querySelectorAll('.bind-wa-psb-putri');
  waPsbPutri.forEach(btn => {
    btn.href = `https://wa.me/${cleanPutriPhone}?text=${encodeURIComponent(`Assalamu'alaikum Ustadzah Panitia PSB Putri ${namaPondok}, saya ingin bertanya dan konsultasi mengenai pendaftaran santriwati baru...`)}`;
  });

  const waPsbHelp = document.querySelectorAll('.bind-wa-psb-help');
  waPsbHelp.forEach(btn => {
    btn.href = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Assalamu'alaikum Admin PSB ${namaPondok}, saya butuh panduan / bantuan pengisian formulir pendaftaran santri baru...`)}`;
  });

  const pengasuhSuami = WebState.settings.pengasuhPondok || "H. M. Jauharul Afif, Lc., M.Ag., M.Pd.";
  const pengasuhIstri = WebState.settings.pengasuhIstri || "Hj. Mazidatul Faizah, M.Si.";
  const namaLengkapPengasuh = pengasuhIstri ? `${pengasuhSuami} & ${pengasuhIstri}` : pengasuhSuami;

  const pengasuhElements = document.querySelectorAll('.bind-pengasuh-pondok');
  pengasuhElements.forEach(el => el.textContent = namaLengkapPengasuh);

  renderWebPengasuhSection();

  const kepalaTahfidzElements = document.querySelectorAll('.bind-kepala-tahfidz');
  kepalaTahfidzElements.forEach(el => el.textContent = WebState.settings.kepalaTahfidz || "Ust. Misbahul Mujtahidin");

  const aboutModalTitle = document.getElementById('aboutModalMainTitle');
  if (aboutModalTitle) {
    aboutModalTitle.textContent = namaPondok;
  }

  // Logo pondok (transparan murni tanpa background kotak hitam)
  if (WebState.settings.logoPondok) {
    const logoWraps = document.querySelectorAll('.brand-logo');
    logoWraps.forEach(wrap => {
      wrap.style.background = 'transparent';
      wrap.style.border = 'none';
      wrap.style.boxShadow = 'none';
      wrap.innerHTML = `<img src="${WebState.settings.logoPondok}" alt="Logo" style="width:100%; height:100%; object-fit:contain; background:transparent;">`;
    });
  }

  // 1. Hero Banner Photo Background (Full Photo Pesantren / Masjid + Posisi & Zoom dari Pengaturan Admin)
  const heroPhotoEl = document.getElementById('webHeroBgPhoto');
  if (heroPhotoEl) {
    const heroPhoto = WebState.settings.heroBannerPhoto || 'https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&w=1920&q=80';
    heroPhotoEl.style.backgroundImage = `url("${heroPhoto}")`;
    const posX = (WebState.settings.heroBannerPosX !== undefined && WebState.settings.heroBannerPosX !== null) ? Number(WebState.settings.heroBannerPosX) : 50;
    const posY = (WebState.settings.heroBannerPosY !== undefined && WebState.settings.heroBannerPosY !== null) ? Number(WebState.settings.heroBannerPosY) : 50;
    const zoom = (WebState.settings.heroBannerZoom !== undefined && WebState.settings.heroBannerZoom !== null) ? Number(WebState.settings.heroBannerZoom) : 102;
    heroPhotoEl.style.backgroundPosition = `${Math.max(0, Math.min(100, posX))}% ${Math.max(0, Math.min(100, posY))}%`;
    heroPhotoEl.style.transform = `scale(${Math.max(100, Math.min(160, zoom)) / 100})`;
    heroPhotoEl.style.transformOrigin = `${Math.max(0, Math.min(100, posX))}% ${Math.max(0, Math.min(100, posY))}%`;
  }

  // 2. Foto Mbah Yai / Foto Pendukung (Pure Foto, Posisi Bebas Digeser)
  const floatingImg = document.getElementById('webHeroFloatingImg');
  if (floatingImg) {
    const fotoYai = WebState.settings.heroFloatingPhoto || 'foto-masyayikh.png';
    floatingImg.onload = () => {
      if (typeof syncDesktopHeroRightColumnClearance === 'function') syncDesktopHeroRightColumnClearance();
    };
    floatingImg.src = fotoYai;
  }
  applyHeroPhotoPosition();
  updateHeroPhotoLockUI();

  // Social media links & handles
  const medsos = WebState.settings.medsos || {
    igPutra: "@asrama.sunan.bonang",
    igPutri: "@sunan.bonang.putri",
    tiktokPutra: "@asrama.sunan.bonang",
    tiktokPutri: "@asrama.sunan.bonang",
    youtube: "Sunan Bonang Channel",
    facebook: "Asrama Tahfidz Sunan Bonang"
  };

  const formatSocialUrl = (type, val) => {
    if (!val) return '#';
    val = val.trim();
    if (val.startsWith('http://') || val.startsWith('https://')) return val;
    const clean = val.replace(/^@/, '');
    if (type === 'ig') return `https://instagram.com/${clean}`;
    if (type === 'tiktok') return `https://www.tiktok.com/@${clean}`;
    if (type === 'youtube') return `https://youtube.com/results?search_query=${encodeURIComponent(val)}`;
    if (type === 'facebook') return `https://facebook.com/${clean}`;
    return `https://${val}`;
  };

  const formatSocialHandleDisplay = (type, val) => {
    if (!val) return '';
    let s = String(val).trim();
    if (/^https?:\/\//i.test(s)) {
      try {
        const u = new URL(s);
        const segs = u.pathname.split('/').filter(Boolean);
        let tail = segs.length > 0 ? decodeURIComponent(segs[segs.length - 1]) : u.hostname.replace(/^www\./, '');
        if ((type === 'ig' || type === 'tiktok') && tail && !tail.startsWith('@')) tail = '@' + tail;
        return tail;
      } catch (e) {
        return s.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, '');
      }
    }
    return s;
  };

  const bindSocial = (idText, idLink, idFooterLink, idFooterHandle, val, type) => {
    const textEl = document.getElementById(idText);
    if (textEl) textEl.textContent = val || '-';
    const linkEl = document.getElementById(idLink);
    if (linkEl) linkEl.href = formatSocialUrl(type, val);
    const footEl = document.getElementById(idFooterLink);
    if (footEl) footEl.href = formatSocialUrl(type, val);
    const handleEl = document.getElementById(idFooterHandle);
    if (handleEl) {
      const disp = formatSocialHandleDisplay(type, val);
      handleEl.textContent = disp;
      handleEl.style.display = disp ? '' : 'none';
    }
  };

  bindSocial('textIgPutra', 'linkIgPutra', 'footerLinkIgPutra', 'footerHandleIgPutra', medsos.igPutra, 'ig');
  bindSocial('textIgPutri', 'linkIgPutri', 'footerLinkIgPutri', 'footerHandleIgPutri', medsos.igPutri, 'ig');
  bindSocial('textTiktokPutra', 'linkTiktokPutra', 'footerLinkTiktokPutra', 'footerHandleTiktokPutra', medsos.tiktokPutra, 'tiktok');
  bindSocial('textTiktokPutri', 'linkTiktokPutri', 'footerLinkTiktokPutri', 'footerHandleTiktokPutri', medsos.tiktokPutri, 'tiktok');
  bindSocial('textYoutube', 'linkYoutube', 'footerLinkYoutube', 'footerHandleYoutube', medsos.youtube, 'youtube');
  bindSocial('textFacebook', 'linkFacebook', 'footerLinkFacebook', 'footerHandleFacebook', medsos.facebook, 'facebook');

  // WhatsApp Link Brosur PSB
  const waBrosur = document.getElementById('linkWaBrosur');
  if (waBrosur) {
    const rawTelp = WebState.settings.noKontakPondok || "0812-3456-7890";
    const cleanTelp = rawTelp.replace(/[^0-9]/g, '');
    const waNum = cleanTelp.startsWith('0') ? '62' + cleanTelp.slice(1) : cleanTelp;
    waBrosur.href = `https://wa.me/${waNum}?text=${encodeURIComponent("Assalamu'alaikum Warahmatullahi Wabarakatuh, Panitia PSB. Saya ingin menanyakan informasi pendaftaran santri baru dan rincian biaya pondok.")}`;
  }
}

function renderHeroPengasuhCrest() {
  const floatingImg = document.getElementById('webHeroFloatingImg');
  if (floatingImg) {
    const foto = WebState.settings.heroFloatingPhoto || 'foto-masyayikh.png';
    if (foto) floatingImg.src = foto;
  }
  if (typeof applyHeroPhotoPosition === 'function') {
    applyHeroPhotoPosition();
    updateHeroPhotoLockUI();
  }
}

function renderWebPengasuhSection() {
  const pengasuhSuami = WebState.settings.pengasuhPondok || "H. M. Jauharul Afif, Lc., M.Ag., M.Pd.";
  const pengasuhIstri = WebState.settings.pengasuhIstri || "Hj. Mazidatul Faizah, M.Si.";
  let fotoPengasuh = WebState.settings.fotoPengasuh || "";
  if (fotoPengasuh === 'foto-masyayikh.png' || fotoPengasuh === 'foto-masyayikh.jpg') {
    fotoPengasuh = "";
  }

  // 1. Bento Card Big Photo Banner (1 Foto Bersama / Berdua)
  const photoWrap = document.getElementById('webPengasuhBentoPhotoWrap');
  if (photoWrap) {
    if (fotoPengasuh) {
      photoWrap.innerHTML = `
        <img src="${fotoPengasuh}" alt="Pengasuh Pondok" style="width:100%; height:100%; object-fit:cover; display:block;">
        <span style="position:absolute; top:12px; left:12px; background:rgba(6,78,59,0.92); color:#fef08a; font-weight:800; font-size:11px; padding:4px 12px; border-radius:999px; border:1px solid rgba(254,240,138,0.4); backdrop-filter:blur(4px); z-index:3;">
          PENGASUH PESANTREN
        </span>
      `;
    } else {
      photoWrap.innerHTML = `
        <div style="width:100%; height:100%; display:flex; align-items:center; justify-content:center; background:linear-gradient(135deg, #064e3b 0%, #022c22 100%);">
          <span style="font-size:64px;">👳‍♂️ 🧕</span>
        </div>
        <span style="position:absolute; top:12px; left:12px; background:rgba(6,78,59,0.92); color:#fef08a; font-weight:800; font-size:11px; padding:4px 12px; border-radius:999px; border:1px solid rgba(254,240,138,0.4); backdrop-filter:blur(4px); z-index:3;">
          PENGASUH PESANTREN
        </span>
      `;
    }
  }

  // 2. Bento Card Names (Nama Sendiri-Sendiri)
  const namesWrap = document.getElementById('webPengasuhBentoNames');
  if (namesWrap) {
    if (pengasuhIstri) {
      namesWrap.innerHTML = `
        <h3 style="font-size:18px; font-weight:800; color:#ffffff; margin:0; line-height:1.3;">
          ${escapeHtml(pengasuhSuami)}
        </h3>
        <div style="font-size:14.5px; font-weight:700; color:#fde047; margin-top:4px; line-height:1.3;">
          &amp; ${escapeHtml(pengasuhIstri)}
        </div>
      `;
    } else {
      namesWrap.innerHTML = `
        <h3 style="font-size:18px; font-weight:800; color:#ffffff; margin:0; line-height:1.3;">
          ${escapeHtml(pengasuhSuami)}
        </h3>
      `;
    }
  }

  // 3. Detail Modal Pengasuh (1 Foto Besar di Atas, Profil Kyai & Nyai di Bawah)
  const modalWrap = document.getElementById('tabContentPengasuhProfiles');
  if (modalWrap) {
    modalWrap.innerHTML = `
      <div style="background:#fff; border-radius:14px; border:1px solid #e2e8f0; overflow:hidden; box-shadow:0 4px 14px rgba(0,0,0,0.06); margin-bottom:24px;">
        <div style="height:240px; width:100%; background:#ecfdf5; position:relative; overflow:hidden;">
          ${fotoPengasuh ? `<img src="${fotoPengasuh}" alt="Foto Pengasuh" style="width:100%; height:100%; object-fit:cover; display:block;">` : `<div style="width:100%; height:100%; display:flex; align-items:center; justify-content:center; font-size:64px; background:linear-gradient(135deg, #ecfdf5, #a7f3d0);">👳‍♂️ 🧕</div>`}
          <span style="position:absolute; top:12px; left:12px; background:#065f46; color:#fef08a; font-size:11px; font-weight:800; padding:4px 12px; border-radius:999px; box-shadow:0 2px 6px rgba(0,0,0,0.15);">
            PENGASUH PONDOK PESANTREN
          </span>
        </div>
        <div style="padding:22px;">
          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap:16px;">
            <!-- Profil Kyai -->
            <div style="background:#f8fafc; padding:14px 16px; border-radius:10px; border-left:4px solid #059669;">
              <div style="font-size:11px; font-weight:800; color:#059669; text-transform:uppercase; margin-bottom:2px;">PENGASUH UTAMA (KYAI)</div>
              <h4 style="font-size:16px; font-weight:800; color:#0f172a; margin:0 0 4px 0; line-height:1.35;">${escapeHtml(pengasuhSuami)}</h4>
              <p style="font-size:12px; color:#64748b; margin:0; line-height:1.5;">${escapeHtml(WebState.settings.deskripsiPengasuh || "Ulama huffadz alumnus pesantren tahfidz salaf yang mengabdikan hidupnya dalam pembinaan qira'at Al-Qur'an dan kajian kitab kuning.")}</p>
            </div>

            <!-- Profil Nyai -->
            ${pengasuhIstri ? `
            <div style="background:#fffbeb; padding:14px 16px; border-radius:10px; border-left:4px solid #d97706;">
              <div style="font-size:11px; font-weight:800; color:#b45309; text-transform:uppercase; margin-bottom:2px;">PENGASUH PUTRI (NYAI / UMI)</div>
              <h4 style="font-size:16px; font-weight:800; color:#0f172a; margin:0 0 4px 0; line-height:1.35;">${escapeHtml(pengasuhIstri)}</h4>
              <p style="font-size:12px; color:#78350f; margin:0; line-height:1.5;">${escapeHtml(WebState.settings.deskripsiPengasuhIstri || "Membimbing akhlaqul karimah santriwati, ketertiban asrama putri, dan keteladanan ibadah harian.")}</p>
            </div>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }

  // 4. Modal Sanad Kyai Name
  const modalSanadName = document.getElementById('modalSanadKyaiName');
  if (modalSanadName) {
    modalSanadName.textContent = pengasuhSuami;
  }
}

function getActiveFacilities() {
  try {
    const key = STORAGE_KEYS.FACILITIES || 'sitahfidz_web_facilities';
    const parsed = (typeof window.safeLocalParse === 'function')
      ? window.safeLocalParse(key, null)
      : JSON.parse(localStorage.getItem(key) || 'null');
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch (e) {}
  return DEFAULT_FACILITIES;
}

function renderDynamicFacilities() {
  const grid = document.querySelector('.facility-grid');
  if (!grid) return;
  const facilities = getActiveFacilities();
  grid.innerHTML = facilities.map((fac, idx) => {
    const delayClass = `reveal-delay-${(idx % 6) + 1}`;
    const badgeText = fac.badge ? (fac.badge.includes(fac.icon) ? fac.badge : `${fac.icon} ${fac.badge}`) : `${fac.icon || '🏢'} Fasilitas`;
    return `
      <div class="facility-card reveal-on-scroll reveal-up ${delayClass}" onclick="openFacilityModal(${idx})" title="Klik untuk lihat foto & detail fasilitas">
        <div class="facility-img-wrap">
          <img src="${escapeHtml(fac.image || '')}" alt="${escapeHtml(fac.title || 'Fasilitas')}" class="facility-img" onerror="this.onerror=null; if(typeof getFacilityFallbackSvg==='function') this.src=getFacilityFallbackSvg(${idx});" loading="lazy">
          <div class="facility-img-gradient"></div>
          <span class="facility-badge">${escapeHtml(badgeText)}</span>
          <div class="facility-card-icon-floating">${escapeHtml(fac.icon || '🏢')}</div>
        </div>
        <div class="facility-body">
          <h4 class="facility-title">${escapeHtml(fac.title || '')}</h4>
          <p class="facility-desc">${escapeHtml(fac.snippet || '')}</p>
          <div class="facility-action-hint">
            <span>🔍 Klik Lihat Foto & Detail</span>
            <span class="arrow-hint">→</span>
          </div>
        </div>
      </div>
    `;
  }).join('');

  if (typeof syncBrosurDigitalFacilitiesAndSyarat === 'function') {
    syncBrosurDigitalFacilitiesAndSyarat();
  }
}

function syncBrosurDigitalFacilitiesAndSyarat() {
  // 1. Sinkronkan daftar fasilitas di Brosur Digital dengan fasilitas resmi yang dikelola di Admin
  const fasEl = document.getElementById('brosurFasilitasList');
  if (fasEl) {
    const facilities = getActiveFacilities();
    if (Array.isArray(facilities) && facilities.length > 0) {
      fasEl.innerHTML = facilities.map(fac => `
        <div style="background:#f8fafc; padding:6px 10px; border-radius:6px; border:1px solid #e2e8f0; font-weight:600; color:#1e293b;">
          ${escapeHtml(fac.title || 'Fasilitas')}
        </div>
      `).join('');
    } else {
      fasEl.innerHTML = '<div style="grid-column:1/-1; color:#64748b; font-style:italic;">Belum ada data fasilitas.</div>';
    }
  }

  // 2. Sinkronkan Syarat Pendaftaran di Brosur Digital dengan pengaturan Formulir PSB Admin
  const syaratEl = document.getElementById('brosurSyaratList');
  if (syaratEl && typeof getWebsitePsbFormConfig === 'function') {
    const cfg = getWebsitePsbFormConfig();
    if (cfg && Array.isArray(cfg.syaratList) && cfg.syaratList.length > 0) {
      syaratEl.innerHTML = cfg.syaratList.map(item => `<li>${escapeHtml(item)}</li>`).join('');
    }
  }
}

// ================= SEKOLAH FORMAL TERPADU CONTROLLER =================
let currentSchoolFilter = 'semua';

function stripAkreditasi(str) {
  if (!str || typeof str !== 'string') return '';
  return str
    .replace(/\s*[•\-–|]\s*Akreditasi\s*[A-C]?/gi, '')
    .replace(/terakreditasi\s*[A-C]?\s*unggul/gi, 'Unggulan')
    .replace(/terakreditasi\s*[A-C]?/gi, '')
    .replace(/Akreditasi\s*[A-C]?/gi, '')
    .trim();
}

function getActiveFormalSchools() {
  try {
    const key = STORAGE_KEYS.SEKOLAH_FORMAL || 'sitahfidz_sekolah_formal';
    const parsed = (typeof window.safeLocalParse === 'function')
      ? window.safeLocalParse(key, null)
      : JSON.parse(localStorage.getItem(key) || 'null');
    if (Array.isArray(parsed) && parsed.length > 0) {
      parsed.forEach(s => {
        s.image = '';
        s.brosurImage = s.brosurImage || '';
        s.brosurImage2 = s.brosurImage2 || '';
      });
      return parsed;
    }
  } catch (e) {}
  const list = (typeof DEFAULT_FORMAL_SCHOOLS !== 'undefined') ? JSON.parse(JSON.stringify(DEFAULT_FORMAL_SCHOOLS)) : [];
  list.forEach(s => {
    s.image = '';
    s.brosurImage = s.brosurImage || '';
    s.brosurImage2 = s.brosurImage2 || '';
  });
  return list;
}

function resolveFormalSchoolCategory(item) {
  if (!item) return 'mts_smp';
  if (item.category === 'kampus_mahad') return 'kampus_mahad';
  const text = `${item.name || ''} ${item.fullName || ''} ${item.level || ''}`.toLowerCase();
  if (/ma'?had\s*aly|kampus|universitas|institut|stai|perguruan tinggi|sarjana|\bs1\b|\bptk/.test(text)) {
    return 'kampus_mahad';
  }
  if (item.category === 'ma_smk') return 'ma_smk';
  if (item.category === 'mts_smp') return 'mts_smp';
  if (/\b(man|ma|sma|smk|aliyah)\b/.test(text)) return 'ma_smk';
  return 'mts_smp';
}

function updateFormalSchoolsCountUI(allSchools) {
  const list = Array.isArray(allSchools) ? allSchools : getActiveFormalSchools();
  const total = list.length;
  const countMtsSmp = list.filter(s => resolveFormalSchoolCategory(s) === 'mts_smp').length;
  const countMaSmk = list.filter(s => resolveFormalSchoolCategory(s) === 'ma_smk').length;
  const countKampus = list.filter(s => resolveFormalSchoolCategory(s) === 'kampus_mahad').length;

  document.querySelectorAll('.bind-school-count').forEach(el => {
    el.textContent = String(total);
  });

  const elAll = document.getElementById('schoolCountAll');
  const elMts = document.getElementById('schoolCountMtsSmp');
  const elMa = document.getElementById('schoolCountMaSmk');
  const elKampus = document.getElementById('schoolCountKampus');
  if (elAll) elAll.textContent = String(total);
  if (elMts) elMts.textContent = String(countMtsSmp);
  if (elMa) elMa.textContent = String(countMaSmk);
  if (elKampus) elKampus.textContent = String(countKampus);

  const summaryEl = document.getElementById('heroSchoolsSummaryList');
  if (summaryEl && list.length > 0) {
    summaryEl.textContent = list.map(s => s.name).filter(Boolean).join(', ');
  }

  // Sinkronkan juga dropdown Pilihan Sekolah di Formulir Pendaftaran Online (#psbSekolahTujuan)
  const psbSel = document.getElementById('psbSekolahTujuan');
  if (psbSel && list.length > 0) {
    const prevVal = psbSel.value;
    const grpMts = list.filter(s => resolveFormalSchoolCategory(s) === 'mts_smp');
    const grpMa = list.filter(s => resolveFormalSchoolCategory(s) === 'ma_smk');
    const grpKampus = list.filter(s => resolveFormalSchoolCategory(s) === 'kampus_mahad');

    let optHtml = `<option value="" disabled ${!prevVal ? 'selected' : ''}>-- Pilih Sekolah Formal / Kampus yang Dituju --</option>`;
    if (grpMts.length > 0) {
      optHtml += `<optgroup label="Tingkat Menengah Pertama (MTs / SMP)">` +
        grpMts.map(s => `<option value="${escapeHtml(s.name)}">${escapeHtml(s.name)}${s.fullName && s.fullName !== s.name ? ' (' + escapeHtml(s.fullName) + ')' : ''}</option>`).join('') +
        `</optgroup>`;
    }
    if (grpMa.length > 0) {
      optHtml += `<optgroup label="Tingkat Menengah Atas (MAN / MA / SMK)">` +
        grpMa.map(s => `<option value="${escapeHtml(s.name)}">${escapeHtml(s.name)}${s.fullName && s.fullName !== s.name ? ' (' + escapeHtml(s.fullName) + ')' : ''}</option>`).join('') +
        `</optgroup>`;
    }
    if (grpKampus.length > 0) {
      optHtml += `<optgroup label="Perguruan Tinggi / Kampus & Ma'had Aly">` +
        grpKampus.map(s => `<option value="${escapeHtml(s.name)}">${escapeHtml(s.name)}${s.fullName && s.fullName !== s.name ? ' (' + escapeHtml(s.fullName) + ')' : ''}</option>`).join('') +
        `</optgroup>`;
    }
    const hasMahadInList = grpKampus.some(s => /ma'?had\s*aly/i.test(`${s.name} ${s.fullName || ''}`));
    optHtml += `<optgroup label="Pilihan Khusus">
      <option value="Pondok Murni (Fokus Tahfidz Tanpa Formal)">Khusus Pondok Saja (Fokus Tahfidz Murni)</option>
      ${hasMahadInList ? '' : `<option value="Ma'had Aly">Ma'had Aly (Pendidikan Tinggi Pesantren)</option>`}
    </optgroup>`;

    psbSel.innerHTML = optHtml;
    if (prevVal) psbSel.value = prevVal;
  }
}

function renderFormalSchools(filterCategory = currentSchoolFilter) {
  currentSchoolFilter = filterCategory;
  const allSchools = getActiveFormalSchools();
  updateFormalSchoolsCountUI(allSchools);

  const grid = document.getElementById('formalSchoolsGrid');
  if (!grid) return;

  const filtered = allSchools.filter(item => {
    if (filterCategory === 'semua') return true;
    return resolveFormalSchoolCategory(item) === filterCategory;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align:center; padding:40px; color:#64748b;">
        <span style="font-size:32px;">🏫</span>
        <p style="margin-top:8px;">Belum ada data sekolah formal untuk kategori ini.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(item => {
    const originalIndex = allSchools.findIndex(s => s.id === item.id);
    const idx = originalIndex >= 0 ? originalIndex : 0;
    const delayClass = `reveal-delay-${(idx % 6) + 1}`;

    const highlightsHtml = (item.highlights || []).map(hl => `
      <li class="school-highlight-item">
        <span class="chk">✓</span>
        <span>${escapeHtml(stripAkreditasi(hl))}</span>
      </li>
    `).join('');

    const bannerBgStyle = `background: ${item.gradient || 'linear-gradient(135deg, #0a3629 0%, #145e48 100%)'};`;
    const previewBrosur = item.brosurImage || item.brosurImage2 || '';
    const bannerInnerHtml = previewBrosur
      ? `
        <img src="${escapeHtml(previewBrosur)}" alt="Potongan Brosur ${escapeHtml(item.name)}" class="school-brosur-crop-img" loading="lazy">
        <div class="school-brosur-crop-scrim"></div>
      `
      : `
        <div class="school-banner-clean-pattern"></div>
      `;

    return `
      <div class="school-card reveal-on-scroll reveal-up ${delayClass}" onclick="openModalBrosurSekolah(${idx})" title="Klik untuk lihat informasi profil lengkap ${escapeHtml(item.name)}">
        <div class="school-card-banner ${previewBrosur ? 'has-brosur-preview' : 'is-clean-empty'}" style="${bannerBgStyle}">
          ${bannerInnerHtml}
        </div>
        <div class="school-card-body" style="display:flex; flex-direction:column; flex:1;">
          <h3 class="school-name">${escapeHtml(item.name)}</h3>
          <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
            <span class="school-level-tag" style="margin-bottom:0;">
              <span>${escapeHtml(item.level || '')}</span>
            </span>
            ${(item.brosurImage || item.brosurImage2) ? `
              <span style="display:inline-flex; align-items:center; gap:4px; font-size:10.5px; font-weight:800; background:#ecfdf5; color:#047857; padding:2px 8px; border-radius:999px; border:1px solid #a7f3d0;">
                Brosur Resmi Siap${(item.brosurImage && item.brosurImage2) ? ' (2 Lembar)' : ''}
              </span>
            ` : ''}
          </div>
          <p class="school-desc">${escapeHtml(item.desc || '')}</p>

          <ul class="school-highlight-list">
            ${highlightsHtml}
          </ul>

          <div class="school-card-footer" style="margin-top:auto; padding-top:14px; border-top:1px solid #f1f5f9;">
            <button type="button" class="btn btn-gold btn-sm" onclick="event.stopPropagation(); openModalBrosurSekolah(${idx})" style="width:100%; font-weight:800; display:flex; align-items:center; justify-content:center; gap:6px; box-shadow:0 3px 10px rgba(245,158,11,0.25);">
              ${(item.brosurImage || item.brosurImage2) ? 'Lihat Brosur &amp; Syarat PPDB' : 'Lihat Profil &amp; Syarat PPDB'}
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  if (typeof initScrollReveal === 'function') initScrollReveal();
  if (typeof initInteractiveCardClicks === 'function') initInteractiveCardClicks();
}

function filterFormalSchools(category, btnElement) {
  currentSchoolFilter = category;
  document.querySelectorAll('#schoolFilters .filter-btn').forEach(btn => btn.classList.remove('active'));
  if (btnElement) btnElement.classList.add('active');
  renderFormalSchools(category);
}

let activeSchoolModalIndex = null;

function zoomSchoolBrosurPublic(index, pageNum = 1) {
  const schools = getActiveFormalSchools();
  const school = schools[index];
  if (!school) return;
  const src = pageNum === 2 ? school.brosurImage2 : school.brosurImage;
  if (!src) return;
  if (typeof zoomBrosurSekolah === 'function') {
    zoomBrosurSekolah(src, `${school.name || 'Sekolah'} — Lembar ${pageNum}`);
  } else {
    window.open(src, '_blank');
  }
}
window.zoomSchoolBrosurPublic = zoomSchoolBrosurPublic;

function openModalBrosurSekolah(index) {
  const allSchools = getActiveFormalSchools();
  const school = allSchools[index];
  if (!school) return;

  activeSchoolModalIndex = index;
  const modal = document.getElementById('modalBrosurSekolah');
  if (!modal) return;

  const header = document.getElementById('modalBrosurSekolahHeader');
  const iconEl = document.getElementById('modalBrosurSekolahIcon');
  const badgeEl = document.getElementById('modalBrosurSekolahBadge');
  const titleEl = document.getElementById('modalBrosurSekolahTitle');
  const bodyEl = document.getElementById('modalBrosurSekolahBody');
  const btnWa = document.getElementById('btnModalBrosurSekolahWa');

  if (header) header.style.background = school.gradient || 'linear-gradient(135deg, #065f46 0%, #047857 100%)';
  if (iconEl) {
    iconEl.textContent = '';
    iconEl.style.display = 'none';
  }
  if (badgeEl) {
    badgeEl.textContent = '';
    badgeEl.style.display = 'none';
  }
  if (titleEl) titleEl.textContent = `${school.name} - ${school.level}`;

  // WhatsApp Button
  if (btnWa) {
    const targetPhone = school.kontak || WebState.settings.noKontakPondok || '0812-3456-7890';
    const cleanWa = targetPhone.replace(/[^0-9]/g, '');
    const waPhone = cleanWa.startsWith('0') ? '62' + cleanWa.slice(1) : cleanWa;
    const msg = encodeURIComponent(`Assalamu'alaikum, saya ingin bertanya dan konsultasi mengenai pendaftaran santri baru terpadu dengan sekolah formal: ${school.fullName || school.name}. Mohon informasi pendaftaran lengkapnya. Terima kasih.`);
    btnWa.href = `https://wa.me/${waPhone}?text=${msg}`;
  }

  const highlightsList = (school.highlights || []).map(hl => `
    <li style="display:flex; align-items:flex-start; gap:8px; font-size:13px; color:#334155; margin-bottom:7px;">
      <span style="color:#059669; font-weight:800;">✓</span>
      <span>${escapeHtml(stripAkreditasi(hl))}</span>
    </li>
  `).join('');

  const contentHtml = `
    <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:20px; box-shadow:0 4px 14px rgba(0,0,0,0.03);">
      
      ${(() => {
        const sheets = [];
        if (school.brosurImage) sheets.push({ num: 1, src: school.brosurImage });
        if (school.brosurImage2) sheets.push({ num: 2, src: school.brosurImage2 });
        if (sheets.length === 0) return '';
        const cleanFileName = escapeHtml(school.name.replace(/\s+/g, '_'));
        return sheets.map(sh => `
          <div style="background:#0f172a; border-radius:12px; overflow:hidden; margin-bottom:14px; box-shadow:0 6px 20px rgba(0,0,0,0.12); position:relative; text-align:center;">
            <div style="padding:10px 14px; background:rgba(255,255,255,0.06); display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.1); flex-wrap:wrap; gap:8px;">
              <span style="color:#f8fafc; font-size:12px; font-weight:700;">
                Brosur Resmi PPDB ${escapeHtml(school.name)}${sheets.length > 1 ? ` — Lembar ${sh.num}` : ''}
              </span>
              <div style="display:flex; gap:8px;">
                <button type="button" class="btn btn-gold btn-sm" onclick="zoomSchoolBrosurPublic(${index}, ${sh.num})" style="font-size:11px; padding:3px 10px; font-weight:700;">
                  Perbesar
                </button>
                <a href="${sh.src}" download="Brosur_${cleanFileName}_Lembar_${sh.num}.jpg" class="btn btn-secondary btn-sm" style="font-size:11px; padding:3px 10px; background:rgba(255,255,255,0.15); color:#fff; border-color:rgba(255,255,255,0.3); font-weight:600;">
                  Unduh
                </a>
              </div>
            </div>
            <div style="padding:12px; display:flex; justify-content:center; background:#020617; cursor:pointer;" onclick="zoomSchoolBrosurPublic(${index}, ${sh.num})">
              <img src="${sh.src}" alt="Brosur Resmi ${escapeHtml(school.name)} Lembar ${sh.num}" style="max-height:380px; max-width:100%; object-fit:contain; border-radius:6px; box-shadow:0 4px 16px rgba(0,0,0,0.4);" title="Klik untuk memperbesar gambar brosur">
            </div>
            <div style="padding:6px; font-size:11px; color:#94a3b8; background:rgba(0,0,0,0.3);">
              Klik gambar untuk melihat tampilan layar penuh (zoom)
            </div>
          </div>
        `).join('');
      })()}

      <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; margin-bottom:12px; border-bottom:1px solid #f1f5f9; padding-bottom:12px;">
        <div>
          <h4 style="font-size:16px; font-weight:800; color:#0f172a; margin:0;">
            ${escapeHtml(school.fullName || school.name)}
          </h4>
          <span style="font-size:12px; color:#64748b; margin-top:2px; display:inline-block;">Lembaga Pendidikan Formal Mitra Pesantren</span>
        </div>
        <span style="background:#ecfdf5; color:#047857; font-size:11.5px; font-weight:800; padding:4px 12px; border-radius:999px;">
          ${escapeHtml(school.level || '')}
        </span>
      </div>

      <p style="font-size:13px; color:#475569; line-height:1.6; margin:0 0 16px 0;">
        ${escapeHtml((school.desc || "Sekolah formal terpadu di bawah naungan Yayasan Pondok Pesantren Mamba'ul Ma'arif Denanyar Jombang yang terintegrasi dengan jadwal mengaji dan setoran hafalan pondok pesantren.").replace(/di kawasan Denanyar/gi, "di bawah naungan Yayasan Pondok Pesantren Mamba'ul Ma'arif Denanyar Jombang"))}
      </p>

      <h5 style="font-size:13.5px; font-weight:700; color:#065f46; margin:0 0 10px 0; display:flex; align-items:center; gap:6px;">
        <span>✨</span> Program &amp; Poin Keunggulan Lembaga:
      </h5>
      <ul style="list-style:none; padding:0; margin:0 0 18px 0;">
        ${highlightsList}
      </ul>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:12px; padding:14px; background:#f8fafc; border-radius:10px; border:1px solid #e2e8f0;">
        <div>
          <span style="font-size:11.5px; font-weight:700; color:#64748b; display:block; margin-bottom:3px;">📋 Syarat Pendaftaran PPDB:</span>
          <p style="font-size:12.5px; color:#334155; margin:0; font-weight:600;">${escapeHtml(school.syarat || 'Lulusan SD/MI/SMP sederajat, FC Ijazah/SKL, FC Akta & KK, Pas Foto 3x4.')}</p>
        </div>
        <div>
          <span style="font-size:11.5px; font-weight:700; color:#64748b; display:block; margin-bottom:3px;">📞 Kontak Sekretariat PPDB:</span>
          <p style="font-size:12.5px; color:#059669; margin:0; font-weight:700;">${escapeHtml(school.kontak || WebState.settings.noKontakPondok || '0812-3456-7890')}</p>
        </div>
      </div>
    </div>
  `;

  if (bodyEl) bodyEl.innerHTML = contentHtml;

  modal.classList.add('active');
  modal.style.display = 'flex';
}

function closeModalBrosurSekolah(event) {
  if (event && event.target && event.target.closest('.interactive-detail-modal-box') && event.target === event.currentTarget) return;
  const modal = document.getElementById('modalBrosurSekolah');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
}

function zoomBrosurSekolah(imgSrc, title) {
  const zoomModal = document.getElementById('modalBrosurZoom');
  const imgEl = document.getElementById('zoomBrosurImg');
  const titleEl = document.getElementById('zoomBrosurTitle');
  if (zoomModal && imgEl) {
    imgEl.src = imgSrc;
    if (titleEl) titleEl.textContent = `Brosur ${title}`;
    zoomModal.style.display = 'flex';
    zoomModal.classList.add('active');
  }
}
window.zoomBrosurSekolah = zoomBrosurSekolah;

function closeModalBrosurZoom() {
  const zoomModal = document.getElementById('modalBrosurZoom');
  if (zoomModal) {
    zoomModal.classList.remove('active');
    zoomModal.style.display = 'none';
  }
}
window.closeModalBrosurZoom = closeModalBrosurZoom;

// ================= EKSTRAKURIKULER SANTRI =================
let currentEkskulFilter = 'semua';

function getStoredEkstrakurikuler() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.EKSTRAKURIKULER || 'sitahfidz_ekstrakurikuler');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {}
  if (typeof DEFAULT_EKSTRAKURIKULER !== 'undefined' && Array.isArray(DEFAULT_EKSTRAKURIKULER)) {
    return JSON.parse(JSON.stringify(DEFAULT_EKSTRAKURIKULER));
  }
  return [];
}

function getEkstrakurikulerFallbackSvg(item, index) {
  const gradients = [
    ['#064e3b', '#047857', '#34d399'],
    ['#0f172a', '#1e293b', '#38bdf8'],
    ['#312e81', '#4338ca', '#a5b4fc'],
    ['#78350f', '#92400e', '#fde047'],
    ['#831843', '#be185d', '#f472b6'],
    ['#134e4a', '#0d9488', '#2dd4bf'],
    ['#1e1b4b', '#3730a3', '#818cf8'],
    ['#14532d', '#15803d', '#4ade80']
  ];
  const g = gradients[index % gradients.length];
  const icon = (item && item.icon) ? item.icon : '🎨';
  const name = (item && item.name) ? item.name : 'Ekstrakurikuler Santri';
  const category = (item && item.category) ? item.category : 'Bakat & Minat';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450"><defs><linearGradient id="g_ekskul_${index}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${g[0]}"/><stop offset="100%" stop-color="${g[1]}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g_ekskul_${index})"/><circle cx="400" cy="180" r="95" fill="rgba(255,255,255,0.08)"/><circle cx="400" cy="180" r="75" fill="none" stroke="${g[2]}" stroke-width="2.5" opacity="0.6"/><text x="400" y="200" font-size="70" text-anchor="middle">${icon}</text><text x="400" y="275" font-family="system-ui, -apple-system, sans-serif" font-size="26" fill="#ffffff" font-weight="800" text-anchor="middle">${escapeHtml(name)}</text><text x="400" y="310" font-family="system-ui, -apple-system, sans-serif" font-size="14" fill="${g[2]}" font-weight="700" text-anchor="middle" letter-spacing="1">${escapeHtml(category)}</text></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

function renderEkstrakurikuler(filterCategory = currentEkskulFilter) {
  currentEkskulFilter = filterCategory;
  const grid = document.getElementById('ekstrakurikulerGrid');
  if (!grid) return;

  const allItems = getStoredEkstrakurikuler();

  // Render category filter bar
  const filterContainer = document.getElementById('ekskulFilters');
  if (filterContainer) {
    const categories = ['semua'];
    allItems.forEach(item => {
      const cat = (item.category || 'Lainnya').trim();
      if (cat && !categories.includes(cat)) categories.push(cat);
    });

    filterContainer.innerHTML = categories.map(cat => {
      const label = cat === 'semua' ? 'Semua Kategori' : cat;
      const activeClass = (cat === currentEkskulFilter) ? 'active' : '';
      return `<button type="button" class="filter-btn ${activeClass}" onclick="filterEkstrakurikuler('${escapeHtml(cat)}', this)">${escapeHtml(label)}</button>`;
    }).join('');
  }

  const filtered = allItems.filter(item => {
    if (currentEkskulFilter === 'semua') return true;
    return item.category === currentEkskulFilter;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align:center; padding:48px 20px; color:#64748b; background:#ffffff; border-radius:18px; border:1px dashed #cbd5e1;">
        <span style="font-size:38px; display:block; margin-bottom:10px;">🎨</span>
        <h4 style="font-size:16px; font-weight:700; color:#334155; margin-bottom:4px;">Belum Ada Ekstrakurikuler untuk Kategori Ini</h4>
        <p style="font-size:13px; color:#64748b; margin:0;">Silakan pilih kategori lainnya atau buka menu Web di Panel Admin untuk menambah kegiatan baru.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(item => {
    const originalIndex = allItems.findIndex(e => e.id === item.id);
    const idx = originalIndex >= 0 ? originalIndex : 0;
    const delayClass = `reveal-delay-${(idx % 6) + 1}`;
    const photoSrc = (item.image && item.image.trim() !== '') ? item.image : getEkstrakurikulerFallbackSvg(item, idx);

    return `
      <div class="ekskul-card reveal-on-scroll reveal-up ${delayClass}" onclick="openModalEkstrakurikuler(${idx})" title="Klik untuk lihat jadwal & rincian ${escapeHtml(item.name)}">
        <div class="ekskul-thumb-wrap">
          <img src="${photoSrc}" alt="${escapeHtml(item.name)}" class="ekskul-thumb-img" loading="lazy">
          <div class="ekskul-thumb-gradient"></div>
          <span class="ekskul-category-chip">
            <span>🏷️</span> ${escapeHtml(item.category || 'Kegiatan')}
          </span>
          ${item.badge ? `<span class="ekskul-badge-pill">${escapeHtml(item.badge)}</span>` : ''}
          <div class="ekskul-icon-floating">${escapeHtml(item.icon || '🎨')}</div>
        </div>
        <div class="ekskul-body">
          <h3 class="ekskul-name">${escapeHtml(item.name)}</h3>
          <p class="ekskul-snippet">${escapeHtml(item.snippet || '')}</p>

          <div class="ekskul-meta-list">
            <div class="ekskul-meta-item" title="Jadwal Pelaksanaan">
              <span class="icon">📅</span>
              <strong style="margin-right:4px;">Jadwal:</strong>
              <span>${escapeHtml(item.jadwal || '-')}</span>
            </div>
            <div class="ekskul-meta-item" title="Lokasi Kegiatan">
              <span class="icon">📍</span>
              <strong style="margin-right:4px;">Lokasi:</strong>
              <span>${escapeHtml(item.tempat || '-')}</span>
            </div>
            <div class="ekskul-meta-item" title="Pembina / Pelatih">
              <span class="icon">👳‍♂️</span>
              <strong style="margin-right:4px;">Pembina:</strong>
              <span>${escapeHtml(item.pembina || '-')}</span>
            </div>
          </div>

          <div class="ekskul-card-footer">
            <button type="button" class="btn btn-gold ekskul-card-btn" onclick="event.stopPropagation(); openModalEkstrakurikuler(${idx})">
              <span>📖</span> Lihat Jadwal &amp; Rincian
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  if (typeof initScrollReveal === 'function') initScrollReveal();
  if (typeof initInteractiveCardClicks === 'function') initInteractiveCardClicks();
}

function filterEkstrakurikuler(category, btnElement) {
  currentEkskulFilter = category;
  document.querySelectorAll('#ekskulFilters .filter-btn').forEach(btn => btn.classList.remove('active'));
  if (btnElement) btnElement.classList.add('active');
  renderEkstrakurikuler(category);
}

let activeEkskulModalIndex = null;

function openModalEkstrakurikuler(index) {
  const allItems = getStoredEkstrakurikuler();
  const item = allItems[index];
  if (!item) return;

  activeEkskulModalIndex = index;
  const modal = document.getElementById('modalEkstrakurikuler');
  if (!modal) return;

  const header = document.getElementById('modalEkstrakurikulerHeader');
  const iconEl = document.getElementById('modalEkstrakurikulerIcon');
  const badgeEl = document.getElementById('modalEkstrakurikulerBadge');
  const titleEl = document.getElementById('modalEkstrakurikulerTitle');
  const bodyEl = document.getElementById('modalEkstrakurikulerBody');
  const btnWa = document.getElementById('btnModalEkstrakurikulerWa');

  if (header) header.style.background = item.gradient || 'linear-gradient(135deg, #065f46 0%, #047857 100%)';
  if (iconEl) iconEl.textContent = item.icon || '🎨';
  if (badgeEl) {
    badgeEl.textContent = item.badge || item.category || 'Ekstrakurikuler';
    badgeEl.style.display = 'inline-block';
  }
  if (titleEl) titleEl.textContent = item.name;

  if (btnWa) {
    const cleanWa = (WebState.settings.noKontakPondok || '0812-3456-7890').replace(/[^0-9]/g, '');
    const waPhone = cleanWa.startsWith('0') ? '62' + cleanWa.slice(1) : cleanWa;
    const msg = encodeURIComponent(`Assalamu'alaikum, saya ingin bertanya dan konsultasi mengenai kegiatan ekstrakurikuler santri: ${item.name}. Mohon informasi pendaftaran dan jadwal latihannya. Terima kasih.`);
    btnWa.href = `https://wa.me/${waPhone}?text=${msg}`;
  }

  const hasPhoto = !!(item.image && item.image.trim() !== '');
  const photoSrc = hasPhoto ? item.image : getEkstrakurikulerFallbackSvg(item, index);

  const highlightsHtml = (Array.isArray(item.highlights) ? item.highlights : []).map(hl => `
    <li style="display:flex; align-items:flex-start; gap:8px; font-size:13px; color:#334155; margin-bottom:8px; line-height:1.45;">
      <span style="color:#059669; font-weight:800; font-size:14px; margin-top:1px;">✓</span>
      <span>${escapeHtml(hl)}</span>
    </li>
  `).join('');

  let contentHtml = `
    <!-- Foto Kegiatan 16:9 -->
    <div style="background:#0f172a; border-radius:14px; overflow:hidden; margin-bottom:18px; border:1px solid #cbd5e1; box-shadow:0 8px 24px rgba(0,0,0,0.12); position:relative;">
      <img src="${photoSrc}" alt="${escapeHtml(item.name)}" style="width:100%; max-height:360px; aspect-ratio:16/9; object-fit:cover; display:block; cursor:${hasPhoto ? 'zoom-in' : 'default'};" ${hasPhoto ? `onclick="zoomBrosurSekolah('${escapeJsAttr(item.image)}', 'Foto Kegiatan ${escapeJsAttr(item.name)}');"` : ''}>
      <div style="padding:10px 16px; background:linear-gradient(to top, rgba(15,23,42,0.92) 0%, rgba(15,23,42,0.65) 100%); color:#fff; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span style="font-size:12.5px; font-weight:700; display:flex; align-items:center; gap:6px;">
          <span>📸</span> Dokumentasi Kegiatan ${escapeHtml(item.name)}
        </span>
        ${hasPhoto ? `
          <button type="button" class="btn btn-secondary btn-sm" onclick="zoomBrosurSekolah('${escapeJsAttr(item.image)}', 'Foto Kegiatan ${escapeJsAttr(item.name)}')" style="font-size:11px; padding:4px 12px; color:#fff; border-color:rgba(255,255,255,0.4); background:rgba(255,255,255,0.15);">
            <span>🔍</span> Perbesar Foto
          </button>
        ` : `
          <span style="font-size:11px; color:#94a3b8;">Grafik Ilustrasi Resmi</span>
        `}
      </div>
    </div>

    <!-- Ringkasan Info Jadwal, Tempat & Pembina -->
    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:12px; margin-bottom:20px;">
      <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:12px 14px;">
        <span style="font-size:11px; font-weight:700; color:#64748b; text-transform:uppercase; letter-spacing:0.5px; display:flex; align-items:center; gap:4px; margin-bottom:4px;">
          <span>📅</span> Waktu / Jadwal
        </span>
        <strong style="font-size:13px; color:#0f172a; display:block;">${escapeHtml(item.jadwal || '-')}</strong>
      </div>
      <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:12px 14px;">
        <span style="font-size:11px; font-weight:700; color:#64748b; text-transform:uppercase; letter-spacing:0.5px; display:flex; align-items:center; gap:4px; margin-bottom:4px;">
          <span>📍</span> Tempat Pelaksanaan
        </span>
        <strong style="font-size:13px; color:#0f172a; display:block;">${escapeHtml(item.tempat || '-')}</strong>
      </div>
      <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:12px 14px;">
        <span style="font-size:11px; font-weight:700; color:#64748b; text-transform:uppercase; letter-spacing:0.5px; display:flex; align-items:center; gap:4px; margin-bottom:4px;">
          <span>👳‍♂️</span> Pembina / Instruktur
        </span>
        <strong style="font-size:13px; color:#0f172a; display:block;">${escapeHtml(item.pembina || '-')}</strong>
      </div>
    </div>

    <!-- Deskripsi Lengkap -->
    <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:18px; margin-bottom:18px;">
      <h4 style="font-size:14px; font-weight:800; color:#0f172a; margin-bottom:8px; display:flex; align-items:center; gap:6px;">
        <span>📝</span> Deskripsi &amp; Tujuan Kegiatan
      </h4>
      <p style="font-size:13px; color:#475569; line-height:1.65; margin:0; white-space:pre-line;">${escapeHtml(item.fullDesc || item.snippet || '')}</p>
    </div>

    <!-- Materi, Target & Manfaat (Highlights) -->
    ${highlightsHtml ? `
      <div style="background:#ecfdf5; border:1px solid #a7f3d0; border-radius:14px; padding:18px; margin-bottom:10px;">
        <h4 style="font-size:14px; font-weight:800; color:#065f46; margin-bottom:10px; display:flex; align-items:center; gap:6px;">
          <span>🌟</span> Materi &amp; Manfaat Bagi Santri
        </h4>
        <ul style="list-style:none; padding:0; margin:0;">
          ${highlightsHtml}
        </ul>
      </div>
    ` : ''}
  `;

  if (bodyEl) bodyEl.innerHTML = contentHtml;

  modal.classList.add('active');
  modal.style.display = 'flex';
}

function closeModalEkstrakurikuler(event) {
  if (event && event.target && event.target.closest('.interactive-detail-modal-box') && event.target === event.currentTarget) return;
  const modal = document.getElementById('modalEkstrakurikuler');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
}

function renderDynamicWebContent() {
  renderDynamicFacilities();
  // Selalu muat rincian komponen biaya & rekening bank dinamis
  renderWebsitePembayaran();
  if (typeof applyWebsitePsbFormConfig === 'function') applyWebsitePsbFormConfig();

  const raw = localStorage.getItem(STORAGE_KEYS.CONTENT);
  if (!raw) return;
  try {
    const data = JSON.parse(raw);

    // 1. Teks Sambutan / Pembuka Beranda
    if (data.heroBismillah !== undefined) {
      const el = document.getElementById('webHeroBismillah');
      if (el) {
        el.textContent = data.heroBismillah || "Selamat Datang di Website Resmi";
      }
    }

    // 2. Baris 1: Nama Utama Asrama (Huruf Emas Besar)
    if (data.heroTitleName !== undefined && data.heroTitleName.trim() !== '') {
      const el = document.getElementById('webHeroTitleName');
      if (el) el.textContent = data.heroTitleName;
    }

    // 3. Baris 2: Yayasan Naungan
    const yayasanVal = data.heroTitleYayasan || data.heroTitlePrefix;
    if (yayasanVal !== undefined && yayasanVal.trim() !== '') {
      const el = document.getElementById('webHeroTitleYayasan');
      if (el) el.textContent = yayasanVal;
    }

    // 4. Baris 3: Lokasi / Wilayah (menyatu satu gaya dengan nama Yayasan)
    if (data.heroTitleLocation !== undefined && data.heroTitleLocation.trim() !== '') {
      const el = document.getElementById('webHeroTitleLocation');
      if (el) el.textContent = data.heroTitleLocation.trim();
    }

    // 5. Posisi Logo di Banner (Kiri Besar / Kanan)
    const logoPos = data.heroLogoPos || 'left';
    const lockup = document.getElementById('webHeroHeaderLockup');
    if (lockup) {
      if (logoPos === 'right') {
        lockup.classList.add('logo-pos-right');
        lockup.classList.remove('logo-pos-left');
      } else {
        lockup.classList.add('logo-pos-left');
        lockup.classList.remove('logo-pos-right');
      }
    }

    if (data.heroSubtitle) {
      const el = document.getElementById('webHeroSubtitle');
      if (el) el.innerHTML = escapeHtml(data.heroSubtitle).replace(/\n/g, '<br>');
    }

    // Foto Profil & Gedung Pesantren (Kartu Kiri & Header Modal)
    if (data.fotoProfilPesantren) {
      const heroImg = document.getElementById('webProfilHeroImg');
      if (heroImg) heroImg.src = data.fotoProfilPesantren;
      const modalHeaderImg = document.getElementById('aboutModalHeaderImg');
      if (modalHeaderImg) modalHeaderImg.src = data.fotoProfilPesantren;
    }

    // Judul Kartu Profil (Kartu Kiri)
    if (data.judulProfil) {
      const el = document.getElementById('webProfilHeroTitle');
      if (el) el.textContent = data.judulProfil;
    }

    // Ringkasan Narasi Profil di Kartu Depan
    if (data.descProfil) {
      const el = document.getElementById('webDescProfilText');
      if (el) el.textContent = data.descProfil;
    }

    // Judul Narasi di Pop-up Modal Profil
    if (data.modalJudulProfil) {
      const el = document.getElementById('webModalDescProfilTitle');
      if (el) el.textContent = data.modalJudulProfil;
    }

    // Narasi Lengkap & Sejarah di Pop-up Modal Profil
    if (data.modalDescProfil) {
      const modalEl = document.getElementById('webModalDescProfilText');
      if (modalEl) modalEl.textContent = data.modalDescProfil;
    } else if (data.descProfil) {
      const modalEl = document.getElementById('webModalDescProfilText');
      if (modalEl) modalEl.textContent = data.descProfil;
    }

    // Poin Keunggulan di Modal Profil
    if (data.modalPoin1Title) {
      const el = document.getElementById('webModalPoin1Title');
      if (el) el.textContent = data.modalPoin1Title;
    }
    if (data.modalPoin1Desc) {
      const el = document.getElementById('webModalPoin1Desc');
      if (el) el.textContent = data.modalPoin1Desc;
    }
    if (data.modalPoin2Title) {
      const el = document.getElementById('webModalPoin2Title');
      if (el) el.textContent = data.modalPoin2Title;
    }
    if (data.modalPoin2Desc) {
      const el = document.getElementById('webModalPoin2Desc');
      if (el) el.textContent = data.modalPoin2Desc;
    }
    if (data.sambutanPengasuh) {
      const el = document.getElementById('webSambutanText');
      if (el) el.innerHTML = `"${escapeHtml(data.sambutanPengasuh).replace(/\n/g, '<br>')}"`;
    }
    if (data.visiPesantren) {
      const el = document.getElementById('webVisiText');
      if (el) el.textContent = data.visiPesantren;
      const modalVisi = document.getElementById('webModalVisiText');
      if (modalVisi) modalVisi.textContent = `"${data.visiPesantren}"`;
    }
    if (data.misiPesantren) {
      const el = document.getElementById('webMisiList');
      if (el) {
        const lines = data.misiPesantren.split('\n').filter(l => l.trim().length > 0);
        if (lines.length > 0) {
          el.innerHTML = lines.map(line => `<li>${escapeHtml(line.replace(/^[•\-\*]\s*/, ''))}</li>`).join('');
        }
      }
    }
    if (data.descBinnadzor) {
      const el = document.getElementById('webDescBinnadzor');
      if (el) el.innerHTML = escapeHtml(data.descBinnadzor).replace(/\n/g, '<br>');
    }
    if (data.descMaqbul) {
      const el = document.getElementById('webDescMaqbul');
      if (el) el.innerHTML = escapeHtml(data.descMaqbul).replace(/\n/g, '<br>');
    }
    if (data.descTahfidz && !String(data.descTahfidz).includes('Dikhususkan bagi alumni wisuda Binnadzor')) {
      const el = document.getElementById('webDescTahfidz');
      if (el) el.innerHTML = escapeHtml(data.descTahfidz).replace(/\n/g, '<br>');
    }
    if (data.descPascaTahfidz) {
      const el = document.getElementById('webDescPascaTahfidz');
      if (el) el.innerHTML = escapeHtml(data.descPascaTahfidz).replace(/\n/g, '<br>');
    }
    if (data.subDiniyah) {
      const el = document.getElementById('webSubDiniyah');
      if (el) el.innerHTML = escapeHtml(data.subDiniyah).replace(/\n/g, '<br>');
    }
    const gridDiniyah = document.getElementById('webDiniyahCardsGrid');
    if (gridDiniyah) {
      let clsList = null;
      if (Array.isArray(data.diniyahClasses) && data.diniyahClasses.length > 0) {
        clsList = data.diniyahClasses.filter(c => c && (c.judul || c.desc));
      } else if (data.judulDiniyah1 || data.descDiniyah1 || data.judulDiniyah2 || data.descDiniyah2 || data.judulDiniyah3 || data.descDiniyah3) {
        clsList = [
          {
            badge: 'Kelas 1',
            judul: data.judulDiniyah1 || 'Jenjang Tsanawiyyah (MTs / SMP)',
            jadwal: data.jadwalKelas1 || "Ba'da Isya' • 20.00 WIB",
            desc: data.descDiniyah1 || "Kelas Diniyah khusus santri tingkat MTs / SMP yang berfokus pada penguatan dasar Fiqih ibadah, Aqidah, Akhlaq santri, Tajwid, serta pengenalan baca kitab kuning."
          },
          {
            badge: 'Kelas 2',
            judul: data.judulDiniyah2 || 'Jenjang Aliyah (MA / SMA / SMK)',
            jadwal: data.jadwalKelas2 || "Ba'da Isya' • 20.00 WIB",
            desc: data.descDiniyah2 || "Kelas Diniyah khusus santri tingkat Aliyah (MA / SMA / SMK / Ma'had Aly) dengan pendalaman kajian kitab kuning lanjutan meliputi Fiqih, Nahwu-Shorof, Akhlaq, serta wawasan keislaman."
          }
        ];
        if ((data.judulDiniyah3 && data.judulDiniyah3.trim()) || (data.descDiniyah3 && data.descDiniyah3.trim())) {
          clsList.push({
            badge: 'Kelas 3',
            judul: data.judulDiniyah3 || 'Kelas Tambahan',
            jadwal: data.jadwalKelas3 || "Ba'da Isya' • 20.00 WIB",
            desc: data.descDiniyah3 || ''
          });
        }
      }
      if (clsList && clsList.length > 0) {
        gridDiniyah.classList.toggle('is-two-col', clsList.length === 2);
        gridDiniyah.innerHTML = clsList.map((c, idx) => `
          <div class="diniyah-card${idx % 2 === 1 ? ' is-highlight' : ''}">
            <div class="diniyah-card-top">
              <span class="diniyah-pill">${escapeHtml(c.badge || `Kelas ${idx + 1}`)}</span>
              <span class="diniyah-time">${escapeHtml(c.jadwal || "Ba'da Isya' • 20.00 WIB")}</span>
            </div>
            <h4 class="diniyah-card-title">${escapeHtml(c.judul || `Kelas ${idx + 1}`)}</h4>
            <p class="diniyah-card-desc">${escapeHtml(c.desc || '').replace(/\n/g, '<br>')}</p>
          </div>
        `).join('');
      }
    }
    if (data.daftarKitabDiniyah) {
      const el = document.getElementById('webListDiniyahKitab');
      if (el) {
        const lines = data.daftarKitabDiniyah.split('\n').map(l => l.replace(/^[•\-\*]\s*/, '').trim()).filter(Boolean);
        if (lines.length > 0) {
          el.innerHTML = lines.map(line => `<li>${escapeHtml(line)}</li>`).join('');
        }
      }
    }
    if (data.jadwalDiniyah) {
      const el = document.getElementById('webJadwalDiniyah');
      if (el) el.innerHTML = escapeHtml(data.jadwalDiniyah).replace(/\n/g, '<br>');
    }

    // Foto 4 Kartu Program (Binnadzor, Maqbul, Tahfidz, Pasca Tahfidz)
    const programImgMap = [
      { elId: 'webImgBinnadzor', key: 'fotoBinnadzor', fallback: 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=800&q=80' },
      { elId: 'webImgMaqbul', key: 'fotoMaqbul', fallback: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80' },
      { elId: 'webImgTahfidz', key: 'fotoTahfidz', fallback: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=800&q=80' },
      { elId: 'webImgPascaTahfidz', key: 'fotoPascaTahfidz', fallback: 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=800&q=80' }
    ];
    programImgMap.forEach(item => {
      const imgEl = document.getElementById(item.elId);
      if (imgEl) {
        const nextSrc = data[item.key] || item.fallback;
        if (imgEl.getAttribute('src') !== nextSrc) {
          imgEl.src = nextSrc;
        }
      }
    });

    // Biaya PSB & Pendidikan
    if (data.biayaFormulir) {
      const el = document.getElementById('webBiayaFormulir');
      if (el) el.textContent = data.biayaFormulir;
      document.querySelectorAll('.bind-biaya-formulir').forEach(e => e.textContent = data.biayaFormulir);
    }
    if (data.biayaGedung) {
      const el = document.getElementById('webBiayaGedung');
      if (el) el.textContent = data.biayaGedung;
      document.querySelectorAll('.bind-biaya-gedung').forEach(e => e.textContent = data.biayaGedung);
    }
    if (data.biayaSeragam) {
      const el = document.getElementById('webBiayaSeragam');
      if (el) el.textContent = data.biayaSeragam;
      document.querySelectorAll('.bind-biaya-seragam').forEach(e => e.textContent = data.biayaSeragam);
    }
    if (data.biayaKitab) {
      const el = document.getElementById('webBiayaKitab');
      if (el) el.textContent = data.biayaKitab;
      document.querySelectorAll('.bind-biaya-kitab').forEach(e => e.textContent = data.biayaKitab);
    }
    if (data.biayaBulanan) {
      const el = document.getElementById('webBiayaBulanan');
      if (el) el.innerHTML = `${escapeHtml(data.biayaBulanan)}<span style="font-size:11px; font-weight:normal;">/bln</span>`;
      document.querySelectorAll('.bind-biaya-bulanan').forEach(e => e.textContent = `${data.biayaBulanan} / bln`);
    }

    // Tampilkan tombol kontrol cepat jika admin sedang login
    checkAdminQuickControls();
  } catch (err) {
    console.error("Error loading custom web content:", err);
  }

  // Render info biaya & rekening pembayaran dinamis
  renderWebsitePembayaran();
}

// ================= INFO BIAYA & REKENING PEMBAYARAN =================
function getStoredBiayaPembayaran() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BIAYA || 'sitahfidz_web_biaya');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        parsed.forEach(item => {
          if (item && item.keterangan && item.keterangan.includes('3x')) {
            item.keterangan = item.keterangan.replace(/3x/g, '2x');
          }
        });
        return parsed;
      }
    }
  } catch (e) {}

  // Backwards compatibility check
  try {
    const rawContent = localStorage.getItem(STORAGE_KEYS.CONTENT || 'sitahfidz_website_content');
    if (rawContent) {
      const c = JSON.parse(rawContent);
      if (c && c.biayaList && Array.isArray(c.biayaList) && c.biayaList.length > 0) {
        return c.biayaList;
      }
      if (c && (c.biayaFormulir || c.biayaGedung || c.biayaSeragam || c.biayaKitab || c.biayaBulanan)) {
        const list = (typeof DEFAULT_BIAYA_PEMBAYARAN !== 'undefined') ? JSON.parse(JSON.stringify(DEFAULT_BIAYA_PEMBAYARAN)) : [];
        if (list.length >= 5) {
          if (c.biayaFormulir) list[0].nominal = c.biayaFormulir;
          if (c.biayaGedung) list[1].nominal = c.biayaGedung;
          if (c.biayaSeragam) list[2].nominal = c.biayaSeragam;
          if (c.biayaKitab) list[3].nominal = c.biayaKitab;
          if (c.biayaBulanan) list[4].nominal = c.biayaBulanan;
          return list;
        }
      }
    }
  } catch (e) {}

  if (typeof DEFAULT_BIAYA_PEMBAYARAN !== 'undefined' && Array.isArray(DEFAULT_BIAYA_PEMBAYARAN)) {
    return JSON.parse(JSON.stringify(DEFAULT_BIAYA_PEMBAYARAN));
  }
  return [];
}

function getStoredRekeningPembayaran() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.REKENING || 'sitahfidz_web_rekening');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}

  try {
    const rawContent = localStorage.getItem(STORAGE_KEYS.CONTENT || 'sitahfidz_website_content');
    if (rawContent) {
      const c = JSON.parse(rawContent);
      if (c && c.rekeningList && Array.isArray(c.rekeningList)) {
        return c.rekeningList;
      }
    }
  } catch (e) {}

  if (typeof DEFAULT_REKENING_PEMBAYARAN !== 'undefined' && Array.isArray(DEFAULT_REKENING_PEMBAYARAN)) {
    return JSON.parse(JSON.stringify(DEFAULT_REKENING_PEMBAYARAN));
  }
  return [];
}

function copyNomorRekening(nomor, bankName) {
  if (!nomor) return;
  const cleanNomor = nomor.replace(/[^0-9\-]/g, '');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(cleanNomor).then(() => {
      showToast(`✓ Nomor rekening ${bankName} (${cleanNomor}) berhasil disalin!`, "success");
    }).catch(() => {
      fallbackCopy(cleanNomor, bankName);
    });
  } else {
    fallbackCopy(cleanNomor, bankName);
  }
}

function fallbackCopy(text, bankName) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast(`✓ Nomor rekening ${bankName} (${text}) berhasil disalin!`, "success");
  } catch (err) {
    showToast(`Nomor rekening: ${text}`, "info");
  }
  document.body.removeChild(ta);
}

function renderWebsitePembayaran() {
  const biayaList = getStoredBiayaPembayaran();
  const rekeningList = getStoredRekeningPembayaran();

  // 1. Render in PSB Section (#webBiayaListContainer)
  const biayaContainer = document.getElementById('webBiayaListContainer');
  if (biayaContainer) {
    if (biayaList.length === 0) {
      biayaContainer.innerHTML = `
        <div style="text-align:center; padding:16px; color:#64748b; font-size:12px;">
          Belum ada rincian biaya yang ditentukan.
        </div>
      `;
    } else {
      let totalSemua = 0;
      let totalSekaliBayar = 0;
      let totalBulanan = 0;

      biayaContainer.innerHTML = biayaList.map((item, idx) => {
        const isBulanan = item.isBulanan || /bulan|\/bln/i.test(item.nama) || /bulan|\/bln/i.test(item.nominal);
        const nominalDigits = (item.nominal || '').replace(/[^\d]/g, '');
        const nominalNum = parseInt(nominalDigits, 10) || 0;
        totalSemua += nominalNum;
        if (isBulanan) {
          totalBulanan += nominalNum;
        } else {
          totalSekaliBayar += nominalNum;
        }

        const bulananBadge = isBulanan
          ? `<span style="background:#ecfdf5; color:#047857; font-size:10px; font-weight:700; padding:2px 7px; border-radius:4px; border:1px solid #a7f3d0;">Iuran Bulanan</span>`
          : '';
        const bulananSuffix = (isBulanan && !item.nominal.includes('/')) ? '<span style="font-size:11px; font-weight:normal; color:#64748b;">/bln</span>' : '';

        // Warna kotak disamakan: bersih, rapi, dan konsisten (background putih, border halus)
        return `
          <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 14px; border-radius:8px; gap:12px; background:#ffffff; border:1px solid #e2e8f0; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
            <div>
              <div style="display:flex; align-items:center; flex-wrap:wrap; gap:6px;">
                <strong style="color:#0f172a; font-size:12.8px;">${escapeHtml(item.nama)}</strong>
                ${bulananBadge}
              </div>
              ${item.keterangan ? `<div style="font-size:11px; color:#64748b; margin-top:2px;">${escapeHtml(item.keterangan)}</div>` : ''}
            </div>
            <div style="font-weight:800; color:#065f46; font-size:14px; text-align:right; white-space:nowrap;">
              ${escapeHtml(item.nominal)}${bulananSuffix}
            </div>
          </div>
        `;
      }).join('');

      // Update Total Box di bawah rincian biaya
      const totalContainer = document.getElementById('webBiayaTotalContainer');
      const totalNominalEl = document.getElementById('webBiayaTotalNominal');
      const totalDetailEl = document.getElementById('webBiayaTotalDetail');
      const totalSubEl = document.getElementById('webBiayaTotalSub');

      const formatRupiah = (num) => 'Rp ' + num.toLocaleString('id-ID');

      if (totalContainer) {
        totalContainer.style.display = 'flex';
        if (totalBulanan > 0 && totalSekaliBayar > 0) {
          if (totalNominalEl) totalNominalEl.textContent = formatRupiah(totalSemua);
          if (totalSubEl) totalSubEl.textContent = 'Biaya Masuk Pondok Sekali Bayar + Syahriah Bulan Pertama';
          if (totalDetailEl) totalDetailEl.textContent = `(Biaya Masuk Pondok: ${formatRupiah(totalSekaliBayar)} + Syahriah: ${formatRupiah(totalBulanan)}/bln)`;
        } else if (totalBulanan > 0 && totalSekaliBayar === 0) {
          if (totalNominalEl) totalNominalEl.innerHTML = `${formatRupiah(totalBulanan)}<span style="font-size:11px; font-weight:normal;">/bln</span>`;
          if (totalSubEl) totalSubEl.textContent = 'Total Iuran Syahriah Bulanan Santri Pondok';
          if (totalDetailEl) totalDetailEl.textContent = 'Iuran rutin bulanan asrama, makan & tahfidz';
        } else {
          if (totalNominalEl) totalNominalEl.textContent = formatRupiah(totalSemua);
          if (totalSubEl) totalSubEl.textContent = 'Total Biaya Pendaftaran & Sarana Pondok';
          if (totalDetailEl) totalDetailEl.textContent = 'Total biaya masuk awal santri baru pondok';
        }
      }
    }
  }

  // 2. Render Bank Accounts (#webRekeningListContainer) in PSB Section
  const rekeningContainer = document.getElementById('webRekeningListContainer');
  if (rekeningContainer) {
    if (rekeningList.length === 0) {
      rekeningContainer.innerHTML = '';
      rekeningContainer.style.display = 'none';
    } else {
      rekeningContainer.style.display = 'block';
      const cleanWa = (WebState.settings.noKontakPondok || '0812-3456-7890').replace(/[^0-9]/g, '');
      const waPhone = cleanWa.startsWith('0') ? '62' + cleanWa.slice(1) : cleanWa;
      const waConfirmMsg = encodeURIComponent("Assalamu'alaikum Bendahara/Panitia PSB. Saya ingin konfirmasi pembayaran/transfer pendaftaran santri baru. Berikut bukti transfer dan data santri kami:");

      rekeningContainer.innerHTML = `
        <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:14px; padding:16px; margin-top:16px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; flex-wrap:wrap; gap:6px;">
            <h4 style="font-size:13.5px; font-weight:800; color:#0f172a; margin:0; display:flex; align-items:center; gap:6px;">
              <span>💳</span> Info Rekening Resmi Pembayaran &amp; Infaq Pondok
            </h4>
            <span style="font-size:10.5px; background:#dbeafe; color:#1e40af; border:1px solid #bfdbfe; padding:2px 8px; border-radius:999px; font-weight:700;">
              Transfer Resmi Pondok
            </span>
          </div>

          <div style="font-size:11px; color:#1e40af; background:#eff6ff; padding:8px 12px; border-radius:8px; border:1px solid #bfdbfe; margin-bottom:12px; line-height:1.45;">
            ℹ️ <strong>Keterangan:</strong> Seluruh rekening di bawah ini khusus untuk transfer infaq pendaftaran &amp; biaya pendidikan <strong>Pondok Pesantren</strong> (belum termasuk biaya pendaftaran sekolah formal mitra).
          </div>

          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:10px;">
            ${rekeningList.map((rek, rIdx) => `
              <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; padding:12px 14px; box-shadow:0 1px 3px rgba(0,0,0,0.04); display:flex; flex-direction:column; justify-content:space-between;">
                <div>
                  <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:4px;">
                    <strong style="color:#0f172a; font-size:12.5px; display:flex; align-items:center; gap:5px;">
                      <span>🏦</span> ${escapeHtml(rek.bank)}
                    </strong>
                    ${rek.catatan ? `<span style="font-size:9.5px; background:#f1f5f9; color:#475569; padding:1px 6px; border-radius:4px; font-weight:600;">${escapeHtml(rek.catatan)}</span>` : ''}
                  </div>
                  <div style="font-family:monospace; font-size:15px; font-weight:800; color:#047857; letter-spacing:0.8px; margin:4px 0;">
                    ${escapeHtml(rek.nomor)}
                  </div>
                  <div style="font-size:11px; color:#475569;">
                    a.n. <strong>${escapeHtml(rek.atasNama)}</strong>
                  </div>
                </div>
                <button type="button" class="btn btn-secondary btn-sm" onclick="copyNomorRekening('${escapeHtml(rek.nomor)}', '${escapeHtml(rek.bank)}')" style="margin-top:8px; font-size:11px; padding:4px 10px; width:100%; justify-content:center; gap:5px; border-color:#cbd5e1; background:#f8fafc;">
                  <span>📋</span> Salin Nomor Rekening
                </button>
              </div>
            `).join('')}
          </div>

          <div style="margin-top:12px; padding:9px 12px; background:#eff6ff; border-radius:8px; border:1px solid #bfdbfe; font-size:11px; color:#1e40af; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <span>📲 <strong>Konfirmasi Transfer:</strong> Kirimkan bukti foto/screenshot transfer via WhatsApp Panitia.</span>
            <a href="https://wa.me/${waPhone}?text=${waConfirmMsg}" target="_blank" class="btn btn-primary btn-sm" style="font-size:11px; padding:3px 10px; background:#059669; border-color:#059669; font-weight:700;">
              <span>💬</span> Kirim Bukti ke WA
            </a>
          </div>
        </div>
      `;
    }
  }

  // 3. Render in Modal Brosur PSB (#brosurBiayaList & #brosurRekeningList)
  const brosurBiayaEl = document.getElementById('brosurBiayaList');
  if (brosurBiayaEl) {
    let brosurTotalSemua = 0;
    const formatRupiah = (num) => 'Rp ' + num.toLocaleString('id-ID');

    const itemsHtml = biayaList.map((item, idx) => {
      const isBulanan = item.isBulanan || /bulan|\/bln/i.test(item.nama) || /bulan|\/bln/i.test(item.nominal);
      const bulananSuffix = (isBulanan && !item.nominal.includes('/')) ? ' / bln' : '';
      const nominalDigits = (item.nominal || '').replace(/[^\d]/g, '');
      const nominalNum = parseInt(nominalDigits, 10) || 0;
      brosurTotalSemua += nominalNum;

      return `
        <div style="display:flex; justify-content:space-between; padding:5px 0; border-bottom:1px dashed #cbd5e1;">
          <span>${escapeHtml(item.nama)}</span>
          <strong style="color:#059669;">${escapeHtml(item.nominal)}${bulananSuffix}</strong>
        </div>
      `;
    }).join('');

    const totalHtml = brosurTotalSemua > 0 ? `
      <div style="display:flex; justify-content:space-between; padding:8px 0 4px 0; margin-top:4px; border-top:2px solid #059669; font-weight:800;">
        <span style="color:#065f46;">TOTAL ESTIMASI BIAYA PONDOK:</span>
        <span style="color:#059669; font-size:13px;">${formatRupiah(brosurTotalSemua)}</span>
      </div>
      <div style="font-size:10px; color:#1e40af; background:#eff6ff; border-radius:6px; padding:6px 10px; margin-top:6px; line-height:1.45; border:1px solid #bfdbfe;">
        ℹ️ Seluruh rincian di atas adalah <strong>biaya pendaftaran &amp; pendidikan pondok pesantren</strong>, belum termasuk biaya pendaftaran sekolah formal.
      </div>
    ` : '';

    brosurBiayaEl.innerHTML = itemsHtml + totalHtml;
  }

  const brosurRekeningEl = document.getElementById('brosurRekeningList');
  if (brosurRekeningEl) {
    if (rekeningList.length === 0) {
      brosurRekeningEl.innerHTML = '';
      brosurRekeningEl.style.display = 'none';
    } else {
      brosurRekeningEl.style.display = 'block';
      brosurRekeningEl.innerHTML = `
        <div style="margin-top:12px; padding:10px; background:#f1f5f9; border-radius:8px; font-size:10.5px;">
          <strong style="color:#0f172a; display:block; margin-bottom:5px;">💳 Rekening Transfer Resmi:</strong>
          ${rekeningList.map(r => `
            <div style="margin-bottom:3px; display:flex; justify-content:space-between;">
              <span>${escapeHtml(r.bank)}: <strong>${escapeHtml(r.nomor)}</strong></span>
              <span style="color:#64748b;">(a.n. ${escapeHtml(r.atasNama)})</span>
            </div>
          `).join('')}
        </div>
      `;
    }
  }

  // 4. Render in Modal Bukti PSB (#buktiPembayaranContainer)
  const buktiContainer = document.getElementById('buktiPembayaranContainer');
  if (buktiContainer) {
    if (rekeningList.length > 0) {
      buktiContainer.style.display = 'block';
      buktiContainer.innerHTML = `
        <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; padding:12px; margin-top:12px; text-align:left;">
          <strong style="font-size:12px; color:#0f172a; display:flex; align-items:center; gap:6px; margin-bottom:6px;">
            <span>💳</span> Rekening Transfer Infaq Pendaftaran Pondok:
          </strong>
          ${rekeningList.map(r => `
            <div style="font-size:11.5px; color:#334155; margin-bottom:4px; padding:4px 8px; background:#ffffff; border-radius:6px; border:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center;">
              <div>
                <strong>${escapeHtml(r.bank)}:</strong> <span style="font-family:monospace; font-weight:700; color:#047857;">${escapeHtml(r.nomor)}</span>
                <span style="font-size:10.5px; color:#64748b;">(a.n. ${escapeHtml(r.atasNama)})</span>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" onclick="copyNomorRekening('${escapeHtml(r.nomor)}', '${escapeHtml(r.bank)}')" style="font-size:10px; padding:2px 8px;">
                Salin
              </button>
            </div>
          `).join('')}
          <div style="margin-top:8px; font-size:10.5px; color:#1e40af; background:#eff6ff; padding:6px 10px; border-radius:6px; border:1px solid #bfdbfe; line-height:1.4;">
            ℹ️ <strong>Catatan:</strong> Pembayaran ini khusus untuk infaq pendaftaran pondok pesantren, belum termasuk biaya pendaftaran sekolah formal.
          </div>
        </div>
      `;
    } else {
      buktiContainer.style.display = 'none';
    }
  }
}

// ================= ARTICLES MODULE =================
let heroPinnedSlideIndex = 0;
let heroPinnedSlideCount = 0;
let heroPinnedAutoTimer = null;
let heroPinnedResetTimer = null;
let heroPinnedHoverPaused = false;
let heroPinnedSwipeBound = false;

function stopHeroPinnedAutoSlide() {
  if (heroPinnedAutoTimer) {
    clearInterval(heroPinnedAutoTimer);
    heroPinnedAutoTimer = null;
  }
  if (heroPinnedResetTimer) {
    clearTimeout(heroPinnedResetTimer);
    heroPinnedResetTimer = null;
  }
}

function updateHeroPinnedDots(activeIdx) {
  const dots = document.querySelectorAll('#webHeroPinnedDots .hero-pinned-dot');
  const norm = heroPinnedSlideCount > 0
    ? ((activeIdx % heroPinnedSlideCount) + heroPinnedSlideCount) % heroPinnedSlideCount
    : 0;
  dots.forEach((d, i) => d.classList.toggle('active', i === norm));
}

function goToHeroPinnedSlide(index, options = {}) {
  const track = document.getElementById('webHeroPinnedList');
  if (!track || heroPinnedSlideCount <= 0) return;

  if (heroPinnedResetTimer) {
    clearTimeout(heroPinnedResetTimer);
    heroPinnedResetTimer = null;
  }

  const instant = Boolean(options.instant);
  const isLoopForward = Boolean(options.loopForward) && heroPinnedSlideCount > 1 && index === heroPinnedSlideCount;

  if (isLoopForward) {
    // Geser pelan ke slide kloningan (slide pertama di ujung kanan), lalu reset halus tanpa kedip
    track.classList.remove('no-transition');
    track.style.transform = `translateX(-${heroPinnedSlideCount * 100}%)`;
    heroPinnedSlideIndex = 0;
    updateHeroPinnedDots(0);
    heroPinnedResetTimer = setTimeout(() => {
      track.classList.add('no-transition');
      track.style.transform = 'translateX(0%)';
      void track.offsetWidth;
      track.classList.remove('no-transition');
    }, 1550);
    return;
  }

  heroPinnedSlideIndex = ((index % heroPinnedSlideCount) + heroPinnedSlideCount) % heroPinnedSlideCount;
  if (instant) {
    track.classList.add('no-transition');
    track.style.transform = `translateX(-${heroPinnedSlideIndex * 100}%)`;
    void track.offsetWidth;
    track.classList.remove('no-transition');
  } else {
    track.classList.remove('no-transition');
    track.style.transform = `translateX(-${heroPinnedSlideIndex * 100}%)`;
  }
  updateHeroPinnedDots(heroPinnedSlideIndex);
}

function stepHeroPinnedSlide(delta) {
  if (heroPinnedSlideCount <= 1) return;
  if (delta > 0 && heroPinnedSlideIndex === heroPinnedSlideCount - 1) {
    goToHeroPinnedSlide(heroPinnedSlideCount, { loopForward: true });
  } else {
    goToHeroPinnedSlide(heroPinnedSlideIndex + delta);
  }
  startHeroPinnedAutoSlide();
}

function startHeroPinnedAutoSlide() {
  stopHeroPinnedAutoSlide();
  if (heroPinnedSlideCount <= 1) return;
  heroPinnedAutoTimer = setInterval(() => {
    if (!heroPinnedHoverPaused && document.visibilityState !== 'hidden') {
      if (heroPinnedSlideIndex === heroPinnedSlideCount - 1) {
        goToHeroPinnedSlide(heroPinnedSlideCount, { loopForward: true });
      } else {
        goToHeroPinnedSlide(heroPinnedSlideIndex + 1);
      }
    }
  }, 5500);
}

window.goToHeroPinnedSlide = goToHeroPinnedSlide;
window.stepHeroPinnedSlide = stepHeroPinnedSlide;

function renderHeroPinnedArticles() {
  const wrap = document.getElementById('webHeroPinnedWrap');
  const listEl = document.getElementById('webHeroPinnedList');
  const dotsEl = document.getElementById('webHeroPinnedDots');
  const prevBtn = document.getElementById('btnHeroPinnedPrev');
  const nextBtn = document.getElementById('btnHeroPinnedNext');
  const rightCol = document.getElementById('webHeroRightColumn');
  const heroContainer = document.querySelector('#beranda .hero-container');
  if (!wrap || !listEl) return;

  const pinned = (Array.isArray(WebState.articles) ? WebState.articles : [])
    .filter(a => a && a.pinned === true)
    .slice(0, 3);

  heroPinnedSlideCount = pinned.length;

  if (pinned.length === 0) {
    stopHeroPinnedAutoSlide();
    wrap.style.display = 'none';
    listEl.innerHTML = '';
    if (dotsEl) { dotsEl.innerHTML = ''; dotsEl.style.display = 'none'; }
    if (prevBtn) prevBtn.style.display = 'none';
    if (nextBtn) nextBtn.style.display = 'none';
    if (rightCol) rightCol.classList.remove('has-pinned-articles');
    if (heroContainer) heroContainer.classList.remove('has-pinned-articles');
    return;
  }

  wrap.style.display = '';
  if (rightCol) rightCol.classList.add('has-pinned-articles');
  if (heroContainer) heroContainer.classList.add('has-pinned-articles');

  const isMulti = pinned.length > 1;
  // Tambahkan kloningan slide pertama di akhir agar geser otomatis selalu maju halus tanpa lompat balik
  const renderList = isMulti ? [...pinned, pinned[0]] : pinned;

  listEl.innerHTML = renderList.map(item => {
    const cleanExcerpt = String(item.snippet || item.content || '').replace(/\*\*/g, '').replace(/\*/g, '').replace(/\s+/g, ' ').trim();
    const shortExcerpt = cleanExcerpt.length > 78 ? cleanExcerpt.slice(0, 75).trim() + '...' : cleanExcerpt;
    return `
      <div class="hero-pinned-slide">
        <button type="button" class="hero-pinned-item" onclick="bacaArtikelDetail('${escapeJsAttr(item.id)}')">
          ${item.image ? `<img src="${item.image}" alt="${escapeHtml(item.title)}" class="hero-pinned-thumb" loading="lazy">` : ''}
          <div class="hero-pinned-info">
            <div class="hero-pinned-meta">
              <span class="hero-pinned-cat">${escapeHtml(item.category || 'Berita')}</span>
              <span class="hero-pinned-date">${formatTanggalIndo(item.date)}</span>
            </div>
            <h4 class="hero-pinned-title">${escapeHtml(item.title)}</h4>
            ${shortExcerpt ? `<p class="hero-pinned-excerpt">${escapeHtml(shortExcerpt)}</p>` : ''}
            <span class="hero-pinned-read">Baca selengkapnya →</span>
          </div>
        </button>
      </div>
    `;
  }).join('');

  if (prevBtn) prevBtn.style.display = isMulti ? 'inline-flex' : 'none';
  if (nextBtn) nextBtn.style.display = isMulti ? 'inline-flex' : 'none';

  if (dotsEl) {
    if (isMulti) {
      dotsEl.style.display = 'flex';
      dotsEl.innerHTML = pinned.map((_, idx) =>
        `<button type="button" class="hero-pinned-dot${idx === 0 ? ' active' : ''}" onclick="goToHeroPinnedSlide(${idx}); startHeroPinnedAutoSlide();" aria-label="Berita ${idx + 1}"></button>`
      ).join('');
    } else {
      dotsEl.style.display = 'none';
      dotsEl.innerHTML = '';
    }
  }

  if (!heroPinnedSwipeBound) {
    heroPinnedSwipeBound = true;
    wrap.addEventListener('mouseenter', () => { heroPinnedHoverPaused = true; });
    wrap.addEventListener('mouseleave', () => { heroPinnedHoverPaused = false; });
    let startX = 0;
    let startY = 0;
    wrap.addEventListener('touchstart', (e) => {
      if (!e.touches || !e.touches[0]) return;
      heroPinnedHoverPaused = true;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { passive: true });
    wrap.addEventListener('touchend', (e) => {
      heroPinnedHoverPaused = false;
      if (!e.changedTouches || !e.changedTouches[0] || heroPinnedSlideCount <= 1) return;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
        stepHeroPinnedSlide(dx < 0 ? 1 : -1);
      }
    }, { passive: true });
  }

  heroPinnedSlideIndex = 0;
  goToHeroPinnedSlide(0, { instant: true });
  if (isMulti) {
    startHeroPinnedAutoSlide();
  } else {
    stopHeroPinnedAutoSlide();
  }
  if (typeof syncDesktopHeroRightColumnClearance === 'function') {
    requestAnimationFrame(syncDesktopHeroRightColumnClearance);
  }
}

function renderArticles() {
  renderHeroPinnedArticles();
  const container = document.getElementById('articlesGrid');
  if (!container) return;

  container.innerHTML = '';

  const filtered = WebState.articles.filter(a => {
    if (WebState.articleFilter === 'Semua') return true;
    return a.category === WebState.articleFilter;
  });

  if (filtered.length === 0) {
    container.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding:40px; color:#64748b;">Belum ada artikel dalam kategori ini.</div>`;
    return;
  }

  filtered.forEach((item, idx) => {
    const card = document.createElement('div');
    const delay = (idx % 3) + 1;
    card.className = `article-card reveal-on-scroll reveal-up reveal-delay-${delay}`;
    card.innerHTML = `
      <div class="article-img-wrap">
        <img src="${item.image || 'https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&w=800&q=80'}" alt="${escapeHtml(item.title)}" class="article-img">
        <span class="article-category-badge">${escapeHtml(item.category)}</span>
      </div>
      <div class="article-content">
        <div class="article-date">
          <span>📅</span> <span>${formatTanggalIndo(item.date)}</span>
          <span>•</span> <span>✍️ ${escapeHtml(item.author || 'Admin')}</span>
        </div>
        <h3 class="article-title">${escapeHtml(item.title)}</h3>
        <p class="article-snippet">${escapeHtml(item.snippet || '')}</p>
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-top:auto; width:100%; flex-wrap:wrap;">
          <button type="button" class="btn btn-outline-primary btn-sm" onclick="bacaArtikelDetail('${escapeJsAttr(item.id)}')">
            Baca Selengkapnya →
          </button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="event.stopPropagation(); shareArticleQuick('${escapeJsAttr(item.id)}')" style="font-size:11.5px; padding:6px 10px; font-weight:700;" title="Bagikan link berita ini ke WhatsApp atau Medsos">
            Bagikan
          </button>
        </div>
      </div>
    `;
    container.appendChild(card);
  });

  if (typeof initScrollReveal === 'function') {
    initScrollReveal();
  }
  if (typeof initInteractiveCardClicks === 'function') {
    initInteractiveCardClicks();
  }
  checkPendingSharedArticleDeepLink();
}

function filterArticles(category, btnElement) {
  WebState.articleFilter = category;
  document.querySelectorAll('#articleFilters .filter-btn').forEach(btn => btn.classList.remove('active'));
  if (btnElement) btnElement.classList.add('active');
  renderArticles();
}

let currentActiveArticleId = null;
let currentArticleZoomPhotos = [];

function formatRichArticleText(rawText) {
  const safe = escapeHtml(String(rawText || ''));
  return safe
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');
}

function openArticleInlinePhotoZoom(photoIndex) {
  const item = currentArticleZoomPhotos[photoIndex];
  if (!item || !item.image) return;
  if (typeof openInteractiveLightbox === 'function') {
    openInteractiveLightbox(item, photoIndex, currentArticleZoomPhotos);
    return;
  }
  const lbImg = document.getElementById('lightboxImg');
  const lbTitle = document.getElementById('lightboxTitle');
  const lbModal = document.getElementById('modalLightbox');
  if (lbImg) lbImg.src = item.image;
  if (lbTitle) lbTitle.textContent = item.title || 'Dokumentasi Berita';
  if (lbModal) lbModal.classList.add('active');
}
window.openArticleInlinePhotoZoom = openArticleInlinePhotoZoom;

function renderArticleBlocksPublic(item) {
  currentArticleZoomPhotos = [];
  const registerPhoto = (src, caption) => {
    const idx = currentArticleZoomPhotos.length;
    currentArticleZoomPhotos.push({
      id: `art-photo-${idx}`,
      image: src,
      title: caption || item.title || 'Dokumentasi Berita',
      category: item.category || 'Berita Pondok',
      date: item.date || '',
      desc: caption || ''
    });
    return idx;
  };

  if (item.image) {
    registerPhoto(item.image, item.title);
  }

  const blocks = Array.isArray(item.blocks) && item.blocks.length > 0
    ? item.blocks
    : String(item.content || item.snippet || '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean).map(p => ({ type: 'paragraph', text: p, align: 'left' }));

  return blocks.map(b => {
    if (!b || !b.type) return '';
    if (b.type === 'heading') {
      if (!String(b.text || '').trim()) return '';
      return `<h4 class="article-block-heading">${escapeHtml(b.text)}</h4>`;
    }
    if (b.type === 'paragraph') {
      if (!String(b.text || '').trim()) return '';
      const align = (b.align === 'justify' || b.align === 'center') ? b.align : 'left';
      return `<p class="article-block-paragraph" style="text-align:${align};">${formatRichArticleText(b.text)}</p>`;
    }
    if (b.type === 'quote') {
      if (!String(b.text || '').trim()) return '';
      const srcHtml = b.source ? `<cite class="article-block-quote-src">— ${escapeHtml(b.source)}</cite>` : '';
      return `<blockquote class="article-block-quote"><p>${formatRichArticleText(b.text)}</p>${srcHtml}</blockquote>`;
    }
    if (b.type === 'image') {
      if (!b.src) return '';
      const zIdx = registerPhoto(b.src, b.caption);
      const cls = b.layout === 'center' ? 'article-block-figure is-center' : 'article-block-figure is-full';
      const capHtml = b.caption ? `<figcaption>${escapeHtml(b.caption)}</figcaption>` : '';
      return `<figure class="${cls}"><img src="${b.src}" alt="${escapeHtml(b.caption || item.title || 'Foto Berita')}" onclick="openArticleInlinePhotoZoom(${zIdx})" title="Klik untuk memperbesar foto">${capHtml}</figure>`;
    }
    if (b.type === 'image_duo') {
      if (!b.src1 && !b.src2) return '';
      let fig1 = '';
      let fig2 = '';
      if (b.src1) {
        const z1 = registerPhoto(b.src1, b.caption1);
        fig1 = `<figure class="article-block-figure"><img src="${b.src1}" alt="${escapeHtml(b.caption1 || 'Foto 1')}" onclick="openArticleInlinePhotoZoom(${z1})" title="Klik untuk memperbesar foto">${b.caption1 ? `<figcaption>${escapeHtml(b.caption1)}</figcaption>` : ''}</figure>`;
      }
      if (b.src2) {
        const z2 = registerPhoto(b.src2, b.caption2);
        fig2 = `<figure class="article-block-figure"><img src="${b.src2}" alt="${escapeHtml(b.caption2 || 'Foto 2')}" onclick="openArticleInlinePhotoZoom(${z2})" title="Klik untuk memperbesar foto">${b.caption2 ? `<figcaption>${escapeHtml(b.caption2)}</figcaption>` : ''}</figure>`;
      }
      return `<div class="article-block-duo">${fig1}${fig2}</div>`;
    }
    if (b.type === 'image_side') {
      if (!b.src && !String(b.text || '').trim()) return '';
      const revClass = b.side === 'right' ? ' is-right' : '';
      let imgCol = '';
      if (b.src) {
        const zIdx = registerPhoto(b.src, b.caption);
        imgCol = `<figure class="article-block-figure" style="margin:0;"><img src="${b.src}" alt="${escapeHtml(b.caption || 'Foto Berita')}" onclick="openArticleInlinePhotoZoom(${zIdx})" title="Klik untuk memperbesar foto">${b.caption ? `<figcaption>${escapeHtml(b.caption)}</figcaption>` : ''}</figure>`;
      }
      const txtCol = `<div class="article-block-side-text"><p class="article-block-paragraph" style="margin:0;">${formatRichArticleText(b.text || '')}</p></div>`;
      return `<div class="article-block-side${revClass}">${imgCol}${txtCol}</div>`;
    }
    return '';
  }).join('');
}

let pendingSharedArticleId = '';
try {
  const _sp = new URLSearchParams(window.location.search);
  pendingSharedArticleId = (_sp.get('berita') || _sp.get('artikel') || '').trim();
} catch (e) {}

function getArticleShareUrl(articleId) {
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}?berita=${encodeURIComponent(articleId)}`;
}

function extractArticleShareSnippet(item) {
  if (!item) return '';
  let raw = (item.snippet || '').trim();
  if (!raw && Array.isArray(item.blocks)) {
    const firstTxt = item.blocks.find(b => b && (b.type === 'paragraph' || b.type === 'image_side' || b.type === 'quote') && String(b.text || '').trim());
    if (firstTxt) raw = String(firstTxt.text || '').trim();
  }
  if (!raw && item.content) raw = String(item.content).trim();
  raw = raw.replace(/<[^>]+>/g, ' ').replace(/\*\*(.+?)\*\*/g, '$1').replace(/\s+/g, ' ').trim();
  if (raw.length > 160) raw = raw.slice(0, 157).trimEnd() + '...';
  return raw;
}

function buildArticleShareMessage(item) {
  const pondokName = (WebState.settings && WebState.settings.namaPondok) || "Asrama Tahfidz Sunan Bonang Denanyar";
  const url = getArticleShareUrl(item.id);
  const snippet = extractArticleShareSnippet(item);
  return `*${item.title}*\n_${pondokName}_\n\n` +
    (snippet ? `${snippet}\n\n` : '') +
    `Baca selengkapnya:\n${url}`;
}

function shareCurrentArticleToWa(articleId) {
  const targetId = articleId || currentActiveArticleId;
  const item = (WebState.articles || []).find(a => a.id === targetId);
  if (!item) return;
  const msg = buildArticleShareMessage(item);
  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, '_blank');
}
window.shareCurrentArticleToWa = shareCurrentArticleToWa;

function copyCurrentArticleLink(articleId) {
  const targetId = articleId || currentActiveArticleId;
  const item = (WebState.articles || []).find(a => a.id === targetId);
  if (!item) return;
  const url = getArticleShareUrl(item.id);
  const done = () => {
    const btn = document.getElementById('btnCopyArticleLink');
    if (btn) {
      const oldTxt = btn.dataset.origLabel || btn.textContent.trim() || 'Salin Link';
      btn.dataset.origLabel = oldTxt;
      btn.textContent = 'Tersalin ✓';
      clearTimeout(btn._copyTimer);
      btn._copyTimer = setTimeout(() => { btn.textContent = oldTxt; }, 2200);
    }
    if (typeof showToast === 'function') {
      showToast("Link berita berhasil disalin! Siap ditempel ke WhatsApp atau Medsos.", "success");
    }
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(done).catch(() => {
      prompt("Salin tautan berita berikut:", url);
    });
  } else {
    prompt("Salin tautan berita berikut:", url);
  }
}
window.copyCurrentArticleLink = copyCurrentArticleLink;

function nativeShareCurrentArticle(articleId) {
  const targetId = articleId || currentActiveArticleId;
  const item = (WebState.articles || []).find(a => a.id === targetId);
  if (!item) return;
  const url = getArticleShareUrl(item.id);
  const snippet = extractArticleShareSnippet(item);
  if (navigator.share) {
    navigator.share({
      title: item.title,
      text: snippet ? `${item.title} — ${snippet}` : item.title,
      url: url
    }).catch(() => {});
  } else {
    copyCurrentArticleLink(targetId);
  }
}
window.nativeShareCurrentArticle = nativeShareCurrentArticle;

function shareArticleQuick(articleId) {
  if (navigator.share) {
    nativeShareCurrentArticle(articleId);
  } else {
    shareCurrentArticleToWa(articleId);
  }
}
window.shareArticleQuick = shareArticleQuick;

function checkPendingSharedArticleDeepLink() {
  if (!pendingSharedArticleId) return;
  const found = (WebState.articles || []).find(a => a && a.id === pendingSharedArticleId);
  if (!found) return;
  const targetId = pendingSharedArticleId;
  pendingSharedArticleId = '';
  setTimeout(() => {
    if (typeof navigateToView === 'function') {
      try { navigateToView('artikel'); } catch (e) {}
    }
    bacaArtikelDetail(targetId);
  }, 60);
}

function bacaArtikelDetail(id) {
  currentActiveArticleId = id;
  const item = WebState.articles.find(a => a.id === id);
  if (!item) return;

  document.getElementById('modalArticleTitle').textContent = item.title;
  document.getElementById('modalArticleMeta').innerHTML = `
    <span class="section-tag" style="margin-bottom:0;">${escapeHtml(item.category)}</span>
    <span>📅 ${formatTanggalIndo(item.date)}</span>
    <span>✍️ Penulis: <strong>${escapeHtml(item.author || 'Admin')}</strong></span>
  `;

  const formattedContent = renderArticleBlocksPublic(item);

  const imgEl = document.getElementById('modalArticleImg');
  if (item.image) {
    imgEl.src = item.image;
    imgEl.style.display = 'block';
    imgEl.style.cursor = 'zoom-in';
    imgEl.title = 'Klik untuk memperbesar foto sampul';
    imgEl.onclick = () => openArticleInlinePhotoZoom(0);
  } else {
    imgEl.style.display = 'none';
    imgEl.onclick = null;
  }

  document.getElementById('modalArticleContent').innerHTML = formattedContent;

  const btnNative = document.getElementById('btnNativeShareArticle');
  if (btnNative) {
    btnNative.style.display = (typeof navigator !== 'undefined' && typeof navigator.share === 'function') ? 'inline-flex' : 'none';
  }

  // Perbarui URL dengan ?berita=<id> agar alamat browser langsung bisa dibagikan
  try {
    if (window.history && window.history.replaceState) {
      const nextUrl = `${window.location.pathname}?berita=${encodeURIComponent(item.id)}${window.location.hash || ''}`;
      window.history.replaceState(null, '', nextUrl);
    }
  } catch (e) {}

  document.getElementById('modalArticle').classList.add('active');
}

function closeModalArticle() {
  document.getElementById('modalArticle').classList.remove('active');
  try {
    const sp = new URLSearchParams(window.location.search);
    if (sp.has('berita') || sp.has('artikel')) {
      sp.delete('berita');
      sp.delete('artikel');
      const qs = sp.toString();
      const cleanUrl = window.location.pathname + (qs ? '?' + qs : '') + (window.location.hash || '');
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', cleanUrl);
      }
    }
  } catch (e) {}
}

// ================= MODAL DETAIL FASILITAS INTERAKTIF =================
let currentFacilityModalIndex = 0;

function openFacilityModal(index = 0) {
  currentFacilityModalIndex = index;
  renderFacilityModalContent();
  const modal = document.getElementById('modalFacilityDetail');
  if (modal) {
    modal.classList.add('active');
    modal.style.display = 'flex';
  }
}

function renderFacilityModalContent() {
  const facilities = getActiveFacilities();
  const f = facilities[currentFacilityModalIndex];
  if (!f) return;

  const img = document.getElementById('facModalImg');
  const title = document.getElementById('facModalTitle');
  const badge = document.getElementById('facModalBadge');
  const counter = document.getElementById('facModalCounter');
  const desc = document.getElementById('facModalDesc');
  const specs = document.getElementById('facModalSpecs');
  const schedule = document.getElementById('facModalSchedule');

  if (img) {
    img.style.opacity = '0.3';
    img.style.transform = 'scale(0.97)';
    img.onerror = () => { img.onerror = null; if (typeof getFacilityFallbackSvg === 'function') img.src = getFacilityFallbackSvg(currentFacilityModalIndex); };
    img.src = f.image;
    setTimeout(() => {
      img.style.opacity = '1';
      img.style.transform = 'scale(1)';
    }, 100);
  }

  if (title) title.textContent = f.title;
  if (badge) badge.textContent = f.badge.includes(f.icon) ? f.badge : `${f.icon} ${f.badge}`;
  if (counter) counter.textContent = `${currentFacilityModalIndex + 1} / ${facilities.length} Fasilitas`;
  if (desc) desc.textContent = f.fullDesc;
  if (schedule) schedule.textContent = f.schedule;

  if (specs) {
    const specList = Array.isArray(f.specs) ? f.specs : (typeof f.specs === 'string' ? f.specs.split('\n').filter(Boolean) : []);
    specs.innerHTML = specList.map(s => `
      <li style="display:flex; align-items:flex-start; gap:8px; font-size:13px; color:#334155; margin-bottom:6px;">
        <span style="color:#059669; font-weight:bold;">✓</span>
        <span>${escapeHtml(s)}</span>
      </li>
    `).join('');
  }
}

function stepFacilityModal(step) {
  const facilities = getActiveFacilities();
  currentFacilityModalIndex += step;
  if (currentFacilityModalIndex < 0) currentFacilityModalIndex = facilities.length - 1;
  if (currentFacilityModalIndex >= facilities.length) currentFacilityModalIndex = 0;
  renderFacilityModalContent();
}

function closeFacilityModal() {
  const modal = document.getElementById('modalFacilityDetail');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
}

// ================= MODAL DETAIL PROGRAM KURIKULUM INTERAKTIF =================
let currentProgramModalIndex = 0;

function openProgramModal(index = 0) {
  currentProgramModalIndex = index;
  renderProgramModalContent();
  const modal = document.getElementById('modalProgramDetail');
  if (modal) {
    modal.classList.add('active');
    modal.style.display = 'flex';
  }
}

function renderProgramModalContent() {
  const p = DEFAULT_PROGRAMS[currentProgramModalIndex];
  if (!p) return;

  const img = document.getElementById('progModalImg');
  const title = document.getElementById('progModalTitle');
  const badge = document.getElementById('progModalBadge');
  const stage = document.getElementById('progModalStage');
  const counter = document.getElementById('progModalCounter');
  const desc = document.getElementById('progModalDesc');
  const target = document.getElementById('progModalTarget');
  const metode = document.getElementById('progModalMetode');
  const evaluasi = document.getElementById('progModalEvaluasi');
  const features = document.getElementById('progModalFeatures');

  let customProgImg = '';
  try {
    const rawContent = localStorage.getItem(STORAGE_KEYS.CONTENT);
    if (rawContent) {
      const parsed = JSON.parse(rawContent);
      if (currentProgramModalIndex === 0 && parsed.fotoBinnadzor) customProgImg = parsed.fotoBinnadzor;
      if (currentProgramModalIndex === 1 && parsed.fotoMaqbul) customProgImg = parsed.fotoMaqbul;
      if (currentProgramModalIndex === 2 && parsed.fotoTahfidz) customProgImg = parsed.fotoTahfidz;
      if (currentProgramModalIndex === 3 && parsed.fotoPascaTahfidz) customProgImg = parsed.fotoPascaTahfidz;
    }
  } catch(e) {}

  if (img) {
    img.style.opacity = '0.3';
    img.style.transform = 'scale(0.97)';
    img.onerror = () => { img.onerror = null; if (typeof getProgramFallbackSvg === 'function') img.src = getProgramFallbackSvg(currentProgramModalIndex); };
    img.src = customProgImg || p.image;
    setTimeout(() => {
      img.style.opacity = '1';
      img.style.transform = 'scale(1)';
    }, 100);
  }

  // Dynamic program description if customized in admin panel
  let progDescription = p.fullDesc;
  try {
    const rawContent = localStorage.getItem(STORAGE_KEYS.CONTENT);
    if (rawContent) {
      const parsed = JSON.parse(rawContent);
      if (currentProgramModalIndex === 0 && parsed.descBinnadzor) progDescription = parsed.descBinnadzor;
      if (currentProgramModalIndex === 1 && parsed.descMaqbul) progDescription = parsed.descMaqbul;
      if (currentProgramModalIndex === 2 && parsed.descTahfidz) progDescription = parsed.descTahfidz;
      if (currentProgramModalIndex === 3 && parsed.descPascaTahfidz) progDescription = parsed.descPascaTahfidz;
    }
  } catch(e) {}

  if (title) title.textContent = p.title;
  if (badge) badge.textContent = p.badge;
  if (stage) stage.textContent = `${p.icon} ${p.stage}`;
  if (counter) counter.textContent = `Tahap ${currentProgramModalIndex + 1} / ${DEFAULT_PROGRAMS.length}`;
  if (desc) desc.textContent = progDescription;
  if (target) target.textContent = p.targetHafalan;
  if (metode) metode.textContent = p.metode;
  if (evaluasi) evaluasi.textContent = p.evaluasi;

  if (features) {
    features.innerHTML = p.features.map(feat => `
      <li style="display:flex; align-items:flex-start; gap:8px; font-size:13px; color:#334155; margin-bottom:6px;">
        <span style="color:#059669; font-weight:bold;">✓</span>
        <span>${escapeHtml(feat)}</span>
      </li>
    `).join('');
  }
}

function stepProgramModal(step) {
  currentProgramModalIndex += step;
  if (currentProgramModalIndex < 0) currentProgramModalIndex = DEFAULT_PROGRAMS.length - 1;
  if (currentProgramModalIndex >= DEFAULT_PROGRAMS.length) currentProgramModalIndex = 0;
  renderProgramModalContent();
}

function closeProgramModal() {
  const modal = document.getElementById('modalProgramDetail');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
}

function initModalKeyboardNav() {
  window.addEventListener('keydown', (e) => {
    const aboutModal = document.getElementById('modalAboutDetail');
    if (aboutModal && aboutModal.classList.contains('active')) {
      if (e.key === 'Escape') closeAboutDetailModal();
    }
    const facModal = document.getElementById('modalFacilityDetail');
    if (facModal && facModal.classList.contains('active')) {
      if (e.key === 'ArrowLeft') stepFacilityModal(-1);
      else if (e.key === 'ArrowRight') stepFacilityModal(1);
      else if (e.key === 'Escape') closeFacilityModal();
    }
    const progModal = document.getElementById('modalProgramDetail');
    if (progModal && progModal.classList.contains('active')) {
      if (e.key === 'ArrowLeft') stepProgramModal(-1);
      else if (e.key === 'ArrowRight') stepProgramModal(1);
      else if (e.key === 'Escape') closeProgramModal();
    }
    const brosurModal = document.getElementById('modalBrosurPSB');
    if (brosurModal && brosurModal.classList.contains('active')) {
      if (e.key === 'Escape') closeModalBrosurPSB();
    }
  });
}

// ================= MODAL DETAIL TENTANG PESANTREN =================
function openAboutDetailModal(initialTab = 'pengasuh') {
  const modal = document.getElementById('modalAboutDetail');
  if (modal) {
    const titleEl = document.getElementById('aboutModalMainTitle');
    if (titleEl) {
      titleEl.textContent = WebState.settings.namaPondok || "Asrama Tahfidz Sunan Bonang";
    }
    renderWebPengasuhSection();
    modal.classList.add('active');
    modal.style.display = 'flex';
    switchAboutModalTab(initialTab);
  }
}

function switchAboutModalTab(tabName) {
  if (tabName === 'misi' || tabName === 'pancajiwa') tabName = 'visi';
  if (tabName === 'profil') tabName = 'pengasuh';
  const tabs = ['pengasuh', 'visi'];
  tabs.forEach(t => {
    const btn = document.getElementById(`tabBtn${t.charAt(0).toUpperCase() + t.slice(1)}`);
    const content = document.getElementById(`tabContent${t.charAt(0).toUpperCase() + t.slice(1)}`);
    if (btn) {
      if (t === tabName) {
        btn.classList.add('active');
        btn.style.color = '#065f46';
        btn.style.borderBottom = '3px solid #059669';
      } else {
        btn.classList.remove('active');
        btn.style.color = '#64748b';
        btn.style.borderBottom = 'none';
      }
    }
    if (content) {
      content.style.display = t === tabName ? 'block' : 'none';
    }
  });
}

function closeAboutDetailModal() {
  const modal = document.getElementById('modalAboutDetail');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
}

// ================= GALLERY & INTERACTIVE PHOTO SHOWCASE =================
function renderWebsitePhotoSlider() {
  const container = document.getElementById('websiteFeaturedShowcase');
  const wrap = document.getElementById('websiteFeaturedShowcaseWrap');
  if (!container) return;

  const photos = Array.isArray(WebState.gallery) ? WebState.gallery : [];
  if (photos.length === 0) {
    if (wrap) wrap.style.display = 'none';
    container.innerHTML = '';
    return;
  }

  if (wrap) wrap.style.display = '';
  if (typeof createInteractivePhotoSlider === 'function') {
    createInteractivePhotoSlider({
      containerId: 'websiteFeaturedShowcase',
      photos: photos,
      autoPlay: true,
      autoPlayDelay: 4800,
      height: 420
    });
  }
}

function renderGallery() {
  const container = document.getElementById('galleryGrid');
  if (!container) return;

  container.innerHTML = '';

  const filtered = WebState.gallery.filter(g => {
    if (WebState.galleryFilter === 'Semua') return true;
    return g.category === WebState.galleryFilter;
  });

  if (filtered.length === 0) {
    const emptyMsg = WebState.gallery.length === 0
      ? 'Belum ada dokumentasi foto yang diunggah. Foto kegiatan santri akan tampil di sini setelah ditambahkan oleh Pengurus.'
      : 'Belum ada dokumentasi foto dalam kategori ini.';
    container.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding:42px 24px; color:#505752; background:#ffffff; border:1px dashed #d6ccb8; border-radius:14px; font-size:14px; line-height:1.6;">${emptyMsg}</div>`;
    return;
  }

  filtered.forEach((item, idx) => {
    const el = document.createElement('div');
    const delay = (idx % 4) + 1;
    el.className = `photo-card-tilt reveal-on-scroll reveal-up reveal-delay-${delay}`;
    el.onclick = () => {
      if (typeof openInteractiveLightbox === 'function') {
        openInteractiveLightbox(item, idx, filtered);
      } else {
        openLightbox(item);
      }
    };
    const fallbackAttr = `onerror="this.onerror=null; if(typeof FALLBACK_PHOTO_SVG!=='undefined') this.src=FALLBACK_PHOTO_SVG;"`;
    el.innerHTML = `
      <img src="${escapeHtml(item.image || '')}" alt="${escapeHtml(item.title)}" loading="lazy" ${fallbackAttr}>
      <div class="card-glare"></div>
      <div class="card-overlay">
        <span style="background:rgba(245,158,11,0.95); color:#78350f; font-weight:800; font-size:10.5px; padding:2px 8px; border-radius:999px; align-self:flex-start; margin-bottom:6px;">${escapeHtml(item.category)}</span>
        <h4 style="font-size:15px; font-weight:800; color:#fff; margin:0 0 4px 0; text-shadow:0 1px 3px rgba(0,0,0,0.5);">${escapeHtml(item.title)}</h4>
        <div style="font-size:11px; color:#cbd5e1; display:flex; justify-content:space-between; align-items:center;">
          <span>📅 ${formatTanggalIndo(item.date)}</span>
          <span style="font-size:11px; font-weight:700; color:#fde68a;">🔍 Klik Perbesar</span>
        </div>
      </div>
    `;
    container.appendChild(el);
  });

  if (typeof initCard3DTilt === 'function') {
    initCard3DTilt('#galleryGrid .photo-card-tilt');
  }

  if (typeof initScrollReveal === 'function') {
    initScrollReveal();
  }
  if (typeof initInteractiveCardClicks === 'function') {
    initInteractiveCardClicks();
  }
}

function filterGallery(category, btnElement) {
  WebState.galleryFilter = category;
  document.querySelectorAll('#galleryFilters .filter-btn').forEach(btn => btn.classList.remove('active'));
  if (btnElement) btnElement.classList.add('active');
  renderGallery();
}

function openLightbox(item) {
  if (typeof openInteractiveLightbox === 'function') {
    const photos = WebState.gallery && WebState.gallery.length > 0 ? WebState.gallery : [item];
    const idx = photos.findIndex(p => p.id === item.id);
    openInteractiveLightbox(item, idx >= 0 ? idx : 0, photos);
    return;
  }
  document.getElementById('lightboxImg').src = item.image;
  document.getElementById('lightboxTitle').textContent = item.title;
  document.getElementById('lightboxMeta').textContent = `${item.category} • ${formatTanggalIndo(item.date)}`;
  document.getElementById('lightboxDesc').textContent = item.desc || '';
  document.getElementById('modalLightbox').classList.add('active');
}

function closeLightbox() {
  if (typeof closeInteractiveLightbox === 'function') {
    closeInteractiveLightbox();
  }
  const modal = document.getElementById('modalLightbox');
  if (modal) modal.classList.remove('active');
}

function selectPsbGender(val) {
  const sel = document.getElementById('psbJK');
  if (sel && sel.value !== val) {
    sel.value = val;
  }
  const btnL = document.getElementById('btnPsbGenderL');
  const btnP = document.getElementById('btnPsbGenderP');
  if (btnL) {
    const activeL = val === 'L';
    btnL.style.background = activeL ? '#1e40af' : '#fff';
    btnL.style.color = activeL ? '#fff' : '#1e40af';
    btnL.style.borderColor = activeL ? '#1e40af' : '#cbd5e1';
  }
  if (btnP) {
    const activeP = val === 'P';
    btnP.style.background = activeP ? '#be185d' : '#fff';
    btnP.style.color = activeP ? '#fff' : '#be185d';
    btnP.style.borderColor = activeP ? '#be185d' : '#cbd5e1';
  }
}
window.selectPsbGender = selectPsbGender;

// ================= PSB (PENDAFTARAN SANTRI BARU) =================
function getWebsitePsbFormConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CONTENT || 'sitahfidz_website_content');
    if (raw) {
      const c = JSON.parse(raw);
      if (c && c.psbFormConfig && typeof c.psbFormConfig === 'object') {
        return c.psbFormConfig;
      }
    }
  } catch (e) {}
  return null;
}

function applyWebsitePsbFormConfig() {
  const cfg = getWebsitePsbFormConfig();
  if (!cfg) return;

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el && val !== undefined && val !== '') el.textContent = val;
  };
  const rawTag = (cfg.tag || '').trim();
  const resolvedTag = (rawTag === 'PSB Online 2025/2026' || rawTag === 'PSB Online 2026/2027') ? 'PSB Online 2027/2028' : cfg.tag;
  setText('webPsbTag', resolvedTag);
  setText('webPsbTitle', cfg.title);
  setText('webPsbDesc', cfg.desc);
  setText('webPsbFormTitle', cfg.formTitle);
  setText('webPsbFormSubtitle', cfg.formSubtitle);
  if (cfg.submitText) {
    const btn = document.getElementById('btnSubmitPSB');
    if (btn) btn.textContent = cfg.submitText;
  }

  // Status Buka / Tutup Pendaftaran
  const formEl = document.getElementById('formPSB');
  const closedBox = document.getElementById('webPsbClosedNotice');
  const closedText = document.getElementById('webPsbClosedMsgText');
  if (cfg.isOpen === false) {
    if (formEl) formEl.style.display = 'none';
    if (closedBox) closedBox.style.display = 'block';
    if (closedText) closedText.textContent = cfg.closedMessage || 'Pendaftaran online sedang ditutup sementara.';
  } else {
    if (formEl) formEl.style.display = 'block';
    if (closedBox) closedBox.style.display = 'none';
  }

  // Wajib / Opsional NISN & 4 Berkas Upload
  const setReq = (inputId, markId, isReq, hintId, optHint, reqHint) => {
    const inp = document.getElementById(inputId);
    const mark = document.getElementById(markId);
    if (inp) {
      inp.required = Boolean(isReq);
      if (inputId === 'psbNisn') {
        if (isReq) {
          inp.setAttribute('minlength', '10');
          inp.setAttribute('pattern', '[0-9]{10}');
        } else {
          inp.removeAttribute('minlength');
          inp.removeAttribute('pattern');
        }
      }
    }
    if (mark) mark.style.display = isReq ? 'inline' : 'none';
    if (hintId) {
      const h = document.getElementById(hintId);
      if (h) h.textContent = isReq ? reqHint : optHint;
    }
  };

  setReq('psbNisn', 'reqMarkPsbNisn', cfg.wajibNisn !== false, 'hintPsbNisn', 'ℹ️ Opsional — boleh dikosongkan jika belum memiliki NISN.', 'ℹ️ Wajib 10 digit NISN dari sekolah/madrasah asal.');
  setReq('psbFotoSantri', 'reqMarkPsbFotoSantri', cfg.wajibFotoSantri !== false);
  setReq('psbFotoKK', 'reqMarkPsbFotoKK', cfg.wajibFotoKK !== false);
  setReq('psbFotoKTP', 'reqMarkPsbFotoKTP', cfg.wajibFotoKTP !== false);
  setReq('psbFotoKtpIbu', 'reqMarkPsbFotoKtpIbu', cfg.wajibFotoKTP !== false);
  setReq('psbFotoAkta', 'reqMarkPsbFotoAkta', cfg.wajibFotoAkta !== false);

  // Render Pertanyaan Tambahan Kustom
  const customWrap = document.getElementById('psbCustomFieldsContainer');
  if (customWrap) {
    const fields = Array.isArray(cfg.customFields) ? cfg.customFields.filter(f => f && f.label) : [];
    if (fields.length === 0) {
      customWrap.style.display = 'none';
      customWrap.innerHTML = '';
    } else {
      customWrap.style.display = 'block';
      customWrap.innerHTML = `
        <h4 style="font-size:14px; font-weight:700; color:#065f46; border-bottom:1.5px solid #d1fae5; padding-bottom:6px; margin-bottom:12px; display:flex; align-items:center; gap:6px;">
          <span>📌</span> 5. Informasi Tambahan
        </h4>
        ${fields.map((f, idx) => {
          const reqAttr = f.required ? 'required' : '';
          const reqStar = f.required ? ' <span style="color:red;">*</span>' : '';
          const inputId = 'psbCustomField_' + idx;
          let ctrl = '';
          if (f.type === 'textarea') {
            ctrl = `<textarea id="${inputId}" class="form-control psb-custom-field-input" data-label="${escapeHtml(f.label)}" data-required="${f.required ? '1' : '0'}" rows="2" placeholder="Tuliskan jawaban..." ${reqAttr}></textarea>`;
          } else if (f.type === 'select') {
            const opts = String(f.options || '').split(',').map(o => o.trim()).filter(Boolean);
            ctrl = `<select id="${inputId}" class="form-control psb-custom-field-input" data-label="${escapeHtml(f.label)}" data-required="${f.required ? '1' : '0'}" ${reqAttr}><option value="">-- Pilih --</option>${opts.map(o => `<option value="${escapeHtml(o)}">${escapeHtml(o)}</option>`).join('')}</select>`;
          } else {
            ctrl = `<input type="text" id="${inputId}" class="form-control psb-custom-field-input" data-label="${escapeHtml(f.label)}" data-required="${f.required ? '1' : '0'}" placeholder="Tuliskan jawaban..." ${reqAttr}>`;
          }
          return `<div class="form-group"><label class="form-label">${escapeHtml(f.label)}${reqStar}</label>${ctrl}</div>`;
        }).join('')}
      `;
    }
  }

  // Render Alur Pendaftaran Dinamis
  const alurWrap = document.getElementById('webPsbAlurContainer');
  if (alurWrap && Array.isArray(cfg.alurList) && cfg.alurList.length > 0) {
    alurWrap.innerHTML = cfg.alurList.map((a, i) => `
      <div class="psb-step-item">
        <div class="psb-step-no">${i + 1}</div>
        <div>
          <h4 style="font-size:14px; font-weight:700;">${escapeHtml(a.judul || '')}</h4>
          <p style="font-size:12.5px; color:var(--dark-600);">${escapeHtml(a.desc || '')}</p>
        </div>
      </div>
    `).join('');
  }

  // Render Syarat Pendaftaran Dinamis
  const syaratWrap = document.getElementById('webPsbSyaratList');
  if (syaratWrap && Array.isArray(cfg.syaratList) && cfg.syaratList.length > 0) {
    syaratWrap.innerHTML = cfg.syaratList.map(s => `<li>${escapeHtml(s)}</li>`).join('');
  }
}

function handleFormPSB(e) {
  e.preventDefault();
  const psbCfg = getWebsitePsbFormConfig() || {};
  if (psbCfg.isOpen === false) {
    if (typeof showToast === 'function') {
      showToast(psbCfg.closedMessage || "Pendaftaran online sedang ditutup sementara.", "warning");
    }
    return;
  }

  // 1. Data Calon Santri
  const nama = document.getElementById('psbNama').value.trim();
  const namaPanggilan = document.getElementById('psbNamaPanggilan')?.value.trim() || '';
  const noKk = document.getElementById('psbNoKK')?.value.trim() || '';
  const nik = document.getElementById('psbNik')?.value.trim() || '';
  const nisn = document.getElementById('psbNisn')?.value.trim() || '';
  const tempatLahir = document.getElementById('psbTempatLahir')?.value.trim() || '';
  const tanggalLahir = document.getElementById('psbTanggalLahir')?.value || '';
  const jk = document.getElementById('psbJK')?.value || '';
  const anakKe = document.getElementById('psbAnakKe')?.value || '';
  const jumlahSaudara = document.getElementById('psbJumlahSaudara')?.value || '';
  const riwayatPenyakit = document.getElementById('psbRiwayatPenyakit')?.value.trim() || '';

  if (jk !== 'L' && jk !== 'P') {
    if (typeof showToast === 'function') {
      showToast("Mohon pilih Jenis Kelamin (Putra / Putri) terlebih dahulu!", "warning");
    }
    const jkEl = document.getElementById('psbJK');
    if (jkEl) jkEl.focus();
    return;
  }

  // 2. Pendidikan & Riwayat Hafalan (Disamakan 100% dengan Google Form PSB)
  const asal = document.getElementById('psbAsalSekolah').value.trim();
  const alamatSekolahAsal = document.getElementById('psbAlamatSekolahAsal')?.value.trim() || '';
  const sekolahTujuan = document.getElementById('psbSekolahTujuan').value;
  const kelasTujuan = document.getElementById('psbKelasTujuan')?.value.trim() || '';
  const statusDaftarSekolah = document.getElementById('psbStatusDaftarSekolah')?.value || 'Belum Mendaftar';
  const riwayatHafalan = document.getElementById('psbRiwayatHafalan')?.value.trim() || '';

  // 3. Orang Tua / Wali & Alamat Lengkap
  const namaAyah = document.getElementById('psbNamaAyah')?.value.trim() || '';
  const noKtpAyah = document.getElementById('psbNoKtpAyah')?.value.trim() || '';
  const noHpAyah = document.getElementById('psbNoHpAyah')?.value.trim() || '';
  const pendidikanAyah = document.getElementById('psbPendidikanAyah')?.value || '';
  const pekerjaanAyah = document.getElementById('psbPekerjaanAyah')?.value.trim() || '';
  const penghasilanAyah = document.getElementById('psbPenghasilanAyah')?.value || '';

  const namaIbu = document.getElementById('psbNamaIbu')?.value.trim() || '';
  const noKtpIbu = document.getElementById('psbNoKtpIbu')?.value.trim() || '';
  const noHpIbu = document.getElementById('psbNoHpIbu')?.value.trim() || '';
  const pendidikanIbu = document.getElementById('psbPendidikanIbu')?.value || '';
  const pekerjaanIbu = document.getElementById('psbPekerjaanIbu')?.value.trim() || '';
  const penghasilanIbu = document.getElementById('psbPenghasilanIbu')?.value || '';

  const namaWaliLain = document.getElementById('psbNamaWaliLain')?.value.trim() || '';
  const pekerjaanWali = document.getElementById('psbPekerjaanWali')?.value.trim() || '';
  const penghasilanWali = document.getElementById('psbPenghasilanWali')?.value.trim() || '';
  const noHpWaliLain = document.getElementById('psbNoHpWaliLain')?.value.trim() || '';

  const noWa = document.getElementById('psbNoWa').value.trim();
  const kodePos = document.getElementById('psbKodePos')?.value.trim() || '';
  const penghasilan = penghasilanAyah || document.getElementById('psbPenghasilan')?.value || '';
  const alamat = document.getElementById('psbAlamat').value.trim();

  // 4. Berkas Upload (5 Dokumen Sesuai Google Form - Base64 compressed)
  const fotoSantri = document.getElementById('base64FotoSantri')?.value || '';
  const fotoKK = document.getElementById('base64FotoKK')?.value || '';
  const fotoKTP = document.getElementById('base64FotoKTP')?.value || '';
  const fotoKtpIbu = document.getElementById('base64FotoKtpIbu')?.value || '';
  const fotoAkta = document.getElementById('base64FotoAkta')?.value || '';

  // Validasi Wajib No. KK (16 digit)
  if (!noKk || noKk.length < 16) {
    if (typeof showToast === 'function') {
      showToast("Mohon isi No. Kartu Keluarga (KK) dengan 16 digit lengkap!", "warning");
    }
    const kkEl = document.getElementById('psbNoKK');
    if (kkEl) kkEl.focus();
    return;
  }

  // Validasi Wajib NIK (16 digit)
  if (!nik || nik.length < 16) {
    if (typeof showToast === 'function') {
      showToast("Mohon isi NIK Santri dengan 16 digit lengkap sesuai Akta/KK!", "warning");
    }
    const nikEl = document.getElementById('psbNik');
    if (nikEl) nikEl.focus();
    return;
  }

  // Validasi Wajib NISN (sesuai pengaturan Admin)
  if (psbCfg.wajibNisn !== false && (!nisn || nisn.length < 10)) {
    if (typeof showToast === 'function') {
      showToast("Mohon isi 10 digit NISN santri dari sekolah asal!", "warning");
    }
    const nisnEl = document.getElementById('psbNisn');
    if (nisnEl) nisnEl.focus();
    return;
  }

  // Validasi Wajib 4 Berkas Unggahan Dokumen (sesuai pengaturan Admin)
  if (psbCfg.wajibFotoSantri !== false && !fotoSantri) {
    if (typeof showToast === 'function') {
      showToast("Wajib mengunggah Pas Foto Calon Santri (3x4)!", "warning");
    }
    const fEl = document.getElementById('psbFotoSantri');
    if (fEl) fEl.focus();
    return;
  }

  if (psbCfg.wajibFotoKK !== false && !fotoKK) {
    if (typeof showToast === 'function') {
      showToast("Wajib mengunggah Foto Kartu Keluarga (KK)!", "warning");
    }
    const fEl = document.getElementById('psbFotoKK');
    if (fEl) fEl.focus();
    return;
  }

  if (psbCfg.wajibFotoKTP !== false && !fotoKTP) {
    if (typeof showToast === 'function') {
      showToast("Wajib mengunggah Foto KTP Ayah!", "warning");
    }
    const fEl = document.getElementById('psbFotoKTP');
    if (fEl) fEl.focus();
    return;
  }

  if (psbCfg.wajibFotoKTP !== false && !fotoKtpIbu) {
    if (typeof showToast === 'function') {
      showToast("Wajib mengunggah Foto KTP Ibu!", "warning");
    }
    const fEl = document.getElementById('psbFotoKtpIbu');
    if (fEl) fEl.focus();
    return;
  }

  if (psbCfg.wajibFotoAkta !== false && !fotoAkta) {
    if (typeof showToast === 'function') {
      showToast("Wajib mengunggah Foto Akta Kelahiran Santri!", "warning");
    }
    const fEl = document.getElementById('psbFotoAkta');
    if (fEl) fEl.focus();
    return;
  }

  // Kumpulkan jawaban pertanyaan tambahan kustom
  const customAnswers = {};
  const customInputs = document.querySelectorAll('.psb-custom-field-input');
  for (let i = 0; i < customInputs.length; i++) {
    const inp = customInputs[i];
    const lbl = inp.getAttribute('data-label') || `Pertanyaan ${i + 1}`;
    const isReq = inp.getAttribute('data-required') === '1';
    const val = (inp.value || '').trim();
    if (isReq && !val) {
      if (typeof showToast === 'function') showToast(`Mohon lengkapi isian "${lbl}"!`, "warning");
      inp.focus();
      return;
    }
    customAnswers[lbl] = val;
  }

  const yrReg = new Date().getFullYear();
  const regNo = `PSB-${yrReg}-` + String(Math.floor(Math.random() * 9000) + 1000);
  const tglDaftar = new Date().toISOString().split('T')[0];

  const pendaftar = {
    noRegistrasi: regNo,
    sumberDaftar: "Website",
    nama: nama,
    namaPanggilan: namaPanggilan,
    noKk: noKk,
    nik: nik,
    nisn: nisn,
    tempatLahir: tempatLahir,
    tanggalLahir: tanggalLahir,
    jenisKelamin: jk,
    anakKe: anakKe,
    jumlahSaudara: jumlahSaudara,
    riwayatPenyakit: riwayatPenyakit,
    asalSekolah: asal,
    alamatSekolahAsal: alamatSekolahAsal,
    sekolahTujuan: sekolahTujuan,
    kelasTujuan: kelasTujuan,
    statusDaftarSekolah: statusDaftarSekolah,
    programPilihan: sekolahTujuan,
    riwayatHafalan: riwayatHafalan,
    namaAyah: namaAyah,
    noKtpAyah: noKtpAyah,
    noHpAyah: noHpAyah,
    pendidikanAyah: pendidikanAyah,
    pekerjaanAyah: pekerjaanAyah,
    penghasilanAyah: penghasilanAyah,
    namaIbu: namaIbu,
    noKtpIbu: noKtpIbu,
    noHpIbu: noHpIbu,
    pendidikanIbu: pendidikanIbu,
    pekerjaanIbu: pekerjaanIbu,
    penghasilanIbu: penghasilanIbu,
    namaWaliLain: namaWaliLain,
    pekerjaanWali: pekerjaanWali,
    penghasilanWali: penghasilanWali,
    noHpWaliLain: noHpWaliLain,
    namaWali: namaWaliLain || namaAyah || namaIbu || 'Orang Tua / Wali',
    noWaWali: noWa,
    kodePos: kodePos,
    penghasilan: penghasilan,
    alamat: alamat,
    tanggalDaftar: tglDaftar,
    status: "Menunggu Seleksi",
    customAnswers: customAnswers,
    adaBerkas: Boolean(fotoKK || fotoKTP || fotoKtpIbu || fotoSantri || fotoAkta),
    fotoSantri: fotoSantri,
    fotoKK: fotoKK,
    fotoKTP: fotoKTP,
    fotoKtpIbu: fotoKtpIbu,
    fotoAkta: fotoAkta
  };

  WebState.psbPendaftar.unshift(pendaftar);

  if (window.isPsbDemoMode) {
    updatePendaftarCount();
    showBuktiPendaftaran(pendaftar);
    renderPsbDemoSpreadsheetPreview(pendaftar);
    if (typeof showToast === 'function') {
      showToast("MODE SIMULASI: Pendaftaran diproses di memori (tidak dikirim ke Firebase / Google Sheets asli).", "success");
    }
    return;
  }

  // Simpan data pendaftar lokal
  saveWebStorage();
  updatePendaftarCount();

  // Sinkronisasi otomatis ke Firebase Cloud Firestore (hanya tulis dokumen baru ke koleksi psb_submissions)
  // Foto HD tetap penuh dikirim ke Google Drive; versi Firebase otomatis diperkecil (< 800 KB total) agar 100% aman dari batas 1 MB dokumen Firestore.
  (async () => {
    try {
      if (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length) {
        const db = firebase.firestore();
        const shrinkDoc = async (b64, maxDim, q) => {
          if (!b64 || !String(b64).startsWith('data:image')) return b64 || '';
          return await shrinkBase64Image(b64, maxDim, q);
        };
        const buildCloudPsb = async (maxDim, q) => ({
          ...pendaftar,
          fotoSantri: await shrinkDoc(fotoSantri, maxDim, q),
          fotoKK: await shrinkDoc(fotoKK, maxDim, q),
          fotoKTP: await shrinkDoc(fotoKTP, maxDim, q),
          fotoKtpIbu: await shrinkDoc(fotoKtpIbu, maxDim, q),
          fotoAkta: await shrinkDoc(fotoAkta, maxDim, q)
        });

        let cloudPsb = await buildCloudPsb(560, 0.52);
        if (JSON.stringify(cloudPsb).length > 820000) {
          cloudPsb = await buildCloudPsb(380, 0.42);
        }
        if (JSON.stringify(cloudPsb).length > 900000) {
          cloudPsb = { ...pendaftar, fotoSantri: 'ada', fotoKK: 'ada', fotoKTP: 'ada', fotoKtpIbu: 'ada', fotoAkta: 'ada' };
        }
        await db.collection('psb_submissions').doc(regNo).set(cloudPsb);
      }
    } catch (errCloud) {
      console.warn('PSB cloud sync exception:', errCloud);
    }
  })();

  // Automatic Google Sheets + Google Drive sync (otomatis pilih Spreadsheet Putra atau Putri sesuai jenis kelamin)
  let sheetUrlPutra = (WebState.settings && WebState.settings.googleSheetUrl) || '';
  let sheetUrlPutri = (WebState.settings && WebState.settings.googleSheetUrlPutri) || '';
  if (!sheetUrlPutra || !sheetUrlPutri) {
    try {
      const freshSet = JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS) || '{}');
      if (freshSet) {
        if (!sheetUrlPutra && freshSet.googleSheetUrl) {
          sheetUrlPutra = freshSet.googleSheetUrl;
          WebState.settings.googleSheetUrl = sheetUrlPutra;
        }
        if (!sheetUrlPutri && freshSet.googleSheetUrlPutri) {
          sheetUrlPutri = freshSet.googleSheetUrlPutri;
          WebState.settings.googleSheetUrlPutri = sheetUrlPutri;
        }
      }
    } catch (e) {}
  }
  const activeSheetUrl = (jk === 'P') ? (sheetUrlPutri || sheetUrlPutra) : sheetUrlPutra;

  if (activeSheetUrl) {
    const btnSubmit = document.getElementById('btnSubmitPSB');
    if (btnSubmit) {
      btnSubmit.disabled = true;
      btnSubmit.innerHTML = `<span>⏳</span> Mengirim & Menyimpan ke Google Drive...`;
    }

    const payload = {
      ...pendaftar,
      fileFotoSantri: fotoSantri,
      fileFotoKK: fotoKK,
      fileFotoKTP: fotoKTP,
      fileFotoKtpIbu: fotoKtpIbu,
      fileFotoAkta: fotoAkta
    };

    fetch(activeSheetUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    })
    .then(() => {
      if (btnSubmit) {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = `<span>🚀</span> Kirim Pendaftaran Online Sekarang`;
      }
    })
    .catch(err => {
      console.log('GSheet sync log:', err);
      if (btnSubmit) {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = `<span>🚀</span> Kirim Pendaftaran Online Sekarang`;
      }
    });
  }

  // Show Proof Modal
  showBuktiPendaftaran(pendaftar);
}

// Client-side instant image compression for slow mobile networks
function handleFileCompress(event, previewId, hiddenInputId) {
  const file = event.target.files[0];
  if (!file) return;

  const previewEl = document.getElementById(previewId);
  if (previewEl) {
    previewEl.style.display = 'block';
    previewEl.textContent = `⏳ Mengompres ${(file.size / 1024 / 1024).toFixed(1)} MB...`;
    previewEl.style.color = '#d97706';
  }

  compressImageFile(file, 1200, 1200, 0.75, (base64Data, origSize, newSize) => {
    document.getElementById(hiddenInputId).value = base64Data;
    if (previewEl) {
      previewEl.style.display = 'block';
      const origMb = (origSize / 1024 / 1024).toFixed(1);
      const newKb = (newSize / 1024).toFixed(0);
      previewEl.textContent = `✓ Siap (${origMb} MB dioptimalkan jadi ${newKb} KB)`;
      previewEl.style.color = '#059669';
    }
  });
}

function shrinkBase64Image(dataUrl, maxDim, quality) {
  return new Promise((resolve) => {
    try {
      const img = new Image();
      img.onload = () => {
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w >= h) { h = Math.round((h * maxDim) / w); w = maxDim; }
          else { w = Math.round((w * maxDim) / h); h = maxDim; }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    } catch (e) {
      resolve(dataUrl);
    }
  });
}

function compressImageFile(file, maxWidth, maxHeight, quality, callback) {
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = function(event) {
    const img = new Image();
    img.src = event.target.result;
    img.onload = function() {
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      const base64 = canvas.toDataURL('image/jpeg', quality);
      const approxBytes = Math.round((base64.length * 3) / 4);
      callback(base64, file.size, approxBytes);
    };
  };
}

function updatePendaftarCount() {
  const badge = document.getElementById('countPendaftarBadge');
  if (badge) badge.textContent = WebState.psbPendaftar.length;
}

// ================= MODAL BROSUR RESMI PSB (UPLOAD FILE, LINK, ATAU DIGITAL) =================
const DEFAULT_STATIC_BROSUR_PONDOK = {
  page1: 'brosur-psb-1.jpg',
  page1Name: 'Brosur-PSB-Sunan-Bonang-2027-2028-Hal-1.jpg',
  page1Type: 'image',
  page2: 'brosur-psb-2.jpg',
  page2Name: 'Brosur-PSB-Sunan-Bonang-2027-2028-Hal-2.jpg',
  page2Type: 'image',
  isDefaultBuiltIn: true
};

function getUploadedBrosurPondokPublic() {
  try {
    const parsed = (typeof window.safeLocalParse === 'function')
      ? window.safeLocalParse('sitahfidz_brosur_pondok', null)
      : JSON.parse(localStorage.getItem('sitahfidz_brosur_pondok') || 'null');
    if (parsed && (parsed.page1 || parsed.page2)) return parsed;
  } catch (e) {}
  return DEFAULT_STATIC_BROSUR_PONDOK;
}

function downloadUploadedBrosurPondok(pageNum) {
  const b = getUploadedBrosurPondokPublic();
  if (!b) return;
  const src = b[`page${pageNum}`];
  if (!src) return;
  const isPdf = (b[`page${pageNum}Type`] === 'pdf') || src.startsWith('data:application/pdf');
  const fname = b[`page${pageNum}Name`] || `Brosur-PSB-Sunan-Bonang-Hal-${pageNum}.${isPdf ? 'pdf' : 'jpg'}`;
  const a = document.createElement('a');
  a.href = src;
  a.download = fname;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function zoomUploadedBrosurPondok(pageNum) {
  const b = getUploadedBrosurPondokPublic();
  if (!b) return;
  const src = b[`page${pageNum}`];
  if (!src) return;
  const modalZoom = document.getElementById('modalBrosurZoom');
  const zoomImg = document.getElementById('zoomBrosurImg');
  const zoomTitle = document.getElementById('zoomBrosurTitle');
  if (modalZoom && zoomImg) {
    zoomImg.src = src;
    if (zoomTitle) zoomTitle.textContent = `Brosur Resmi PSB — Halaman ${pageNum}`;
    modalZoom.style.display = 'flex';
    modalZoom.classList.add('active');
  } else {
    window.open(src, '_blank');
  }
}

function renderPublicBrosurPondokCard() {
  const wrap = document.getElementById('webBrosurPondokUploadedWrap');
  const defaultWrap = document.getElementById('webBrosurDigitalDefaultWrap');
  if (!wrap) return;

  const b = getUploadedBrosurPondokPublic();
  if (!b || (!b.page1 && !b.page2)) {
    wrap.style.display = 'none';
    wrap.innerHTML = '';
    if (defaultWrap) defaultWrap.style.display = 'block';
    return;
  }

  const pages = [];
  if (b.page1) pages.push({ num: 1, src: b.page1, name: b.page1Name || 'Brosur Halaman 1', type: b.page1Type || (b.page1.startsWith('data:application/pdf') ? 'pdf' : 'image') });
  if (b.page2) pages.push({ num: 2, src: b.page2, name: b.page2Name || 'Brosur Halaman 2', type: b.page2Type || (b.page2.startsWith('data:application/pdf') ? 'pdf' : 'image') });

  wrap.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:18px;">
      ${pages.map(pg => {
        if (pg.type === 'pdf') {
          return `
            <div style="background:#f7f5f0; border:1px solid #d6cfc0; border-radius:12px; padding:16px; text-align:center;">
              <div style="font-weight:800; color:#0f4c3a; font-size:14px; margin-bottom:10px;">
                Brosur Resmi PSB — Halaman ${pg.num} (PDF)
              </div>
              <iframe src="${pg.src}" style="width:100%; height:560px; border:1px solid #d6cfc0; border-radius:8px; background:#fff; margin-bottom:10px;"></iframe>
              <button type="button" class="btn btn-primary btn-sm" onclick="downloadUploadedBrosurPondok(${pg.num})" style="font-weight:700;">
                Unduh File Brosur (PDF)
              </button>
            </div>`;
        }
        return `
          <div style="background:#f7f5f0; border:1px solid #d6cfc0; border-radius:12px; padding:14px; text-align:center;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
              <strong style="font-size:13px; color:#0f4c3a;">Brosur Resmi Pondok${pages.length > 1 ? ' — Halaman ' + pg.num : ''}</strong>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <button type="button" class="btn btn-secondary btn-sm" onclick="zoomUploadedBrosurPondok(${pg.num})" style="font-size:11.5px; font-weight:700;">
                  Perbesar Fullscreen
                </button>
                <button type="button" class="btn btn-primary btn-sm" onclick="downloadUploadedBrosurPondok(${pg.num})" style="font-size:11.5px; font-weight:700;">
                  Unduh Brosur
                </button>
              </div>
            </div>
            <img src="${pg.src}" alt="${escapeHtml(pg.name)}" onclick="zoomUploadedBrosurPondok(${pg.num})" style="width:100%; max-width:780px; height:auto; border-radius:8px; cursor:zoom-in; box-shadow:0 4px 16px rgba(0,0,0,0.1); display:block; margin:0 auto;" title="Klik untuk memperbesar brosur">
          </div>`;
      }).join('')}
      <div style="text-align:center; padding-top:4px;">
        <button type="button" class="btn btn-secondary btn-sm" onclick="const el=document.getElementById('webBrosurDigitalDefaultWrap'); if(el){ const show=el.style.display==='none'; el.style.display=show?'block':'none'; this.textContent=show?'Sembunyikan Ringkasan Teks Digital':'Lihat Ringkasan Teks & Rincian Biaya Digital'; }" style="font-size:12px; font-weight:700;">
          Lihat Ringkasan Teks &amp; Rincian Biaya Digital
        </button>
      </div>
    </div>
  `;
  wrap.style.display = 'block';
  if (defaultWrap) defaultWrap.style.display = 'none';
}

function openModalBrosurPSB() {
  const uploaded = getUploadedBrosurPondokPublic();
  const hasCustomUpload = uploaded && !uploaded.isDefaultBuiltIn && (uploaded.page1 || uploaded.page2);
  if (!hasCustomUpload) {
    const rawContent = localStorage.getItem(STORAGE_KEYS.CONTENT);
    if (rawContent) {
      try {
        const parsed = JSON.parse(rawContent);
        if (parsed.linkBrosurCustom && parsed.linkBrosurCustom.trim() !== '') {
          window.open(parsed.linkBrosurCustom.trim(), '_blank');
          return;
        }
      } catch(e) {}
    }
  }

  renderPublicBrosurPondokCard();
  if (typeof syncBrosurDigitalFacilitiesAndSyarat === 'function') {
    syncBrosurDigitalFacilitiesAndSyarat();
  }
  const modal = document.getElementById('modalBrosurPSB');
  if (modal) {
    modal.classList.add('active');
    modal.style.display = 'flex';
  }
}

window.renderPublicBrosurPondokCard = renderPublicBrosurPondokCard;
window.downloadUploadedBrosurPondok = downloadUploadedBrosurPondok;
window.zoomUploadedBrosurPondok = zoomUploadedBrosurPondok;

function closeModalBrosurPSB() {
  const modal = document.getElementById('modalBrosurPSB');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
}

function printBrosurPSB() {
  window.print();
}

function openModalDataPendaftar() {
  renderTabelPendaftar();
  const urlInput = document.getElementById('inputGoogleSheetWebhook');
  if (urlInput) urlInput.value = WebState.settings.googleSheetUrl || '';
  document.getElementById('modalDataPendaftar').classList.add('active');
}

function closeModalDataPendaftar() {
  document.getElementById('modalDataPendaftar').classList.remove('active');
}

function renderTabelPendaftar() {
  const tbody = document.getElementById('tablePendaftarBody');
  if (!tbody) return;
  tbody.innerHTML = '';

  if (WebState.psbPendaftar.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:30px; color:#64748b;">Belum ada calon santri yang mendaftar.</td></tr>`;
    return;
  }

  WebState.psbPendaftar.forEach((p, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${idx + 1}</strong></td>
      <td><code>${escapeHtml(p.noRegistrasi)}</code><div style="font-size:11px; color:#64748b;">${formatTanggalIndo(p.tanggalDaftar)}</div></td>
      <td>
        <strong>${escapeHtml(p.nama)}</strong> ${p.namaPanggilan ? `<span style="color:#64748b; font-size:11.5px;">(${escapeHtml(p.namaPanggilan)})</span>` : ''}
        <div style="font-size:11px; color:#64748b;">
          No. KK: ${escapeHtml(p.noKk || '-')} • NIK: ${escapeHtml(p.nik || '-')} • NISN: ${escapeHtml(p.nisn || '-')} • ${p.jenisKelamin === 'L' ? 'Putra' : 'Putri'}
        </div>
        ${p.tempatLahir ? `<div style="font-size:11px; color:#475569;">TTL: ${escapeHtml(p.tempatLahir)}, ${formatTanggalIndo(p.tanggalLahir)}</div>` : ''}
      </td>
      <td>
        <span class="badge" style="background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd; font-weight:700;">
          🏫 ${escapeHtml(p.sekolahTujuan || p.programPilihan || '-')}
        </span>
        <div style="font-size:11px; margin-top:3px;">
          ${(p.statusDaftarSekolah && p.statusDaftarSekolah.includes('Sudah'))
            ? '<span style="color:#15803d; font-weight:600;">✓ Sudah Daftar Sekolah</span>'
            : '<span style="color:#b45309; font-weight:600;">⏳ Belum Daftar Sekolah</span>'}
        </div>
        ${p.riwayatHafalan ? `<div style="font-size:11px; color:#047857; margin-top:2px;">📖 ${escapeHtml(p.riwayatHafalan)}</div>` : ''}
      </td>
      <td>${escapeHtml(p.asalSekolah || '-')}</td>
      <td>
        <strong>Ayah:</strong> ${escapeHtml(p.namaAyah || p.namaWali)} ${p.pekerjaanAyah ? `<span style="font-size:11px; color:#64748b;">(${escapeHtml(p.pekerjaanAyah)})</span>` : ''}<br>
        ${p.namaIbu ? `<span style="font-size:11.5px;"><strong>Ibu:</strong> ${escapeHtml(p.namaIbu)}</span><br>` : ''}
        <div style="font-size:11px; color:#059669; font-weight:600;">WA: ${escapeHtml(p.noWaWali)}</div>
      </td>
      <td style="white-space:nowrap;">
        <a href="https://api.whatsapp.com/send?phone=${p.noWaWali ? p.noWaWali.replace(/\D/g, '').replace(/^0/, '62') : ''}" target="_blank" class="btn btn-whatsapp btn-sm" style="padding:4px 8px; font-size:11px; display:inline-block; margin-bottom:4px;">
          💬 WA
        </a>
        <button type="button" class="btn btn-outline-danger btn-sm" onclick="hapusPendaftar(${idx})" title="Hapus Data Pendaftar" style="padding:4px 7px; font-size:11px; margin-left:3px; color:#dc2626; border-color:#fca5a5; background:#fff; border-radius:6px; cursor:pointer;">
          🗑️
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function hapusPendaftar(idx) {
  if (idx < 0 || idx >= WebState.psbPendaftar.length) return;
  const p = WebState.psbPendaftar[idx];
  if (confirm(`Apakah Anda yakin ingin menghapus data pendaftaran ananda ${p.nama || ''} (${p.noRegistrasi || ''})?`)) {
    WebState.psbPendaftar.splice(idx, 1);
    saveWebStorage();
    updatePendaftarCount();
    renderTabelPendaftar();
    showToast(`Data pendaftar ${p.nama || ''} berhasil dihapus.`, 'info');
  }
}

function eksporPendaftarExcel() {
  if (typeof XLSX !== 'undefined') {
    const headers = [
      'No', 'No Registrasi', 'Tanggal Daftar', 'Bagian (Putra / Putri)', 'Jenis Kelamin',
      'Nama Lengkap', 'Nama Panggilan', 'No KK', 'NIK', 'NISN',
      'Tempat Lahir', 'Tanggal Lahir', 'Anak Ke', 'Dari Bersaudara',
      'Riwayat Penyakit', 'Asal Sekolah', 'Sekolah Tujuan', 'Status Daftar Sekolah',
      'Riwayat Hafalan', 'Nama Ayah', 'Pekerjaan Ayah', 'Nama Ibu', 'Pekerjaan Ibu',
      'No WA Wali', 'Penghasilan Ortu', 'Alamat Lengkap', 'Status'
    ];
    const mapRows = (arr) => arr.map((p, idx) => [
      idx + 1,
      p.noRegistrasi || '',
      p.tanggalDaftar || '',
      p.jenisKelamin === 'P' ? 'Putri' : 'Putra',
      p.jenisKelamin === 'P' ? 'Perempuan' : 'Laki-laki',
      p.nama || '',
      p.namaPanggilan || '',
      p.noKk || '',
      p.nik || '',
      p.nisn || '',
      p.tempatLahir || '',
      p.tanggalLahir || '',
      p.anakKe || '',
      p.jumlahSaudara || '',
      p.riwayatPenyakit || '',
      p.asalSekolah || '',
      p.sekolahTujuan || p.programPilihan || '',
      p.statusDaftarSekolah || 'Belum Mendaftar',
      p.riwayatHafalan || '',
      p.namaAyah || p.namaWali || '',
      p.pekerjaanAyah || '',
      p.namaIbu || '',
      p.pekerjaanIbu || '',
      p.noWaWali || '',
      p.penghasilan || '',
      p.alamat || '',
      p.status || ''
    ]);

    const colWidths = [
      { wch: 5 }, { wch: 18 }, { wch: 14 }, { wch: 18 }, { wch: 14 },
      { wch: 25 }, { wch: 15 }, { wch: 18 }, { wch: 18 }, { wch: 15 },
      { wch: 18 }, { wch: 14 }, { wch: 10 }, { wch: 14 },
      { wch: 20 }, { wch: 25 }, { wch: 22 }, { wch: 22 },
      { wch: 20 }, { wch: 22 }, { wch: 18 }, { wch: 22 }, { wch: 18 },
      { wch: 16 }, { wch: 20 }, { wch: 35 }, { wch: 14 }
    ];

    const makeSheet = (arr) => {
      const ws = XLSX.utils.aoa_to_sheet([headers, ...mapRows(arr)]);
      ws['!cols'] = colWidths;
      ws['!autofilter'] = { ref: `A1:${XLSX.utils.encode_col(headers.length - 1)}${Math.max(1, arr.length + 1)}` };
      return ws;
    };

    const putraList = WebState.psbPendaftar.filter(p => (p.jenisKelamin || 'L') === 'L');
    const putriList = WebState.psbPendaftar.filter(p => p.jenisKelamin === 'P');

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, makeSheet(WebState.psbPendaftar), "Semua Pendaftar");
    XLSX.utils.book_append_sheet(wb, makeSheet(putraList), "Santri Putra");
    XLSX.utils.book_append_sheet(wb, makeSheet(putriList), "Santri Putri");
    const filename = `Data_Pendaftar_PSB_Pesantren_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, filename);
    showToast("Alhamdulillah! Data pendaftar (Semua, Putra & Putri) berhasil diunduh ke Excel (.xlsx)!", "success");
    return;
  }

  // Fallback ke CSV jika XLSX belum terload
  eksporPendaftarCSV();
}

function eksporPendaftarCSV() {
  let csv = 'No_Registrasi,Tanggal_Daftar,Bagian,Jenis_Kelamin,Nama_Lengkap,Nama_Panggilan,No_KK,NIK,NISN,Tempat_Lahir,Tanggal_Lahir,Anak_Ke,Dari_Bersaudara,Riwayat_Penyakit,Asal_Sekolah,Sekolah_Tujuan,Status_Daftar_Sekolah,Riwayat_Hafalan,Nama_Ayah,Pekerjaan_Ayah,Nama_Ibu,Pekerjaan_Ibu,No_WA_Wali,Penghasilan_Ortu,Alamat_Lengkap,Status\n';
  WebState.psbPendaftar.forEach(p => {
    const bagian = p.jenisKelamin === 'P' ? 'Putri' : 'Putra';
    const jkText = p.jenisKelamin === 'P' ? 'Perempuan' : 'Laki-laki';
    csv += `"${p.noRegistrasi}","${p.tanggalDaftar}","${bagian}","${jkText}","${(p.nama || '').replace(/"/g, '""')}","${(p.namaPanggilan || '').replace(/"/g, '""')}","${p.noKk || ''}","${p.nik || ''}","${p.nisn || ''}","${(p.tempatLahir || '').replace(/"/g, '""')}","${p.tanggalLahir || ''}","${p.anakKe || ''}","${p.jumlahSaudara || ''}","${(p.riwayatPenyakit || '').replace(/"/g, '""')}","${(p.asalSekolah || '').replace(/"/g, '""')}","${p.sekolahTujuan || p.programPilihan || ''}","${p.statusDaftarSekolah || 'Belum Mendaftar'}","${(p.riwayatHafalan || '').replace(/"/g, '""')}","${(p.namaAyah || p.namaWali || '').replace(/"/g, '""')}","${(p.pekerjaanAyah || '').replace(/"/g, '""')}","${(p.namaIbu || '').replace(/"/g, '""')}","${(p.pekerjaanIbu || '').replace(/"/g, '""')}","${p.noWaWali}","${p.penghasilan || ''}","${(p.alamat || '').replace(/"/g, '""')}","${p.status}"\n`;
  });
  downloadBlob(csv, `Data_Pendaftar_PSB_Pesantren_${new Date().toISOString().split('T')[0]}.csv`, 'text/csv;charset=utf-8;');
  showToast("Data pendaftar lengkap berhasil diunduh ke format Excel (CSV)!", "success");
}

function simpanGoogleSheetWebhook() {
  const url = document.getElementById('inputGoogleSheetWebhook').value.trim();
  WebState.settings.googleSheetUrl = url;
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(WebState.settings));
  if (typeof pushLocalToCloud === 'function') {
    pushLocalToCloud(true);
  }
  showToast("Pengaturan integrasi Google Sheets berhasil disimpan!", "success");
}

function downloadBlob(content, filename, contentType) {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

let lastSubmittedPsbData = null;
let lastSubmittedPsbWaMessage = '';

function buildPsbResumeWaText(p) {
  const pondokName = (WebState.settings && WebState.settings.namaPondok) || "Asrama Tahfidz Sunan Bonang Denanyar";
  const isPutri = p.jenisKelamin === 'P';
  const ttl = [p.tempatLahir || '', p.tanggalLahir ? formatTanggalIndo(p.tanggalLahir) : ''].filter(Boolean).join(', ') || '-';
  const alamatFull = [p.alamat || '', p.kodePos ? `Kode Pos ${p.kodePos}` : ''].filter(Boolean).join(', ') || '-';
  const sekolahFull = [p.sekolahTujuan || p.programPilihan || '-', p.kelasTujuan ? `(${p.kelasTujuan})` : ''].filter(Boolean).join(' ');
  const waliUtama = [p.namaAyah ? `Ayah: ${p.namaAyah}` : '', p.namaIbu ? `Ibu: ${p.namaIbu}` : '', p.namaWaliLain ? `Wali: ${p.namaWaliLain}` : ''].filter(Boolean).join(' / ') || (p.namaWali || '-');

  return `*KONFIRMASI & RESUME PENDAFTARAN SANTRI BARU (PSB)*\n` +
    `*${pondokName}*\n` +
    `Tahun Ajaran 2027/2028\n` +
    `────────────────────\n` +
    `Assalamu'alaikum Wr. Wb. Panitia PSB ${isPutri ? 'Putri' : 'Putra'},\n` +
    `Saya mengonfirmasi bahwa saya telah mengisi formulir pendaftaran online melalui website resmi pondok dengan rincian berikut:\n\n` +
    `*No. Registrasi:* ${p.noRegistrasi}\n` +
    `*Tanggal Daftar:* ${formatTanggalIndo(p.tanggalDaftar)}\n` +
    `*Nama Calon Santri:* ${p.nama}${p.namaPanggilan ? ` (${p.namaPanggilan})` : ''}\n` +
    `*Bagian / JK:* ${isPutri ? 'Perempuan (Santri Putri)' : 'Laki-laki (Santri Putra)'}\n` +
    `*Tempat, Tgl Lahir:* ${ttl}\n` +
    `*No. KK:* ${p.noKk || '-'}\n` +
    `*NIK Santri:* ${p.nik || '-'}\n` +
    `*NISN:* ${p.nisn || '-'}\n` +
    `*Alamat Lengkap:* ${alamatFull}\n` +
    `*Asal Sekolah:* ${p.asalSekolah || '-'}\n` +
    `*Sekolah Formal Tujuan:* ${sekolahFull}\n` +
    `*Status Daftar Sekolah:* ${p.statusDaftarSekolah || 'Belum Mendaftar'}\n` +
    `*Riwayat Hafalan:* ${p.riwayatHafalan || '-'}\n` +
    `*Orang Tua / Wali:* ${waliUtama}\n` +
    `*No. WA Aktif:* ${p.noWaWali || '-'}\n` +
    `*Berkas Dokumen:* ${p.adaBerkas ? 'Sudah diunggah di formulir online' : 'Menyusul'}\n` +
    `────────────────────\n` +
    `Mohon konfirmasi penerimaan data serta arahan langkah selanjutnya. Terima kasih. Wassalamu'alaikum Wr. Wb.`;
}

function showBuktiPendaftaran(p) {
  lastSubmittedPsbData = p;
  const isPutri = p.jenisKelamin === 'P';
  const ttl = [p.tempatLahir || '', p.tanggalLahir ? formatTanggalIndo(p.tanggalLahir) : ''].filter(Boolean).join(', ') || '-';
  const alamatFull = [p.alamat || '', p.kodePos ? `(${p.kodePos})` : ''].filter(Boolean).join(' ') || '-';
  const sekolahFull = [p.sekolahTujuan || p.programPilihan || '-', p.kelasTujuan ? `• ${p.kelasTujuan}` : ''].filter(Boolean).join(' ');

  const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setTxt('buktiRegNo', p.noRegistrasi);
  setTxt('buktiNama', p.nama + (p.namaPanggilan ? ` (${p.namaPanggilan})` : ''));
  setTxt('buktiJK', isPutri ? 'Perempuan (Santri Putri)' : 'Laki-laki (Santri Putra)');
  setTxt('buktiTTL', ttl);
  setTxt('buktiNoKK', p.noKk || '-');
  setTxt('buktiNIK', p.nik || '-');
  setTxt('buktiNISN', p.nisn || '-');
  setTxt('buktiAlamat', alamatFull);
  setTxt('buktiAsalSekolah', p.asalSekolah || '-');
  setTxt('buktiSekolah', sekolahFull);
  setTxt('buktiHafalan', p.riwayatHafalan || '-');
  setTxt('buktiWali', `${p.namaAyah || p.namaIbu || p.namaWali || '-'} (${p.noWaWali || '-'})`);
  setTxt('buktiTgl', formatTanggalIndo(p.tanggalDaftar));
  setTxt('buktiBerkas', p.adaBerkas ? '5 Berkas Terunggah ke Sistem' : 'Belum Lengkap');

  const elStatusSekolah = document.getElementById('buktiStatusSekolah');
  if (elStatusSekolah) {
    elStatusSekolah.textContent = p.statusDaftarSekolah || 'Belum Mendaftar';
    elStatusSekolah.style.color = (p.statusDaftarSekolah && p.statusDaftarSekolah.includes('Sudah')) ? '#15803d' : '#b45309';
  }

  // Otomatis arahkan ke WA Panitia Putra atau Putri sesuai Jenis Kelamin pendaftar
  const waPutraRaw = (WebState.settings && WebState.settings.noKontakPondok) || "0856-6808-0888";
  const waPutriRaw = (WebState.settings && WebState.settings.noKontakPutri) || "0812-3335-5441";
  const targetWaRaw = isPutri ? waPutriRaw : waPutraRaw;
  const targetLabel = isPutri ? 'WhatsApp Panitia Putri' : 'WhatsApp Panitia Putra';
  let cleanWa = String(targetWaRaw).replace(/\D/g, '');
  if (cleanWa.startsWith('0')) cleanWa = '62' + cleanWa.substring(1);

  const pesan = buildPsbResumeWaText(p);
  lastSubmittedPsbWaMessage = pesan;

  const instrEl = document.getElementById('buktiWaInstructionText');
  if (instrEl) {
    instrEl.innerHTML = `Klik tombol hijau di bawah untuk mengirim <strong>Konfirmasi &amp; Resume Pendaftaran</strong> langsung ke <strong>${targetLabel} (${escapeHtml(targetWaRaw)})</strong>. Anda juga dapat mengunduh <strong>Gambar Resume (.PNG)</strong> untuk dilampirkan di chat WhatsApp.`;
  }

  const btnWa = document.getElementById('btnKonfirmasiWa');
  if (btnWa) {
    btnWa.textContent = `Kirim Konfirmasi & Resume ke ${targetLabel} (${targetWaRaw})`;
    btnWa.onclick = function() {
      window.open(`https://api.whatsapp.com/send?phone=${cleanWa}&text=${encodeURIComponent(pesan)}`, '_blank');
    };
  }

  document.getElementById('modalBuktiPSB').classList.add('active');
  document.getElementById('formPSB').reset();
  // Bersihkan juga sisa base64, preview berkas, dan highlight tombol gender setelah submit
  ['base64FotoSantri', 'base64FotoKK', 'base64FotoKTP', 'base64FotoKtpIbu', 'base64FotoAkta'].forEach(hid => {
    const el = document.getElementById(hid);
    if (el) el.value = '';
  });
  ['previewFotoSantri', 'previewFotoKK', 'previewFotoKTP', 'previewFotoKtpIbu', 'previewFotoAkta'].forEach(pid => {
    const el = document.getElementById(pid);
    if (el) el.style.display = 'none';
  });
  ['psbFotoSantri', 'psbFotoKK', 'psbFotoKTP', 'psbFotoKtpIbu', 'psbFotoAkta'].forEach(fid => {
    const el = document.getElementById(fid);
    if (el) el.setAttribute('required', 'required');
  });
  if (typeof selectPsbGender === 'function') selectPsbGender('');
}

function salinResumePendaftaranTeks() {
  if (!lastSubmittedPsbWaMessage) return;
  const done = () => {
    if (typeof showToast === 'function') showToast("Teks resume pendaftaran berhasil disalin! Siap ditempel di WhatsApp.", "success");
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(lastSubmittedPsbWaMessage).then(done).catch(() => {
      prompt("Salin teks resume pendaftaran berikut:", lastSubmittedPsbWaMessage);
    });
  } else {
    prompt("Salin teks resume pendaftaran berikut:", lastSubmittedPsbWaMessage);
  }
}
window.salinResumePendaftaranTeks = salinResumePendaftaranTeks;

function downloadResumePendaftaranPng() {
  const p = lastSubmittedPsbData;
  if (!p) return;
  try {
    const W = 900;
    const H = 1140;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Background ivory paper
    ctx.fillStyle = '#f7f5f0';
    ctx.fillRect(0, 0, W, H);

    // Outer border card
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#c8d6cc';
    ctx.lineWidth = 2;
    ctx.fillRect(36, 36, W - 72, H - 72);
    ctx.strokeRect(36, 36, W - 72, H - 72);

    // Top deep emerald header band
    const grad = ctx.createLinearGradient(36, 36, W - 36, 210);
    grad.addColorStop(0, '#0a3629');
    grad.addColorStop(1, '#0f4c3a');
    ctx.fillStyle = grad;
    ctx.fillRect(36, 36, W - 72, 168);

    // Gold accent stripe
    ctx.fillStyle = '#b8893a';
    ctx.fillRect(36, 204, W - 72, 6);

    // Header text
    const pondokName = ((WebState.settings && WebState.settings.namaPondok) || "ASRAMA TAHFIDZ SUNAN BONANG").toUpperCase();
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 17px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText("RESUME BUKTI PENDAFTARAN SANTRI BARU (PSB 2027/2028)", W / 2, 86);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(pondokName, W / 2, 128);

    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = '500 16px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText("Yayasan PP. Mamba'ul Ma'arif Denanyar, Jombang", W / 2, 160);

    // Registration Number Pill Box
    ctx.fillStyle = '#edf5f0';
    ctx.strokeStyle = '#9ec4b0';
    ctx.lineWidth = 2;
    ctx.fillRect(80, 236, W - 160, 86);
    ctx.strokeRect(80, 236, W - 160, 86);

    ctx.fillStyle = '#0f4c3a';
    ctx.font = 'bold 14px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText("NOMOR REGISTRASI PENDAFTARAN", W / 2, 264);

    ctx.fillStyle = '#0a3629';
    ctx.font = 'bold 34px monospace';
    ctx.fillText(p.noRegistrasi || '-', W / 2, 304);

    // Helper wrap text
    const drawRow = (y, label, value) => {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#505752';
      ctx.font = 'bold 16px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText(label, 80, y);

      ctx.fillStyle = '#141917';
      ctx.font = '600 16px "Plus Jakarta Sans", Arial, sans-serif';
      const maxWidth = W - 360;
      const words = String(value || '-').split(/\s+/);
      let line = '';
      let curY = y;
      for (let i = 0; i < words.length; i++) {
        const test = line ? (line + ' ' + words[i]) : words[i];
        if (ctx.measureText(test).width > maxWidth && line) {
          ctx.fillText(line, 305, curY);
          line = words[i];
          curY += 23;
        } else {
          line = test;
        }
      }
      if (line) ctx.fillText(line, 305, curY);

      // Subtle divider
      ctx.strokeStyle = '#e7ece8';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(80, curY + 14);
      ctx.lineTo(W - 80, curY + 14);
      ctx.stroke();

      return curY + 40;
    };

    const isPutri = p.jenisKelamin === 'P';
    const ttl = [p.tempatLahir || '', p.tanggalLahir ? formatTanggalIndo(p.tanggalLahir) : ''].filter(Boolean).join(', ') || '-';
    const alamatFull = [p.alamat || '', p.kodePos ? `Kode Pos ${p.kodePos}` : ''].filter(Boolean).join(', ') || '-';
    const sekolahFull = [p.sekolahTujuan || p.programPilihan || '-', p.kelasTujuan ? `(${p.kelasTujuan})` : ''].filter(Boolean).join(' ');
    const waliText = [p.namaAyah ? `Ayah: ${p.namaAyah}` : '', p.namaIbu ? `Ibu: ${p.namaIbu}` : ''].filter(Boolean).join(' • ') || (p.namaWali || '-');

    let y = 368;
    y = drawRow(y, "Tanggal Daftar", formatTanggalIndo(p.tanggalDaftar));
    y = drawRow(y, "Nama Calon Santri", p.nama + (p.namaPanggilan ? ` (${p.namaPanggilan})` : ''));
    y = drawRow(y, "Bagian / Gender", isPutri ? "Perempuan (Santri Putri)" : "Laki-laki (Santri Putra)");
    y = drawRow(y, "Tempat, Tgl Lahir", ttl);
    y = drawRow(y, "No. KK / NIK", `${p.noKk || '-'}  /  ${p.nik || '-'}`);
    y = drawRow(y, "NISN", p.nisn || '-');
    y = drawRow(y, "Alamat Lengkap", alamatFull);
    y = drawRow(y, "Asal Sekolah", p.asalSekolah || '-');
    y = drawRow(y, "Sekolah Tujuan", sekolahFull);
    y = drawRow(y, "Status Sekolah", p.statusDaftarSekolah || 'Belum Mendaftar');
    y = drawRow(y, "Riwayat Hafalan", p.riwayatHafalan || '-');
    y = drawRow(y, "Orang Tua / Wali", waliText);
    y = drawRow(y, "No. WA Aktif", p.noWaWali || '-');
    y = drawRow(y, "Status Berkas", p.adaBerkas ? "5 Berkas Terunggah ke Sistem" : "Menyusul");

    // Footer note
    const waTarget = isPutri
      ? `Panitia Putri: ${(WebState.settings && WebState.settings.noKontakPutri) || '0812-3335-5441'}`
      : `Panitia Putra: ${(WebState.settings && WebState.settings.noKontakPondok) || '0856-6808-0888'}`;
    ctx.fillStyle = '#0f4c3a';
    ctx.font = 'bold 15px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Simpan & kirim bukti ini untuk konfirmasi ke WhatsApp ${waTarget}`, W / 2, H - 72);

    const a = document.createElement('a');
    const cleanName = String(p.nama || 'Santri').replace(/[^a-zA-Z0-9]/g, '_');
    a.href = canvas.toDataURL('image/png');
    a.download = `Resume_PSB_${p.noRegistrasi || 'Baru'}_${cleanName}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    if (typeof showToast === 'function') {
      showToast("Gambar Resume Pendaftaran (.PNG) berhasil diunduh! Siap dikirim ke WA Panitia.", "success");
    }
  } catch (err) {
    console.warn('Resume PNG error:', err);
    if (typeof showToast === 'function') showToast("Gagal membuat gambar resume. Gunakan tombol Salin Teks Resume.", "warning");
  }
}
window.downloadResumePendaftaranPng = downloadResumePendaftaranPng;

function closeModalBuktiPSB() {
  document.getElementById('modalBuktiPSB').classList.remove('active');
}

// ================= PSB 2-PANEL SWITCHER =================
function switchPsbPanel(panelName) {
  const formPanel = document.getElementById('psbPanelForm');
  const infoPanel = document.getElementById('psbPanelInfo');
  const btnForm = document.getElementById('psbTabBtnForm');
  const btnInfo = document.getElementById('psbTabBtnInfo');

  if (panelName === 'info') {
    if (formPanel) {
      formPanel.classList.remove('active');
      formPanel.style.display = 'none';
    }
    if (infoPanel) {
      infoPanel.classList.add('active');
      infoPanel.style.display = 'block';
      infoPanel.querySelectorAll('.reveal-on-scroll:not(.is-revealed)').forEach(el => el.classList.add('is-revealed'));
    }
    if (btnForm) btnForm.classList.remove('active');
    if (btnInfo) btnInfo.classList.add('active');
  } else {
    // Default to 'form'
    if (infoPanel) {
      infoPanel.classList.remove('active');
      infoPanel.style.display = 'none';
    }
    if (formPanel) {
      formPanel.classList.add('active');
      formPanel.style.display = 'block';
      formPanel.querySelectorAll('.reveal-on-scroll:not(.is-revealed)').forEach(el => el.classList.add('is-revealed'));
    }
    if (btnInfo) btnInfo.classList.remove('active');
    if (btnForm) btnForm.classList.add('active');
  }

  // Smooth scroll to top of PSB section if clicked from lower section
  const psbSection = document.getElementById('psb');
  if (psbSection) {
    const yOffset = -70;
    const y = psbSection.getBoundingClientRect().top + window.pageYOffset + yOffset;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }
}

function navigateToPsb(panelName = 'form') {
  if (typeof navigateToView === 'function') {
    navigateToView('psb');
  }
  switchPsbPanel(panelName);
}

window.switchPsbPanel = switchPsbPanel;
window.navigateToPsb = navigateToPsb;

// Search Santri from Home (Portal Quick Check by NIS or Name)
function handleCekSantriHome(e) {
  e.preventDefault();
  const val = document.getElementById('inputCekSantriHome').value.trim();
  if (val) {
    window.location.href = `portal-wali.html?q=${encodeURIComponent(val)}`;
  }
}

// ================= HELPERS =================
function formatTanggalIndo(dateStr) {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const bulan = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  return `${parseInt(parts[2], 10)} ${bulan[parseInt(parts[1], 10) - 1]} ${parts[0]}`;
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function showToast(message, type = 'success') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>✅</span><span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 300);
  }, 3500);
}

// ================= SCROLL-TRIGGERED REVEAL OBSERVER =================
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal-on-scroll:not(.is-revealed)');
  if (!elements || elements.length === 0) return;

  if (!('IntersectionObserver' in window)) {
    elements.forEach(el => el.classList.add('is-revealed'));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        obs.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.05,
    rootMargin: '0px 0px 40px 0px'
  });

  const vh = window.innerHeight || document.documentElement.clientHeight;
  let inViewStaggerCount = 0;

  elements.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.bottom < 0) {
      // Posisi sudah di atas viewport (misal saat reload pada posisi tengah halaman)
      el.classList.add('is-revealed');
    } else if (rect.top < vh) {
      // Sedang ada di layar saat halaman pertama kali dibuka (pas muncul)
      // Berikan animasi cascading halus bertahap
      const delay = Math.min(60 + (inViewStaggerCount * 65), 500);
      inViewStaggerCount++;
      setTimeout(() => {
        el.classList.add('is-revealed');
      }, delay);
    } else {
      // Di bawah layar: amati dan munculkan secara mulus ketika di-scroll ke area pandang
      observer.observe(el);
    }
  });

  // Backup scroll checker (passive) agar semua widget responsif saat di-scroll
  if (!window._revealScrollBound) {
    window._revealScrollBound = true;
    let scrollTicker = null;
    window.addEventListener('scroll', () => {
      if (scrollTicker) return;
      scrollTicker = setTimeout(() => {
        scrollTicker = null;
        const currentVh = window.innerHeight || document.documentElement.clientHeight;
        const unrevealed = document.querySelectorAll('.reveal-on-scroll:not(.is-revealed)');
        unrevealed.forEach(item => {
          const r = item.getBoundingClientRect();
          if (r.top <= currentVh - 15 && r.bottom >= 0) {
            item.classList.add('is-revealed');
            try { observer.unobserve(item); } catch (e) {}
          }
        });
      }, 50);
    }, { passive: true });
  }
}

// ================= REAL-TIME HERO STATS (SANTRI & ALUMNI) =================
function getRealSantriCount() {
  try {
    const list = (typeof safeLocalParse === 'function')
      ? safeLocalParse('sitahfidz_santri', null)
      : JSON.parse(localStorage.getItem('sitahfidz_santri') || 'null');
    if (Array.isArray(list) && list.length > 0) {
      const deleted = (typeof getDeletedSantriIds === 'function') ? getDeletedSantriIds() : [];
      const valid = list.filter(s => s && s.id && !deleted.includes(s.id));
      if (valid.length > 0) return valid.length;
    }
  } catch (e) {}
  if (typeof SAMPLE_SANTRI !== 'undefined' && Array.isArray(SAMPLE_SANTRI) && SAMPLE_SANTRI.length > 0) {
    return SAMPLE_SANTRI.length;
  }
  return 200; // Baseline total santri riil di pondok
}

function getRealUstadzCount() {
  const canonicalKey = (raw) => {
    const cleaned = String(raw || '')
      .toLowerCase()
      .replace(/kelas\s+[a-e][0-9]*/gi, ' ')
      .replace(/\b(halaqah|pasca|tahfidz|binnadzor|putra|putri|ust\.?|ustadz|ustadzah|ustdzh\.?|kh\.?|h\.?|hj\.?|m\.?|lc\.?|m\.ag\.?|m\.pd\.?|m\.si\.?|al-?hafidz)\b/gi, ' ')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleaned) return '';
    const tokens = cleaned.split(' ').filter(w => w.length >= 2);
    // Ambil maks 2 kata pertama yang bermakna agar "Fatih Bagus" & "Fatih Bagus Aslamuddin" terhitung 1 orang
    return tokens.slice(0, 2).join(' ');
  };

  try {
    const ustList = (typeof safeLocalParse === 'function')
      ? safeLocalParse('sitahfidz_ustadz', [])
      : JSON.parse(localStorage.getItem('sitahfidz_ustadz') || '[]');
    if (Array.isArray(ustList) && ustList.length > 0) {
      const uniquePeople = new Set();
      ustList.forEach(u => {
        if (!u) return;
        const k = canonicalKey(u.nama || u.halaqah || '');
        if (k) uniquePeople.add(k);
      });
      if (uniquePeople.size > 0) return uniquePeople.size;
    }

    const st = (WebState && WebState.settings)
      || (typeof safeLocalParse === 'function' ? safeLocalParse('sitahfidz_settings', {}) : {});
    const allHalaqah = [
      ...(st.daftarKelasBinnadzor || []),
      ...(st.daftarHalaqahTahfidz || []),
      ...(st.daftarHalaqahPascaTahfidz || []),
      ...(st.daftarKelasBinnadzorPutri || []),
      ...(st.daftarHalaqahTahfidzPutri || []),
      ...(st.daftarHalaqahPascaTahfidzPutri || [])
    ];
    if (allHalaqah.length > 0) {
      const uniquePeople = new Set();
      allHalaqah.forEach(h => {
        const k = canonicalKey(h);
        if (k) uniquePeople.add(k);
      });
      if (uniquePeople.size > 0) return uniquePeople.size;
    }
  } catch (e) {}
  return 29;
}

function getRealAlumniCount() {
  try {
    if (Array.isArray(WebState.alumni) && WebState.alumni.length > 0) {
      return WebState.alumni.length;
    }
    const raw = localStorage.getItem(STORAGE_KEYS.ALUMNI);
    if (raw) {
      const list = JSON.parse(raw);
      if (Array.isArray(list)) {
        const valid = list.filter(a => a && a.id && !String(a.id).startsWith('alm-00'));
        return valid.length;
      }
    }
  } catch (e) {}
  return 0;
}

let _serverPublicStatsCache = null;

async function fetchServerPublicStats() {
  if (typeof window === 'undefined' || !window.location.protocol.startsWith('http')) return;
  try {
    const res = await fetch('/api/public-stats');
    if (!res.ok) return;
    const data = await res.json();
    if (data && data.ok && (data.santriCount > 0 || data.ustadzCount > 0)) {
      _serverPublicStatsCache = data;
      updateHeroStats();
    }
  } catch (e) {}
}

function updateHeroStats() {
  const santriCount = (_serverPublicStatsCache && _serverPublicStatsCache.santriCount > 0)
    ? _serverPublicStatsCache.santriCount
    : getRealSantriCount();
  const ustadzCount = (_serverPublicStatsCache && _serverPublicStatsCache.ustadzCount > 0)
    ? _serverPublicStatsCache.ustadzCount
    : getRealUstadzCount();
  const alumniCount = getRealAlumniCount();

  const elSantri = document.getElementById('heroStatSantri');
  if (elSantri) {
    elSantri.textContent = `${santriCount}+`;
    elSantri.setAttribute('data-target', santriCount);
    elSantri.setAttribute('data-suffix', '+');
  }

  const elUstadz = document.getElementById('heroStatUstadz');
  if (elUstadz) {
    elUstadz.textContent = `${ustadzCount}+`;
    elUstadz.setAttribute('data-target', ustadzCount);
    elUstadz.setAttribute('data-suffix', '+');
  }

  const itemAlumni = document.getElementById('heroStatItemAlumni');
  const elAlumni = document.getElementById('heroStatAlumni');
  if (itemAlumni) {
    if (alumniCount > 0) {
      itemAlumni.style.display = '';
      if (elAlumni) {
        elAlumni.textContent = `${alumniCount}+`;
        elAlumni.setAttribute('data-target', alumniCount);
        elAlumni.setAttribute('data-suffix', '+');
      }
    } else {
      // Jika data alumni belum ada (0), jangan tampilkan dulu
      itemAlumni.style.display = 'none';
    }
  }
}
window.updateHeroStats = updateHeroStats;

// ================= ANIMATED STAT COUNTERS =================
function initStatCounters() {
  updateHeroStats();
  fetchServerPublicStats();

  const countUp = (el, target, suffix = '') => {
    const duration = 1200;
    const startTime = performance.now();
    const update = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutCubic
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(ease * target);
      el.textContent = `${current}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = `${target}${suffix}`;
      }
    };
    requestAnimationFrame(update);
  };

  let animated = false;
  const triggerCounter = () => {
    if (animated) return;
    animated = true;

    const statItems = document.querySelectorAll('.hero-stat-item');
    statItems.forEach(item => {
      // Lewati jika item disembunyikan (misal data alumni jika masih 0)
      if (item.style.display === 'none' || window.getComputedStyle(item).display === 'none') {
        return;
      }
      const h3 = item.querySelector('h3');
      if (!h3) return;

      if (h3.hasAttribute('data-target')) {
        const target = parseInt(h3.getAttribute('data-target'), 10) || 0;
        const suffix = h3.getAttribute('data-suffix') || '';
        countUp(h3, target, suffix);
      } else {
        const text = h3.textContent.trim();
        const match = text.match(/^(\d+)(.*)$/);
        if (match) {
          const target = parseInt(match[1], 10);
          const suffix = match[2];
          countUp(h3, target, suffix);
        }
      }
    });
  };

  const statsWrap = document.querySelector('.hero-stats');
  if (statsWrap) {
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          triggerCounter();
          obs.disconnect();
        }
      }, { threshold: 0.15 });
      obs.observe(statsWrap);
    } else {
      setTimeout(triggerCounter, 300);
    }
  }
}

// ================= INTERACTIVE CLICK PHYSICS FOR CARDS =================
function initInteractiveCardClicks() {
  const selectors = '.facility-card, .program-card, .school-card, .hero-feature-box, .hero-stat-item, .psb-alur-syarat-card, .psb-info-card, .psb-step-item, .article-card, .social-badge-btn, .photo-card-tilt, .photo-showcase-widget, .about-bento-card, .pancajiwa-pill';
  document.querySelectorAll(selectors).forEach(card => {
    if (card.dataset.hasClickBounce) return;
    card.dataset.hasClickBounce = 'true';
    card.addEventListener('click', (e) => {
      // Don't trigger if clicked on an input, button, or link directly
      if (e.target.closest('input, textarea, select, a, button')) return;
      card.classList.remove('widget-click-active');
      void card.offsetWidth; // trigger reflow
      card.classList.add('widget-click-active');
      setTimeout(() => card.classList.remove('widget-click-active'), 450);
    });
  });
}

// ================= PORTAL VIEW ROUTER & SIMPLE DISPLAY MODE =================
let isPortalSimpleMode = true; // Default: Mode Simpel (Fokus Banner Utama)

function initPortalViewRouting() {
  const stored = localStorage.getItem('sitahfidz_portal_mode');
  isPortalSimpleMode = stored !== null ? stored === 'simple' : true;

  if (isPortalSimpleMode) {
    document.body.classList.add('portal-mode-simple');
  } else {
    document.body.classList.remove('portal-mode-simple');
  }
  updateToggleModeButton();

  // Initial Hash check
  const rawHash = (window.location.hash || '').replace('#', '').trim();
  const validViews = ['beranda', 'profil', 'program', 'ekstrakurikuler', 'sekolah-formal', 'alumni', 'psb', 'artikel', 'galeri', 'kontak'];
  if (rawHash && validViews.includes(rawHash)) {
    navigateToView(rawHash, false);
  } else {
    navigateToView('beranda', false);
  }

  // Handle browser Back / Forward buttons
  window.addEventListener('hashchange', () => {
    const curHash = (window.location.hash || '').replace('#', '').trim();
    if (curHash && validViews.includes(curHash)) {
      navigateToView(curHash, false);
    } else {
      navigateToView('beranda', false);
    }
  });

  window.addEventListener('resize', () => {
    updateToggleModeButton();
  });
}

function updateToggleModeButton() {
  document.querySelectorAll('.btn-mode-toggle').forEach(btn => {
    const isMobile = btn.closest('.mobile-actions-bar') || window.innerWidth <= 768;
    if (isPortalSimpleMode) {
      btn.innerHTML = isMobile ? '<span>Simpel</span>' : '<span>Mode Simpel</span>';
      btn.className = 'btn btn-gold btn-sm btn-mode-toggle';
      btn.title = 'Sedang aktif: Mode Simpel (Fokus Beranda). Klik untuk Mode Gulir Penuh.';
    } else {
      btn.innerHTML = isMobile ? '<span>Penuh</span>' : '<span>Mode Gulir Penuh</span>';
      btn.className = 'btn btn-secondary btn-sm btn-mode-toggle';
      btn.title = 'Sedang aktif: Mode Gulir Penuh. Klik untuk kembali ke Mode Simpel.';
    }
  });
}

function togglePortalDisplayMode() {
  isPortalSimpleMode = !isPortalSimpleMode;
  localStorage.setItem('sitahfidz_portal_mode', isPortalSimpleMode ? 'simple' : 'full');

  if (isPortalSimpleMode) {
    document.body.classList.add('portal-mode-simple');
    showToast("Beralih ke Mode Simpel: Halaman fokus ke banner & ringkasan cepat.", "info");
    navigateToView('beranda', true);
  } else {
    document.body.classList.remove('portal-mode-simple');
    document.querySelectorAll('.reveal-on-scroll:not(.is-revealed)').forEach(el => el.classList.add('is-revealed'));
    showToast("Beralih ke Mode Gulir Penuh: Seluruh halaman terbuka dalam satu guliran.", "info");
  }
  updateToggleModeButton();
}

function navigateToView(viewId, updateHistory = true) {
  const validViews = ['beranda', 'profil', 'program', 'ekstrakurikuler', 'sekolah-formal', 'alumni', 'psb', 'artikel', 'galeri', 'kontak'];
  if (!validViews.includes(viewId)) viewId = 'beranda';

  if (updateHistory) {
    if (viewId === 'beranda') {
      history.pushState(null, null, window.location.pathname);
    } else {
      window.location.hash = viewId;
    }
  }

  // Update active state in navbar
  document.querySelectorAll('.nav-menu .nav-link').forEach(link => {
    const href = link.getAttribute('href')?.replace('#', '');
    if (href === viewId) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Update active state in mobile horizontal chips bar
  document.querySelectorAll('.mobile-chip').forEach(chip => {
    const href = chip.getAttribute('href')?.replace('#', '');
    if (href === viewId) {
      chip.classList.add('active');
      chip.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    } else {
      chip.classList.remove('active');
    }
  });

  if (!isPortalSimpleMode) {
    // Full scroll mode: smooth scroll to element
    const target = document.getElementById(viewId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
    return;
  }

  // Simple Mode: Switch active view cleanly
  validViews.forEach(v => {
    document.body.classList.remove(`view-${v}`);
    const sec = document.getElementById(v);
    if (sec && sec.tagName === 'SECTION') {
      sec.classList.remove('active-view');
    }
  });

  document.body.classList.add(`view-${viewId}`);

  if (viewId === 'beranda') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    const target = document.getElementById(viewId);
    if (target) {
      target.classList.add('active-view');
      // Reveal all elements in active section immediately
      target.querySelectorAll('.reveal-on-scroll:not(.is-revealed)').forEach(el => el.classList.add('is-revealed'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}

// ================= DROPDOWN & MOBILE DRAWER NAVIGATION =================
function togglePortalDropdown(e) {
  if (e) {
    e.preventDefault();
    e.stopPropagation();
  }
  const btn = (e && e.currentTarget) ? e.currentTarget : document.querySelector('.portal-dropdown-btn');
  const menu = document.getElementById('portalDropdownMenu');
  if (!menu) return;

  // Pastikan menu berada langsung di <body> agar tidak terpotong oleh overflow track navbar
  if (menu.parentElement !== document.body) {
    document.body.appendChild(menu);
  }

  const isCurrentlyActive = menu.classList.contains('active');

  if (isCurrentlyActive) {
    closePortalDropdown();
  } else {
    if (btn) {
      const rect = btn.getBoundingClientRect();
      const menuWidth = 280;
      const topPos = rect.bottom + 8;
      let leftPos = rect.right - menuWidth;
      if (leftPos + menuWidth > window.innerWidth - 16) {
        leftPos = window.innerWidth - menuWidth - 16;
      }
      if (leftPos < 16) leftPos = 16;
      menu.style.top = `${topPos}px`;
      menu.style.left = `${Math.round(leftPos)}px`;
      menu.style.right = 'auto';
    }
    menu.classList.add('active');
  }
}

function closePortalDropdown() {
  const menu = document.getElementById('portalDropdownMenu');
  if (menu && menu.classList.contains('active')) {
    menu.classList.remove('active');
  }
}

// Close dropdown when clicked outside
document.addEventListener('click', (e) => {
  if (!e.target.closest('.portal-dropdown') && !e.target.closest('.portal-dropdown-btn') && !e.target.closest('#portalDropdownMenu')) {
    closePortalDropdown();
  }
});

// Close dropdown on page scroll, resize, or nav track scroll
window.addEventListener('scroll', closePortalDropdown, { passive: true });
window.addEventListener('resize', closePortalDropdown);

function toggleMobileNav(closeOnly = false) {
  const drawer = document.getElementById('mobileNavDrawer');
  if (!drawer) return;
  if (closeOnly) {
    drawer.classList.remove('active');
  } else {
    drawer.classList.toggle('active');
  }
}

// ================= HERO PORTALS HORIZONTAL TRACK SCROLLER =================
function scrollPortalsTrack(direction) {
  const track = document.getElementById('portalCardsTrack');
  if (!track) return;
  const cardWidth = 260;
  track.scrollBy({ left: direction * cardWidth, behavior: 'smooth' });
}

// ================= TOGGLE TAMPILAN PINTASAN UTAMA (DEFAULT HP: GESER KE KANAN VS SUSUN KE BAWAH) =================
function toggleLauncherViewMode() {
  const grid = document.getElementById('quickLauncherGrid');
  const btnIcon = document.getElementById('launcherToggleIcon');
  const hint = document.getElementById('quickLauncherHint');
  if (!grid) return;

  const isStack = grid.classList.toggle('mode-stack');
  grid.scrollLeft = 0;
  if (isStack) {
    if (btnIcon) btnIcon.textContent = "Geser";
    if (hint) hint.textContent = "Tersusun";
    showToast("Mode susun ke bawah aktif.", "info");
  } else {
    if (btnIcon) btnIcon.textContent = "Susun";
    if (hint) hint.textContent = "Geser →";
    showToast("Mode geser ke samping aktif.", "success");
  }
}

// ================= TOGGLE TAMPILAN TIGA GERBANG (DEFAULT HP: GESER KE KANAN VS SUSUN KE BAWAH) =================
function togglePortalsViewMode() {
  const track = document.getElementById('portalCardsTrack');
  const btnIcon = document.getElementById('portalsToggleIcon');
  const hint = document.getElementById('portalsSwipeHint');
  const btnPrev = document.getElementById('btnPortalsPrev');
  const btnNext = document.getElementById('btnPortalsNext');
  if (!track) return;

  const isStack = track.classList.toggle('mode-stack');
  track.scrollLeft = 0;
  if (isStack) {
    if (btnIcon) btnIcon.textContent = "Geser";
    if (hint) hint.textContent = "Tersusun";
    if (btnPrev) btnPrev.style.display = "none";
    if (btnNext) btnNext.style.display = "none";
    showToast("Portal: Mode susun ke bawah aktif.", "info");
  } else {
    if (btnIcon) btnIcon.textContent = "Susun";
    if (hint) hint.textContent = "Geser →";
    if (btnPrev) btnPrev.style.display = "none";
    if (btnNext) btnNext.style.display = "none";
    showToast("Portal: Mode geser ke samping aktif.", "success");
  }
}

// ================= NAVBAR TRACK SCROLLER & DRAG-TO-SCROLL =================
function scrollNavTrack(direction) {
  const track = document.getElementById('navbarScrollableTrack');
  if (!track) return;
  const amount = 260 * direction;
  track.scrollBy({ left: amount, behavior: 'smooth' });
}

function initDragToScroll(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;
  let hasDragged = false;

  // 1. Mouse Drag to Scroll
  container.addEventListener('mousedown', (e) => {
    // Jangan drag jika pengguna berinteraksi dengan tombol, link, dropdown, atau formulir
    if (e.target.closest('button, a, input, select, textarea, .portal-dropdown, .portal-dropdown-btn, .portal-dropdown-menu, .nav-track-btn')) return;
    isDown = true;
    hasDragged = false;
    startX = e.pageX - container.offsetLeft;
    scrollLeft = container.scrollLeft;
  });

  window.addEventListener('mouseup', () => {
    if (isDown) {
      isDown = false;
      container.classList.remove('is-dragging');
      if (hasDragged) {
        setTimeout(() => { hasDragged = false; }, 60);
      }
    }
  });

  container.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    const x = e.pageX - container.offsetLeft;
    const walk = (x - startX) * 1.4;
    if (Math.abs(walk) > 5) {
      hasDragged = true;
      container.classList.add('is-dragging');
      e.preventDefault();
      container.scrollLeft = scrollLeft - walk;
    }
  });

  // Mencegah klik link jika pengguna sedang menggeser (drag)
  container.addEventListener('click', (e) => {
    if (hasDragged) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  // 2. Mouse Wheel Scroll (Otomatis Scroll Samping jika Scroll Roda Mouse)
  container.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && e.deltaY !== 0) {
      if (container.scrollWidth > container.clientWidth) {
        e.preventDefault();
        container.scrollLeft += e.deltaY * 1.1;
      }
    }
  }, { passive: false });

  // Layar sentuh (HP/Tablet) menggunakan native hardware-accelerated overflow-x scrolling
  // agar geser kanan-kiri 100% mulus (60/120fps) dengan momentum alami tanpa bentrok JS.
}

// ================= HERO LOGO POSITION SWITCHER (KIRI / KANAN) =================
function toggleHeroLogoPosition() {
  const lockup = document.getElementById('webHeroHeaderLockup');
  if (!lockup) return;
  const isRight = lockup.classList.contains('logo-pos-right');
  const targetPos = isRight ? 'left' : 'right';

  if (targetPos === 'right') {
    lockup.classList.add('logo-pos-right');
    lockup.classList.remove('logo-pos-left');
    showToast("Posisi logo dipindah ke sebelah KANAN (Cap Lembaga Resmi)", "info");
  } else {
    lockup.classList.add('logo-pos-left');
    lockup.classList.remove('logo-pos-right');
    showToast("Posisi logo dipindah ke sebelah KIRI (Besar & Gagah - 84px)", "info");
  }

  // Update in localStorage
  try {
    const raw = localStorage.getItem('sitahfidz_website_content');
    const content = raw ? JSON.parse(raw) : {};
    content.heroLogoPos = targetPos;
    localStorage.setItem('sitahfidz_website_content', JSON.stringify(content));
    if (typeof pushLocalToCloud === 'function') pushLocalToCloud(true);
  } catch (e) {}
}

// ================= CEK STATUS LOGIN SUPER ADMIN & PENULIS (BERBASIS FIREBASE AUTH) =================
function getWebsiteFirebaseRole() {
  try {
    const fbUser = (typeof getFirebaseAuthUser === 'function') ? getFirebaseAuthUser() : null;
    if (!fbUser || !fbUser.email) return '';
    const email = fbUser.email.toLowerCase().trim();
    if (email === 'asatidz@sunanbonang.pondok.id') return 'USTADZ';
    if (email === 'ghovar20@gmail.com') return 'ADMIN';

    const ssEmail = (sessionStorage.getItem('sitahfidz_active_email') || '').toLowerCase().trim();
    const ssRole = (sessionStorage.getItem('sitahfidz_active_role') || '').toUpperCase();
    if (ssEmail === email && ssRole) return ssRole;

    const list = (WebState && WebState.settings && Array.isArray(WebState.settings.pengurusAccounts))
      ? WebState.settings.pengurusAccounts : [];
    const found = list.find(a => a && a.email && a.email.toLowerCase().trim() === email && a.status === 'Aktif');
    return found ? String(found.role || '').toUpperCase() : '';
  } catch (e) {
    return '';
  }
}

function isUserSuperAdmin() {
  return getWebsiteFirebaseRole() === 'ADMIN';
}

function isUserArticleAuthorOrAdmin() {
  const r = getWebsiteFirebaseRole();
  return r === 'ADMIN' || r === 'PENULIS';
}

function isUserStrictAdmin() {
  return getWebsiteFirebaseRole() === 'ADMIN';
}

window.onFirebaseAuthUserChanged = function() {
  try {
    if (typeof updateWebsiteWriterControls === 'function') updateWebsiteWriterControls();
    if (typeof updateAlumniAdminUI === 'function') updateAlumniAdminUI();
    const btnLogoPos = document.getElementById('btnToggleHeroLogoPos');
    if (btnLogoPos) btnLogoPos.style.display = isUserSuperAdmin() ? 'inline-flex' : 'none';
    const photoWrap = document.getElementById('heroFloatingPhoto');
    if (photoWrap) {
      photoWrap.classList.toggle('admin-draggable', isUserSuperAdmin());
      photoWrap.title = isUserSuperAdmin() ? 'Klik foto untuk membuka menu pengaturan posisi' : '';
    }
  } catch (e) {}
};

function updateWebsiteWriterControls() {
  const canWrite = isUserArticleAuthorOrAdmin();
  document.querySelectorAll('.web-writer-only-el').forEach(el => {
    if (el.id === 'launcherTulisArtikel') {
      el.style.display = canWrite ? 'flex' : 'none';
    } else {
      el.style.display = canWrite ? 'inline-flex' : 'none';
    }
  });
  const isAdminOnly = isUserStrictAdmin();
  document.querySelectorAll('.web-admin-only-el').forEach(el => {
    el.style.display = isAdminOnly ? 'inline-flex' : 'none';
  });
}

function checkAdminQuickControls() {
  try {
    updateWebsiteWriterControls();
    const isSuperAdmin = isUserSuperAdmin();
    const btn = document.getElementById('btnToggleHeroLogoPos');
    if (btn) {
      btn.style.display = isSuperAdmin ? 'inline-flex' : 'none';
    }

    // Tombol toolbar kontrol foto tersembunyi secara default; hanya muncul saat foto diklik oleh Admin
    const photoControls = document.getElementById('heroPhotoControls');
    const photoWrap = document.getElementById('webHeroFloatingPhoto');
    if (photoControls && !isSuperAdmin) {
      photoControls.style.display = 'none';
    }
    if (photoWrap) {
      if (isSuperAdmin && !isHeroPhotoLocked) {
        photoWrap.classList.add('admin-draggable');
      } else {
        photoWrap.classList.remove('admin-draggable');
      }
    }
    updateHeroPhotoLockUI();
  } catch (e) {
    const btn = document.getElementById('btnToggleHeroLogoPos');
    if (btn) btn.style.display = 'none';
    const photoControls = document.getElementById('heroPhotoControls');
    if (photoControls) photoControls.style.display = 'none';
  }
}

// ================= FOTO 2 FLOATING / MOVEABLE HERO PHOTO =================
const DEFAULT_HERO_PHOTO2_POS = { x: 82, y: 24, size: 420 };
let heroPhoto2Pos = { ...DEFAULT_HERO_PHOTO2_POS };

// Default: TERKUNCI (true) agar foto tidak bergeser tanpa sengaja.
// Disimpan di localStorage sehingga kalau dikunci ya dikunci terus sampai admin membukanya kembali.
let isHeroPhotoLocked = true;
try {
  const savedLock = localStorage.getItem('sitahfidz_hero_photo_locked');
  if (savedLock !== null) {
    isHeroPhotoLocked = (savedLock === 'true');
  } else {
    localStorage.setItem('sitahfidz_hero_photo_locked', 'true');
  }
} catch (e) {
  isHeroPhotoLocked = true;
}

try {
  const savedHeroPhotoPos = localStorage.getItem('sitahfidz_hero_photo2_pos');
  if (savedHeroPhotoPos) {
    const parsed = JSON.parse(savedHeroPhotoPos);
    // Jika masih posisi lama yang tertutup layanan pesantren (x=74, y=44), reset ke Kanan Atas
    if (parsed && ((parsed.x === 74 && parsed.y === 44) || (parsed.x === 72 && parsed.y === 45))) {
      heroPhoto2Pos = { ...DEFAULT_HERO_PHOTO2_POS };
    } else {
      heroPhoto2Pos = Object.assign({}, DEFAULT_HERO_PHOTO2_POS, parsed);
    }
  }
} catch (e) {
  heroPhoto2Pos = { ...DEFAULT_HERO_PHOTO2_POS };
}

function updateHeroPhotoLockUI() {
  const btnLock = document.getElementById('btnTogglePhotoLock');
  const handleTxt = document.getElementById('hpcDragHandleText');
  const photo = document.getElementById('webHeroFloatingPhoto');

  if (isHeroPhotoLocked) {
    if (btnLock) {
      btnLock.innerHTML = '🔓 Buka Kunci (Klik untuk Geser)';
      btnLock.classList.add('is-locked');
      btnLock.style.background = '#f59e0b';
      btnLock.style.color = '#0f172a';
      btnLock.style.fontWeight = '800';
      btnLock.style.border = '1px solid #fbbf24';
      btnLock.style.boxShadow = '0 0 12px rgba(245, 158, 11, 0.6)';
      btnLock.title = 'Letak foto saat ini terkunci. Klik untuk membuka kunci jika ingin menggeser';
    }
    if (handleTxt) {
      handleTxt.innerHTML = '🔒 Terkunci';
      handleTxt.style.color = '#ef4444';
    }
    if (photo) {
      photo.classList.remove('admin-draggable');
      photo.style.cursor = isUserSuperAdmin() ? 'pointer' : 'default';
      photo.title = isUserSuperAdmin() ? 'Klik foto untuk membuka menu pengaturan posisi' : 'Foto Masyayikh Pondok';
    }
  } else {
    if (btnLock) {
      btnLock.innerHTML = '🔒 Kunci Posisi';
      btnLock.classList.remove('is-locked');
      btnLock.style.background = 'rgba(255, 255, 255, 0.15)';
      btnLock.style.color = '#ffffff';
      btnLock.style.fontWeight = '700';
      btnLock.style.border = '1px solid rgba(255, 255, 255, 0.2)';
      btnLock.style.boxShadow = 'none';
      btnLock.title = 'Kunci letak foto agar tidak bergeser lagi';
    }
    if (handleTxt) {
      handleTxt.innerHTML = '✋ Tahan &amp; Geser';
      handleTxt.style.color = '#fde047';
    }
    if (photo) {
      if (isUserSuperAdmin()) {
        photo.classList.add('admin-draggable');
        photo.style.cursor = 'grab';
        photo.title = 'Tahan & geser foto ke posisi mana saja, atau klik untuk buka menu pengaturan';
      } else {
        photo.classList.remove('admin-draggable');
        photo.style.cursor = 'default';
        photo.title = 'Foto Masyayikh Pondok';
      }
    }
  }
}

function toggleHeroPhotoLock(forceState = null) {
  if (!isUserSuperAdmin()) return;
  isHeroPhotoLocked = (forceState !== null) ? forceState : !isHeroPhotoLocked;
  try {
    localStorage.setItem('sitahfidz_hero_photo_locked', isHeroPhotoLocked ? 'true' : 'false');
  } catch (e) {}
  updateHeroPhotoLockUI();
  if (typeof showToast === 'function') {
    if (isHeroPhotoLocked) {
      showToast("🔒 Posisi foto berhasil DIKUNCI! Foto akan terkunci aman sampai Anda melepas kuncinya lagi.", "success");
    } else {
      showToast("🔓 Kunci letak foto DIBUKA! Anda sekarang dapat menggeser foto bebas ke mana saja.", "info");
    }
  }
}

function toggleHeroPhotoControls(forceState = null, event = null) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  if (!isUserSuperAdmin()) return;
  const controls = document.getElementById('heroPhotoControls');
  if (!controls) return;
  const isCurrentlyVisible = controls.style.display !== 'none' && controls.style.display !== '';
  const shouldShow = (forceState !== null) ? forceState : !isCurrentlyVisible;
  controls.style.display = shouldShow ? 'inline-flex' : 'none';
  if (shouldShow) {
    updateHeroPhotoLockUI();
  }
}

function syncDesktopHeroRightColumnClearance() {
  const rightCol = document.getElementById('webHeroRightColumn');
  const heroContainer = document.querySelector('#beranda .hero-container');
  const photo = document.getElementById('webHeroFloatingPhoto');
  if (!rightCol) return;

  if (window.innerWidth < 1025) {
    rightCol.style.paddingTop = '';
    return;
  }

  if (!heroContainer || !photo) return;
  // Hitung jarak bersih otomatis di bawah Foto Masyayikh pada semua ukuran layar PC (1280px, 1366px, 1440px, 1920px+)
  const photoRect = photo.getBoundingClientRect();
  const containerRect = heroContainer.getBoundingClientRect();
  const rightRect = rightCol.getBoundingClientRect();

  // Hanya beri jarak atas jika Foto Masyayikh berada di atas area kolom kanan
  const overlapsHorizontally = photoRect.right > (rightRect.left + 20) && photoRect.left < (rightRect.right - 20);
  if (overlapsHorizontally && photoRect.height > 20) {
    const neededTop = Math.max(0, Math.ceil(photoRect.bottom - containerRect.top + 14));
    rightCol.style.paddingTop = `${neededTop}px`;
  } else {
    rightCol.style.paddingTop = '0px';
  }
}

function applyHeroPhotoPosition() {
  const photo = document.getElementById('webHeroFloatingPhoto');
  if (!photo) return;

  const isMobile = window.innerWidth <= 768;
  if (isMobile) {
    // Pada HP/Mobile: jika pengguna belum menggeser kustom, posisikan rapi di tengah atas (diatur CSS)
    if (heroPhoto2Pos.mobileCustom && heroPhoto2Pos.mx !== undefined) {
      photo.style.left = `${heroPhoto2Pos.mx}%`;
      photo.style.top = `${heroPhoto2Pos.my}%`;
      photo.style.right = 'auto';
      photo.style.transform = 'translate(-50%, -50%)';
      if (heroPhoto2Pos.mSize) photo.style.width = `${heroPhoto2Pos.mSize}px`;
    } else {
      photo.style.left = '';
      photo.style.top = '';
      photo.style.right = '';
      photo.style.transform = '';
      photo.style.width = '';
    }
    syncDesktopHeroRightColumnClearance();
    return;
  }

  // Pada Desktop: adaptif proporsional untuk layar PC umum (1280px, 1366px, 1440px, 1920px+) agar muat 1 layar utuh
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const byWidth = vw >= 1600 ? Math.min(heroPhoto2Pos.size, 385) : Math.min(heroPhoto2Pos.size, Math.round(vw * 0.255));
  const byHeight = Math.round(vh * 0.40);
  const maxSafeW = Math.max(230, Math.min(byWidth, byHeight));
  const effectiveY = (heroPhoto2Pos.y === 24 && vh <= 860) ? 23 : heroPhoto2Pos.y;
  photo.style.left = `${heroPhoto2Pos.x}%`;
  photo.style.top = `${effectiveY}%`;
  photo.style.width = `${maxSafeW}px`;
  photo.style.right = 'auto';
  photo.style.transform = 'translate(-50%, -50%)';

  requestAnimationFrame(syncDesktopHeroRightColumnClearance);
}

function saveHeroPhotoPosition() {
  try {
    localStorage.setItem('sitahfidz_hero_photo2_pos', JSON.stringify(heroPhoto2Pos));
    if (typeof pushLocalToCloud === 'function') {
      pushLocalToCloud(true);
    }
  } catch (e) {}
}

function nudgeHeroPhoto(dx, dy) {
  if (isHeroPhotoLocked) {
    if (typeof showToast === 'function') {
      showToast("Letak foto sedang terkunci! Klik tombol 'Buka Kunci' terlebih dahulu jika ingin menggeser.", "warning");
    }
    return;
  }

  const wrap = document.getElementById('webHeroFloatingPhotoWrap');
  const w = wrap ? Math.max(wrap.offsetWidth, 320) : 1200;
  const h = wrap ? Math.max(wrap.offsetHeight, 320) : 600;

  const pctX = (dx / w) * 100;
  const pctY = (dy / h) * 100;

  heroPhoto2Pos.x = Math.max(5, Math.min(95, Math.round((heroPhoto2Pos.x + pctX) * 10) / 10));
  heroPhoto2Pos.y = Math.max(8, Math.min(92, Math.round((heroPhoto2Pos.y + pctY) * 10) / 10));

  applyHeroPhotoPosition();
  saveHeroPhotoPosition();
}

function setHeroPhotoPreset(preset) {
  if (isHeroPhotoLocked) {
    if (typeof showToast === 'function') {
      showToast("Letak foto sedang terkunci! Klik tombol 'Buka Kunci' terlebih dahulu jika ingin mengatur preset.", "warning");
    }
    return;
  }

  if (preset === 'top-right') {
    heroPhoto2Pos.x = 82;
    heroPhoto2Pos.y = 24;
    heroPhoto2Pos.size = 420;
    if (typeof showToast === 'function') showToast("Foto diposisikan di Kanan Atas", "info");
  } else if (preset === 'center') {
    heroPhoto2Pos.x = 50;
    heroPhoto2Pos.y = 44;
    if (typeof showToast === 'function') showToast("Foto diposisikan di tengah banner", "info");
  } else if (preset === 'right') {
    heroPhoto2Pos.x = 80;
    heroPhoto2Pos.y = 48;
    if (typeof showToast === 'function') showToast("Foto diposisikan di kanan banner", "info");
  } else if (preset === 'left') {
    heroPhoto2Pos.x = 24;
    heroPhoto2Pos.y = 42;
    if (typeof showToast === 'function') showToast("Foto diposisikan di kiri banner", "info");
  }
  applyHeroPhotoPosition();
  saveHeroPhotoPosition();
}

function adjustHeroPhotoSize(delta) {
  if (isHeroPhotoLocked) {
    if (typeof showToast === 'function') {
      showToast("Letak foto sedang terkunci! Klik tombol 'Buka Kunci' terlebih dahulu jika ingin mengubah ukuran.", "warning");
    }
    return;
  }

  const currentSize = heroPhoto2Pos.size || 420;
  const newSize = Math.max(160, Math.min(650, currentSize + delta));
  heroPhoto2Pos.size = newSize;
  applyHeroPhotoPosition();
  saveHeroPhotoPosition();
  if (typeof showToast === 'function') {
    showToast(delta > 0 ? `Ukuran foto diperbesar (${newSize}px)` : `Ukuran foto diperkecil (${newSize}px)`, "info");
  }
}

function resetHeroPhotoPosition() {
  if (isHeroPhotoLocked) {
    if (typeof showToast === 'function') {
      showToast("Letak foto sedang terkunci! Klik tombol 'Buka Kunci' terlebih dahulu jika ingin mereset.", "warning");
    }
    return;
  }

  heroPhoto2Pos = { ...DEFAULT_HERO_PHOTO2_POS };
  applyHeroPhotoPosition();
  saveHeroPhotoPosition();
  if (typeof showToast === 'function') {
    showToast("Posisi dan ukuran foto telah dikembalikan ke Kanan Atas", "info");
  }
}

function toggleHeroPhotoBlend() {
  const photo = document.getElementById('webHeroFloatingPhoto');
  if (!photo) return;
  const isBlend = photo.classList.toggle('blend-screen');
  try {
    localStorage.setItem('sitahfidz_hero_photo_blend', isBlend ? 'screen' : 'normal');
  } catch (e) {}
  if (typeof showToast === 'function') {
    showToast(isBlend ? "Efek transparansi aktif (latar hitam menyatu)" : "Efek bingkai emas solid aktif", "info");
  }
}

function toggleHeroCardBanner() {
  const banner = document.getElementById('webHeroCardBanner');
  const txt = document.getElementById('heroCardToggleText');
  if (!banner) return;
  const isCollapsed = banner.classList.toggle('is-collapsed');
  if (txt) {
    txt.textContent = isCollapsed ? 'Tampilkan' : 'Sembunyikan';
  }
}

function uploadFloatingPhotoDirect(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    if (typeof showToast === 'function') showToast("Silakan pilih file gambar (JPG, PNG, WEBP)", "error");
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    const base64 = e.target.result;
    const img = document.getElementById('webHeroFloatingImg');
    if (img) img.src = base64;

    try {
      if (!WebState.settings) WebState.settings = {};
      WebState.settings.heroFloatingPhoto = base64; // KHUSUS FOTO BANNER DEPAN (TIDAK MENGUBAH FOTO PENGASUH DI PROFIL)
      const key = (typeof STORAGE_KEYS !== 'undefined' && STORAGE_KEYS.SETTINGS) ? STORAGE_KEYS.SETTINGS : 'sitahfidz_settings';
      localStorage.setItem(key, JSON.stringify(WebState.settings));
      if (typeof pushLocalToCloud === 'function') pushLocalToCloud(true);
      if (typeof showToast === 'function') showToast("Foto Mbah Yai (Banner Depan) berhasil diperbarui!", "success");
    } catch (err) {
      console.warn("Gagal menyimpan foto ke localStorage:", err);
      if (typeof showToast === 'function') showToast("Foto ditampilkan (melebihi kuota storage lokal)", "info");
    }
  };
  reader.readAsDataURL(file);
}

function initHeroFloatingPhoto() {
  const photo = document.getElementById('webHeroFloatingPhoto');
  const wrap = document.getElementById('webHeroFloatingPhotoWrap');
  if (!photo || !wrap) return;

  // Cek preferensi efek blend
  try {
    const blendPref = localStorage.getItem('sitahfidz_hero_photo_blend');
    if (blendPref === 'screen') {
      photo.classList.add('blend-screen');
    }
  } catch (e) {}

  applyHeroPhotoPosition();
  updateHeroPhotoLockUI();

  let isDragging = false;
  let hasMoved = false;
  let startX = 0;
  let startY = 0;
  let startPosX = heroPhoto2Pos.x;
  let startPosY = heroPhoto2Pos.y;

  function onPointerDown(e) {
    if (!isUserSuperAdmin()) return;

    // Abaikan jika klik tombol kontrol atau input di dalam toolbar
    if (e.target.closest('#heroPhotoControls') || e.target.closest('button') || e.target.closest('input') || e.target.closest('a')) return;

    hasMoved = false;
    const pt = e.touches ? e.touches[0] : e;
    startX = pt.clientX;
    startY = pt.clientY;
    startPosX = heroPhoto2Pos.x;
    startPosY = heroPhoto2Pos.y;

    // Jika posisi sedang terkunci, jangan aktifkan dragging
    if (isHeroPhotoLocked) {
      isDragging = false;
      return;
    }

    isDragging = true;
    photo.classList.add('is-moving');
  }

  function onPointerMove(e) {
    const pt = e.touches ? e.touches[0] : e;
    const dx = pt.clientX - startX;
    const dy = pt.clientY - startY;

    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      hasMoved = true;
    }

    if (!isDragging || isHeroPhotoLocked) return;

    const wrapRect = wrap.getBoundingClientRect();
    if (wrapRect.width <= 0 || wrapRect.height <= 0) return;

    if (e.cancelable && e.type.startsWith('touch')) {
      e.preventDefault();
    }

    const dxPct = (dx / wrapRect.width) * 100;
    const dyPct = (dy / wrapRect.height) * 100;

    let newX = startPosX + dxPct;
    let newY = startPosY + dyPct;

    newX = Math.max(5, Math.min(95, newX));
    newY = Math.max(8, Math.min(92, newY));

    heroPhoto2Pos.x = Math.round(newX * 10) / 10;
    heroPhoto2Pos.y = Math.round(newY * 10) / 10;

    applyHeroPhotoPosition();
  }

  function onPointerUp(e) {
    if (isDragging) {
      isDragging = false;
      photo.classList.remove('is-moving');
      saveHeroPhotoPosition();
    }
  }

  // Mouse events
  photo.addEventListener('mousedown', onPointerDown);
  window.addEventListener('mousemove', onPointerMove);
  window.addEventListener('mouseup', onPointerUp);

  // Touch events (Mobile/Tablet)
  photo.addEventListener('touchstart', onPointerDown, { passive: true });
  window.addEventListener('touchmove', onPointerMove, { passive: false });
  window.addEventListener('touchend', onPointerUp);
  window.addEventListener('touchcancel', onPointerUp);

  // Klik foto: Munculkan / sembunyikan toolbar controls hanya saat foto diklik oleh Admin (dan bukan drag)
  photo.addEventListener('click', (e) => {
    if (e.target.closest('#heroPhotoControls') || e.target.closest('button') || e.target.closest('input')) return;
    if (!hasMoved && isUserSuperAdmin()) {
      toggleHeroPhotoControls();
    }
  });

  // Klik di luar foto & toolbar: sembunyikan toolbar secara otomatis agar tampilan bersih
  document.addEventListener('click', (e) => {
    const controls = document.getElementById('heroPhotoControls');
    if (!controls || controls.style.display === 'none') return;
    if (!photo.contains(e.target) && !controls.contains(e.target)) {
      controls.style.display = 'none';
    }
  });

  // Adapt on screen resize
  window.addEventListener('resize', applyHeroPhotoPosition);
}


// ================= ALUMNI & DATA LULUSAN CONTROLLER =================
let isAlumniAdminUnlocked = false;

function checkAlumniAdminStatus() {
  try {
    const activeRole = (sessionStorage.getItem('sitahfidz_active_role') || '').toUpperCase();
    if (activeRole === 'ADMIN' || activeRole === 'PENDIDIKAN') {
      isAlumniAdminUnlocked = true;
    }
    if (sessionStorage.getItem('sitahfidz_alumni_admin_unlocked') === 'true') {
      isAlumniAdminUnlocked = true;
    }
  } catch (e) {
    isAlumniAdminUnlocked = false;
  }
  updateAlumniAdminUI();
}

function updateAlumniAdminUI() {
  const adminBar = document.getElementById('alumniAdminToolbar');
  const btnAuth = document.getElementById('btnToggleAlumniAdminMode');

  if (adminBar) {
    adminBar.style.display = isAlumniAdminUnlocked ? 'flex' : 'none';
  }
  if (btnAuth) {
    if (isAlumniAdminUnlocked) {
      btnAuth.innerHTML = '<span>🔒</span> Kunci Admin';
      btnAuth.classList.add('btn-primary');
      btnAuth.classList.remove('btn-outline-primary');
    } else {
      btnAuth.innerHTML = '<span>🔐</span> Kelola Alumni (Admin)';
      btnAuth.classList.remove('btn-primary');
      btnAuth.classList.add('btn-outline-primary');
    }
  }

  // Render ulang untuk menampilkan/menyembunyikan tombol Edit & Hapus
  renderAlumni();
}

function toggleAlumniAdminMode() {
  if (isAlumniAdminUnlocked) {
    isAlumniAdminUnlocked = false;
    sessionStorage.removeItem('sitahfidz_alumni_admin_unlocked');
    updateAlumniAdminUI();
    showToast("Akses Administrator Alumni telah dikunci.", "info");
    return;
  }
  openModalVerifikasiAdminAlumni();
}

function openModalVerifikasiAdminAlumni() {
  const modal = document.getElementById('modalVerifikasiAdminAlumni');
  const err = document.getElementById('pinAdminAlumniError');
  const input = document.getElementById('inputPinAdminAlumni');
  if (err) err.style.display = 'none';
  if (input) input.value = '';
  if (modal) modal.classList.add('active');
  setTimeout(() => input?.focus(), 200);
}

function closeModalVerifikasiAdminAlumni(e) {
  if (e && e.target !== e.currentTarget && e.target.tagName !== 'BUTTON') return;
  const modal = document.getElementById('modalVerifikasiAdminAlumni');
  if (modal) modal.classList.remove('active');
}

function verifikasiPinAdminAlumni(e) {
  if (e) e.preventDefault();
  const err = document.getElementById('pinAdminAlumniError');
  const fbUser = (typeof getFirebaseAuthUser === 'function') ? getFirebaseAuthUser() : null;
  const isPengurus = (typeof isPengurusFirebaseUser === 'function')
    ? isPengurusFirebaseUser()
    : Boolean(fbUser && fbUser.email && fbUser.email.toLowerCase() !== 'asatidz@sunanbonang.pondok.id');

  if (isPengurus) {
    isAlumniAdminUnlocked = true;
    sessionStorage.setItem('sitahfidz_alumni_admin_unlocked', 'true');
    closeModalVerifikasiAdminAlumni();
    updateAlumniAdminUI();
    showToast("Alhamdulillah! Akses Pengurus / Admin Data Alumni berhasil dibuka.", "success");
  } else {
    if (err) {
      err.style.display = 'block';
      err.innerHTML = '🔒 Akses edit alumni khusus akun <strong>Pengurus / Admin</strong> melalui Firebase Authentication. Silakan login dulu lewat <a href="admin-tahfidz.html" style="color:#047857; font-weight:800;">Panel Admin Pengurus</a> di browser ini, lalu kembali ke sini.';
    }
  }
}

function getAlumniFallbackSvg(item, index) {
  const is30Juz = item.statusTahfidz === '30_juz';
  const bgColors = is30Juz
    ? ['#065f46', '#047857', '#f59e0b']
    : ['#1e293b', '#0f172a', '#38bdf8'];
  const icon = is30Juz ? '👑' : '🎓';
  const cleanName = (item.name || 'Alumni').replace(/^(dr\.|ust\.|h\.|hj\.)\s*/i, '').trim();
  const initial = cleanName.charAt(0).toUpperCase();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
    <defs>
      <linearGradient id="g_alm_${index}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bgColors[0]}"/>
        <stop offset="100%" stop-color="${bgColors[1]}"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" rx="80" fill="url(#g_alm_${index})"/>
    <circle cx="80" cy="80" r="70" fill="none" stroke="${bgColors[2]}" stroke-width="2.5" opacity="0.6"/>
    <text x="80" y="88" font-family="system-ui, -apple-system, sans-serif" font-size="46" fill="#ffffff" font-weight="800" text-anchor="middle">${initial}</text>
    <text x="80" y="126" font-size="22" text-anchor="middle">${icon}</text>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

function renderAlumni(filteredList) {
  const list = filteredList || getFilteredAlumniData();
  renderAlumniCards(list);
  renderAlumniTable(list);
  updateAlumniStats();
}

function getFilteredAlumniData() {
  let list = Array.isArray(WebState.alumni) ? [...WebState.alumni] : [];

  // Filter Category
  if (WebState.alumniFilterCategory === '30_juz') {
    list = list.filter(a => a.statusTahfidz === '30_juz');
  } else if (WebState.alumniFilterCategory === 'binnadzor') {
    list = list.filter(a => a.statusTahfidz === 'binnadzor');
  } else if (WebState.alumniFilterCategory === 'kampus') {
    list = list.filter(a => a.lanjutanStudi && a.lanjutanStudi.trim() !== '');
  }

  // Filter Year
  if (WebState.alumniFilterYear && WebState.alumniFilterYear !== 'all') {
    const yr = parseInt(WebState.alumniFilterYear, 10);
    list = list.filter(a => a.tahunLulus === yr);
  }

  // Filter Search
  if (WebState.alumniSearchQuery && WebState.alumniSearchQuery.trim() !== '') {
    const q = WebState.alumniSearchQuery.toLowerCase().trim();
    list = list.filter(a =>
      (a.name && a.name.toLowerCase().includes(q)) ||
      (a.lanjutanStudi && a.lanjutanStudi.toLowerCase().includes(q)) ||
      (a.jurusan && a.jurusan.toLowerCase().includes(q)) ||
      (a.sekolahAsalPondok && a.sekolahAsalPondok.toLowerCase().includes(q)) ||
      (a.domisili && a.domisili.toLowerCase().includes(q)) ||
      (a.profesiSaatIni && a.profesiSaatIni.toLowerCase().includes(q))
    );
  }

  return list;
}

function renderAlumniCards(list) {
  const grid = document.getElementById('alumniCardsGrid');
  const emptyState = document.getElementById('alumniEmptyState');
  if (!grid) return;

  if (list.length === 0) {
    grid.innerHTML = '';
    if (emptyState) {
      emptyState.style.display = 'block';
      if (!isAlumniAdminUnlocked) {
        emptyState.innerHTML = `
          <div style="font-size:46px; margin-bottom:10px;">🎓</div>
          <h4 style="font-size:17px; font-weight:800; color:#1e293b; margin-bottom:6px;">Belum Ada Data Alumni yang Dipublikasikan</h4>
          <p style="font-size:13px; color:#64748b; margin:0 auto; max-width:520px; line-height:1.6;">
            Direktori data kelulusan dan alumni santri akan tampil di sini setelah ditambahkan dan dikelola oleh Administrator Pondok.
          </p>
        `;
      } else {
        emptyState.innerHTML = `
          <div style="font-size:46px; margin-bottom:10px;">🎓</div>
          <h4 style="font-size:17px; font-weight:800; color:#065f46; margin-bottom:6px;">Database Alumni Masih Kosong (Mode Admin)</h4>
          <p style="font-size:13px; color:#475569; margin-bottom:18px; max-width:520px; margin-left:auto; margin-right:auto; line-height:1.6;">
            Anda sedang masuk sebagai Administrator. Silakan klik tombol di bawah ini untuk menginput data alumni secara manual atau impor dari file Excel massal.
          </p>
          <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" onclick="openModalFormAlumni()" style="font-weight:700; font-size:12.5px;">
              <span>➕</span> Tambah Alumni Baru
            </button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="triggerImporAlumniExcel()" style="font-weight:700; font-size:12.5px;">
              <span>📤</span> Impor dari Excel (.xlsx)
            </button>
          </div>
        `;
      }
    }
    return;
  }
  if (emptyState) emptyState.style.display = 'none';

  grid.innerHTML = list.map((item, idx) => {
    const is30Juz = item.statusTahfidz === '30_juz';
    const badgeClass = is30Juz ? 'badge-30juz' : 'badge-binnadzor';
    const badgeText = is30Juz ? '👑 30 Juz Bersanad' : '📜 Wisuda Binnadzor';
    const fallbackSvg = getAlumniFallbackSvg(item, idx);
    const photoSrc = item.foto && item.foto.trim() !== '' ? item.foto : fallbackSvg;
    const angkatanText = item.angkatan || `Angkatan ${item.tahunLulus || ''}`;
    const delayClass = `reveal-delay-${(idx % 4) + 1}`;

    const adminActionsHtml = isAlumniAdminUnlocked ? `
      <div style="display:flex; gap:6px; margin-left:auto;">
        <button type="button" class="btn btn-outline-primary btn-sm" onclick="editAlumni('${item.id}')" style="font-size:11px; padding:4px 8px; border-radius:999px;" title="Edit Data Alumni">
          ✏️ Edit
        </button>
        <button type="button" class="btn btn-sm" onclick="hapusAlumni('${item.id}')" style="background:#fee2e2; color:#b91c1c; border:1px solid #fca5a5; font-size:11px; padding:4px 8px; border-radius:999px;" title="Hapus Data">
          🗑️ Hapus
        </button>
      </div>
    ` : '';

    return `
      <div class="alumni-card reveal-on-scroll reveal-up ${delayClass}">
        <div class="alumni-card-header">
          <span class="alumni-tahfidz-badge ${badgeClass}">
            ${badgeText}
          </span>
          <span class="alumni-angkatan-tag">${escapeHtml(angkatanText)}</span>
        </div>
        <div class="alumni-card-body">
          <div class="alumni-profile-row">
            <div class="alumni-avatar-frame">
              <img src="${photoSrc}" alt="${escapeHtml(item.name)}" class="alumni-avatar-img" onerror="this.onerror=null; this.src='${fallbackSvg}';" loading="lazy">
            </div>
            <div class="alumni-name-box">
              <h4>${escapeHtml(item.name)}</h4>
              <span class="alumni-status-sub">${escapeHtml(item.profesiSaatIni || 'Alumni Santri')}</span>
            </div>
          </div>

          <ul class="alumni-meta-list">
            ${item.lanjutanStudi ? `
              <li class="alumni-meta-item">
                <span class="icon">🏛️</span>
                <span><strong>Studi:</strong> ${escapeHtml(item.lanjutanStudi)} ${item.jurusan ? `(${escapeHtml(item.jurusan)})` : ''}</span>
              </li>
            ` : ''}
            ${item.sekolahAsalPondok ? `
              <li class="alumni-meta-item">
                <span class="icon">🏫</span>
                <span><strong>Almamater:</strong> ${escapeHtml(item.sekolahAsalPondok)}</span>
              </li>
            ` : ''}
            ${item.domisili ? `
              <li class="alumni-meta-item">
                <span class="icon">📍</span>
                <span><strong>Domisili:</strong> ${escapeHtml(item.domisili)}</span>
              </li>
            ` : ''}
          </ul>

          ${item.pesan ? `
            <div class="alumni-quote-box">
              "${escapeHtml(item.pesan)}"
            </div>
          ` : ''}

          <div class="alumni-card-footer">
            <span style="font-size:11.5px; color:#64748b; font-weight:600;">Lulus Thn ${escapeHtml(String(item.tahunLulus || '-'))}</span>
            <div style="display:flex; align-items:center; gap:6px;">
              <button type="button" class="btn btn-outline-primary btn-sm" onclick="openModalAlumniDetail('${item.id}')" style="font-size:12px; font-weight:700; padding:5px 12px; border-radius:999px;">
                Detail →
              </button>
              ${adminActionsHtml}
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderAlumniTable(list) {
  const tbody = document.getElementById('alumniTableBody');
  if (!tbody) return;

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:35px; color:#64748b;">Belum ada data alumni yang dipublikasikan.</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map((item, idx) => {
    const is30Juz = item.statusTahfidz === '30_juz';
    const badgeText = is30Juz ? '👑 30 Juz Bersanad' : '📜 Wisuda Binnadzor';
    const badgeColor = is30Juz ? '#b45309; background:#fef3c7;' : '#1d4ed8; background:#dbeafe;';

    const adminActionsCol = isAlumniAdminUnlocked ? `
      <div style="display:flex; gap:4px; justify-content:center;">
        <button type="button" class="btn btn-outline-primary btn-sm" onclick="openModalAlumniDetail('${item.id}')" style="font-size:11px; padding:3px 8px; border-radius:999px;" title="Lihat Profil">
          👁️
        </button>
        <button type="button" class="btn btn-secondary btn-sm" onclick="editAlumni('${item.id}')" style="font-size:11px; padding:3px 8px; border-radius:999px;" title="Edit">
          ✏️
        </button>
        <button type="button" class="btn btn-sm" onclick="hapusAlumni('${item.id}')" style="background:#fee2e2; color:#b91c1c; border:1px solid #fca5a5; font-size:11px; padding:3px 8px; border-radius:999px;" title="Hapus">
          🗑️
        </button>
      </div>
    ` : `
      <button type="button" class="btn btn-outline-primary btn-sm" onclick="openModalAlumniDetail('${item.id}')" style="font-size:11.5px; padding:4px 10px; border-radius:999px;">
        Detail
      </button>
    `;

    return `
      <tr>
        <td style="text-align:center; font-weight:700; color:#64748b;">${idx + 1}</td>
        <td>
          <strong style="color:#0f172a; display:block;">${escapeHtml(item.name)}</strong>
          <span style="font-size:11.5px; color:#64748b;">${escapeHtml(item.profesiSaatIni || '-')}</span>
        </td>
        <td><span style="font-weight:700; color:#047857;">${escapeHtml(item.angkatan || String(item.tahunLulus))}</span></td>
        <td>
          <span style="display:inline-block; font-size:11px; font-weight:800; padding:3px 8px; border-radius:999px; color:${badgeColor}">
            ${badgeText}
          </span>
        </td>
        <td><span style="font-size:12px;">${escapeHtml(item.sekolahAsalPondok || '-')}</span></td>
        <td>
          <strong style="color:#1e293b; font-size:12.5px; display:block;">${escapeHtml(item.lanjutanStudi || '-')}</strong>
          ${item.jurusan ? `<span style="font-size:11.5px; color:#64748b;">${escapeHtml(item.jurusan)}</span>` : ''}
        </td>
        <td><span style="font-size:12px;">${escapeHtml(item.domisili || '-')}</span></td>
        <td style="text-align:center;">
          ${adminActionsCol}
        </td>
      </tr>
    `;
  }).join('');
}

function updateAlumniStats() {
  const all = Array.isArray(WebState.alumni) ? WebState.alumni : [];
  const elCount = document.getElementById('countAlumniAll');
  if (elCount) elCount.textContent = all.length;

  const totalEl = document.getElementById('alumniStatTotal');
  if (totalEl) totalEl.textContent = all.length > 0 ? `${all.length}+` : '0';

  const count30 = all.filter(a => a.statusTahfidz === '30_juz').length;
  const el30 = document.getElementById('alumniStat30Juz');
  if (el30) el30.textContent = count30 > 0 ? `${count30}+` : '0';

  const countBin = all.filter(a => a.statusTahfidz === 'binnadzor').length;
  const elBin = document.getElementById('alumniStatBinnadzor');
  if (elBin) elBin.textContent = countBin > 0 ? `${countBin}+` : '0';

  const kampusSet = new Set(all.map(a => a.lanjutanStudi ? a.lanjutanStudi.trim() : '').filter(Boolean));
  const elKampus = document.getElementById('alumniStatKampus');
  if (elKampus) elKampus.textContent = kampusSet.size > 0 ? `${kampusSet.size}+` : '0';

  // Perbarui juga statistik hero depan (akan muncul jika alumni > 0)
  if (typeof updateHeroStats === 'function') {
    updateHeroStats();
  }
}

function switchAlumniFilterPill(category, btnEl) {
  WebState.alumniFilterCategory = category;
  document.querySelectorAll('#alumniFilterPills .alumni-pill-btn').forEach(btn => btn.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  renderAlumni();
}

function handleAlumniSearch() {
  const input = document.getElementById('alumniSearchInput');
  WebState.alumniSearchQuery = input ? input.value : '';
  renderAlumni();
}

function handleAlumniAngkatanChange() {
  const select = document.getElementById('alumniSelectAngkatan');
  WebState.alumniFilterYear = select ? select.value : 'all';
  renderAlumni();
}

function switchAlumniViewMode(mode) {
  WebState.alumniViewMode = mode;
  const grid = document.getElementById('alumniCardsGrid');
  const tableWrap = document.getElementById('alumniTableWrap');
  const btnGrid = document.getElementById('btnViewAlumniGrid');
  const btnTable = document.getElementById('btnViewAlumniTable');

  if (mode === 'table') {
    if (grid) grid.style.display = 'none';
    if (tableWrap) tableWrap.style.display = 'block';
    if (btnGrid) btnGrid.classList.remove('active');
    if (btnTable) btnTable.classList.add('active');
  } else {
    if (tableWrap) tableWrap.style.display = 'none';
    if (grid) grid.style.display = 'grid';
    if (btnTable) btnTable.classList.remove('active');
    if (btnGrid) btnGrid.classList.add('active');
  }
}

function resetAlumniFilter() {
  WebState.alumniFilterCategory = 'all';
  WebState.alumniFilterYear = 'all';
  WebState.alumniSearchQuery = '';

  const input = document.getElementById('alumniSearchInput');
  if (input) input.value = '';

  const select = document.getElementById('alumniSelectAngkatan');
  if (select) select.value = 'all';

  const pills = document.querySelectorAll('#alumniFilterPills .alumni-pill-btn');
  pills.forEach((p, idx) => {
    if (idx === 0) p.classList.add('active');
    else p.classList.remove('active');
  });

  renderAlumni();
}

function openModalAlumniDetail(idOrIdx) {
  const all = Array.isArray(WebState.alumni) ? WebState.alumni : [];
  let item = null;
  if (typeof idOrIdx === 'string' && idOrIdx.startsWith('alm-')) {
    item = all.find(a => a.id === idOrIdx);
  } else {
    item = all[idOrIdx];
  }
  if (!item) return;

  const modal = document.getElementById('modalAlumniDetail');
  const body = document.getElementById('modalAlumniBody');
  const title = document.getElementById('modalAlumniTitle');
  const badge = document.getElementById('modalAlumniBadge');
  if (!modal || !body) return;

  if (title) title.textContent = item.name;
  if (badge) badge.textContent = item.angkatan || `ANGKATAN ${item.tahunLulus}`;

  const is30Juz = item.statusTahfidz === '30_juz';
  const fallbackSvg = getAlumniFallbackSvg(item, 0);
  const photoSrc = item.foto && item.foto.trim() !== '' ? item.foto : fallbackSvg;

  body.innerHTML = `
    <div style="display:flex; align-items:center; gap:18px; margin-bottom:20px; flex-wrap:wrap;">
      <div style="width:76px; height:76px; border-radius:50%; overflow:hidden; border:3px solid #059669; box-shadow:0 4px 12px rgba(5,150,105,0.25); flex-shrink:0;">
        <img src="${photoSrc}" alt="${escapeHtml(item.name)}" style="width:100%; height:100%; object-fit:cover;" onerror="this.onerror=null; this.src='${fallbackSvg}';">
      </div>
      <div>
        <h3 style="font-size:18px; font-weight:800; color:#0f172a; margin:0 0 4px 0;">${escapeHtml(item.name)}</h3>
        <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
          <span style="font-size:11.5px; font-weight:800; padding:3px 10px; border-radius:999px; background:${is30Juz ? '#fef3c7; color:#92400e;' : '#dbeafe; color:#1e40af;'}">
            ${is30Juz ? '👑 Khatam 30 Juz Bersanad' : '📜 Wisuda Binnadzor'}
          </span>
          <span style="font-size:12px; color:#64748b; font-weight:600;">• ${escapeHtml(item.angkatan || '')}</span>
        </div>
      </div>
    </div>

    <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:18px; margin-bottom:16px;">
      <h4 style="font-size:13.5px; font-weight:800; color:#1e293b; margin-bottom:12px; display:flex; align-items:center; gap:6px;">
        <span>📜</span> Riwayat Pendidikan &amp; Sanad di Pondok:
      </h4>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; font-size:12.5px;">
        <div>
          <span style="color:#64748b; display:block; font-size:11px;">Program Tahfidz:</span>
          <strong>${escapeHtml(item.programTahfidz || '-')}</strong>
        </div>
        <div>
          <span style="color:#64748b; display:block; font-size:11px;">Sanad / Pembimbing:</span>
          <strong>${escapeHtml(item.sanadSyaikh || 'KH. Jauharul Afif, Lc. M.Ag')}</strong>
        </div>
        <div>
          <span style="color:#64748b; display:block; font-size:11px;">Sekolah Formal Pondok:</span>
          <strong>${escapeHtml(item.sekolahAsalPondok || '-')}</strong>
        </div>
        <div>
          <span style="color:#64748b; display:block; font-size:11px;">Tahun Wisuda / Lulus:</span>
          <strong>Tahun ${escapeHtml(String(item.tahunLulus || '-'))}</strong>
        </div>
      </div>
    </div>

    <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:18px; margin-bottom:16px;">
      <h4 style="font-size:13.5px; font-weight:800; color:#1e293b; margin-bottom:12px; display:flex; align-items:center; gap:6px;">
        <span>🏛️</span> Kiprah &amp; Studi Lanjutan Saat Ini:
      </h4>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; font-size:12.5px;">
        <div>
          <span style="color:#64748b; display:block; font-size:11px;">Perguruan Tinggi / Lembaga:</span>
          <strong>${escapeHtml(item.lanjutanStudi || '-')}</strong>
        </div>
        <div>
          <span style="color:#64748b; display:block; font-size:11px;">Program Studi / Jurusan:</span>
          <strong>${escapeHtml(item.jurusan || '-')}</strong>
        </div>
        <div>
          <span style="color:#64748b; display:block; font-size:11px;">Aktivitas / Profesi:</span>
          <strong>${escapeHtml(item.profesiSaatIni || '-')}</strong>
        </div>
        <div>
          <span style="color:#64748b; display:block; font-size:11px;">Domisili / Kota:</span>
          <strong>${escapeHtml(item.domisili || '-')}</strong>
        </div>
      </div>
    </div>

    ${item.pesan ? `
      <div style="background:#f0fdf4; border:1.5px solid #bbf7d0; border-radius:14px; padding:16px;">
        <h4 style="font-size:13px; font-weight:800; color:#166534; margin-bottom:6px; display:flex; align-items:center; gap:6px;">
          <span>💬</span> Pesan &amp; Motivasi untuk Santri:
        </h4>
        <p style="font-size:12.5px; font-style:italic; color:#1e3a8a; margin:0; line-height:1.6;">
          "${escapeHtml(item.pesan)}"
        </p>
      </div>
    ` : ''}
  `;

  modal.classList.add('active');
}

function closeModalAlumniDetail(e) {
  if (e && e.target !== e.currentTarget && e.target.tagName !== 'BUTTON') return;
  const modal = document.getElementById('modalAlumniDetail');
  if (modal) modal.classList.remove('active');
}

// ================= ADMIN-GATED ALUMNI CRUD & EXCEL =================
function openModalFormAlumni(editId) {
  if (!isAlumniAdminUnlocked) {
    openModalVerifikasiAdminAlumni();
    return;
  }

  const modal = document.getElementById('modalFormAlumni');
  const title = document.getElementById('modalFormAlumniTitle');
  const form = document.getElementById('formUpdateAlumni');
  const hiddenId = document.getElementById('almEditId');

  if (hiddenId) hiddenId.value = '';
  if (form) form.reset();

  if (editId) {
    const item = WebState.alumni.find(a => a.id === editId);
    if (item) {
      if (title) title.textContent = "Edit Data Alumni (" + item.name + ")";
      if (hiddenId) hiddenId.value = item.id;
      if (document.getElementById('almNama')) document.getElementById('almNama').value = item.name || '';
      if (document.getElementById('almJK')) document.getElementById('almJK').value = item.gender || 'L';
      if (document.getElementById('almTahun')) document.getElementById('almTahun').value = item.tahunLulus || 2025;
      if (document.getElementById('almCapaian')) document.getElementById('almCapaian').value = item.statusTahfidz || '30_juz';
      if (document.getElementById('almSekolahFormal')) document.getElementById('almSekolahFormal').value = item.sekolahAsalPondok || '';
      if (document.getElementById('almWa')) document.getElementById('almWa').value = item.kontakWa || '';
      if (document.getElementById('almKampus')) document.getElementById('almKampus').value = item.lanjutanStudi || '';
      if (document.getElementById('almJurusan')) document.getElementById('almJurusan').value = item.jurusan || '';
      if (document.getElementById('almProfesi')) document.getElementById('almProfesi').value = item.profesiSaatIni || '';
      if (document.getElementById('almDomisili')) document.getElementById('almDomisili').value = item.domisili || '';
      if (document.getElementById('almPesan')) document.getElementById('almPesan').value = item.pesan || '';
    }
  } else {
    if (title) title.textContent = "Tambah Data Lulusan / Alumni Baru";
  }

  if (modal) modal.classList.add('active');
}

function closeModalFormAlumni(e) {
  if (e && e.target !== e.currentTarget && e.target.tagName !== 'BUTTON') return;
  const modal = document.getElementById('modalFormAlumni');
  if (modal) modal.classList.remove('active');
}

function submitFormAlumni(e) {
  e.preventDefault();
  if (!isAlumniAdminUnlocked) {
    openModalVerifikasiAdminAlumni();
    return;
  }

  const editId = document.getElementById('almEditId')?.value.trim();
  const nama = document.getElementById('almNama')?.value.trim();
  const jk = document.getElementById('almJK')?.value || 'L';
  const tahun = parseInt(document.getElementById('almTahun')?.value || '2025', 10);
  const capaian = document.getElementById('almCapaian')?.value || '30_juz';
  const sekolah = document.getElementById('almSekolahFormal')?.value.trim() || "MA Mamba'ul Ma'arif Denanyar";
  const wa = document.getElementById('almWa')?.value.trim() || '';
  const kampus = document.getElementById('almKampus')?.value.trim() || '';
  const jurusan = document.getElementById('almJurusan')?.value.trim() || '';
  const profesi = document.getElementById('almProfesi')?.value.trim() || '';
  const domisili = document.getElementById('almDomisili')?.value.trim() || '';
  const pesan = document.getElementById('almPesan')?.value.trim() || '';

  if (!nama) {
    showToast('Silakan isi nama lengkap alumni.', 'error');
    return;
  }

  const programDesc = capaian === '30_juz' ? 'Tahfidz 30 Juz Bersanad' : (capaian === 'binnadzor' ? 'Wisuda Binnadzor Fashahah' : "Tahfidz Al-Qur'an");

  if (editId) {
    // Mode Edit
    const idx = WebState.alumni.findIndex(a => a.id === editId);
    if (idx >= 0) {
      WebState.alumni[idx] = {
        ...WebState.alumni[idx],
        name: nama,
        gender: jk,
        angkatan: `Angkatan ${tahun}`,
        tahunLulus: tahun,
        programTahfidz: programDesc,
        statusTahfidz: capaian,
        sekolahAsalPondok: sekolah,
        lanjutanStudi: kampus,
        jurusan: jurusan,
        profesiSaatIni: profesi || 'Alumni Santri',
        domisili: domisili,
        pesan: pesan,
        kontakWa: wa
      };
      showToast(`Data alumni ${nama} berhasil diperbarui!`, 'success');
    }
  } else {
    // Mode Tambah Baru
    const newAlumnus = {
      id: 'alm-' + Date.now(),
      name: nama,
      gender: jk,
      angkatan: `Angkatan ${tahun}`,
      tahunLulus: tahun,
      programTahfidz: programDesc,
      statusTahfidz: capaian,
      sanadSyaikh: 'KH. Jauharul Afif, Lc. M.Ag / Hj. Mazidatul Faizah, M.Si',
      sekolahAsalPondok: sekolah,
      lanjutanStudi: kampus,
      jurusan: jurusan,
      profesiSaatIni: profesi || 'Alumni Santri',
      domisili: domisili,
      foto: '',
      pesan: pesan,
      kontakWa: wa
    };
    if (!Array.isArray(WebState.alumni)) WebState.alumni = [];
    WebState.alumni.unshift(newAlumnus);
    showToast(`Alhamdulillah! Data alumni ${nama} berhasil ditambahkan ke direktori.`, 'success');
  }

  try {
    localStorage.setItem(STORAGE_KEYS.ALUMNI, JSON.stringify(WebState.alumni));
  } catch (err) {}

  renderAlumni();
  closeModalFormAlumni();
  document.getElementById('formUpdateAlumni')?.reset();
}

function editAlumni(id) {
  openModalFormAlumni(id);
}

function hapusAlumni(id) {
  if (!isAlumniAdminUnlocked) {
    openModalVerifikasiAdminAlumni();
    return;
  }
  const idx = WebState.alumni.findIndex(a => a.id === id);
  if (idx < 0) return;
  const item = WebState.alumni[idx];

  if (confirm(`Apakah Anda yakin ingin menghapus data alumni ananda ${item.name || ''}?`)) {
    WebState.alumni.splice(idx, 1);
    try {
      localStorage.setItem(STORAGE_KEYS.ALUMNI, JSON.stringify(WebState.alumni));
    } catch (e) {}
    renderAlumni();
    showToast(`Data alumni ${item.name} berhasil dihapus.`, "info");
  }
}

// ================= EXPORT & IMPORT EXCEL ALUMNI =================
function eksporAlumniExcel() {
  if (!isAlumniAdminUnlocked) {
    openModalVerifikasiAdminAlumni();
    return;
  }
  const all = Array.isArray(WebState.alumni) ? WebState.alumni : [];
  if (all.length === 0) {
    showToast("Belum ada data alumni untuk diekspor ke Excel.", "warning");
    return;
  }

  if (typeof XLSX === 'undefined') {
    showToast("Modul Excel (XLSX) sedang dimuat, silakan coba sesaat lagi.", "warning");
    return;
  }

  const headers = [
    'No', 'Nama Lengkap & Gelar', 'Jenis Kelamin', 'Tahun Lulus', 'Angkatan',
    'Capaian Tahfidz', 'Sanad / Pembimbing', 'Sekolah di Pondok', 'Kampus / Lembaga Lanjutan',
    'Jurusan / Prodi', 'Aktivitas / Profesi', 'Domisili / Kota', 'Nomor WhatsApp', 'Pesan / Kesan'
  ];

  const rows = all.map((a, idx) => [
    idx + 1,
    a.name || '',
    a.gender === 'P' ? 'Perempuan (Putri)' : 'Laki-laki (Putra)',
    a.tahunLulus || '',
    a.angkatan || `Angkatan ${a.tahunLulus || ''}`,
    a.programTahfidz || (a.statusTahfidz === '30_juz' ? 'Tahfidz 30 Juz Bersanad' : 'Wisuda Binnadzor Fashahah'),
    a.sanadSyaikh || '',
    a.sekolahAsalPondok || '',
    a.lanjutanStudi || '',
    a.jurusan || '',
    a.profesiSaatIni || '',
    a.domisili || '',
    a.kontakWa || '',
    a.pesan || ''
  ]);

  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  ws['!cols'] = [
    { wch: 6 }, { wch: 28 }, { wch: 18 }, { wch: 12 }, { wch: 18 },
    { wch: 25 }, { wch: 28 }, { wch: 26 }, { wch: 28 },
    { wch: 24 }, { wch: 25 }, { wch: 20 }, { wch: 16 }, { wch: 40 }
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Data Alumni");
  const filename = `Data_Lulusan_Alumni_Sunan_Bonang_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(wb, filename);
  showToast("Alhamdulillah! Seluruh data alumni berhasil diekspor ke file Excel (.xlsx).", "success");
}

function unduhTemplateExcelAlumni() {
  if (typeof XLSX === 'undefined') {
    showToast("Modul Excel (XLSX) belum siap.", "warning");
    return;
  }
  const headers = [
    'Nama Lengkap & Gelar', 'Jenis Kelamin (L/P)', 'Tahun Lulus', 'Angkatan',
    'Capaian Tahfidz (30_juz / binnadzor)', 'Sanad / Pembimbing', 'Sekolah di Pondok',
    'Kampus / Lembaga Lanjutan', 'Jurusan / Prodi', 'Aktivitas / Profesi',
    'Domisili / Kota', 'Nomor WhatsApp', 'Pesan / Kesan'
  ];
  const sampleRow = [
    'Contoh: Ahmad Fauzi, S.Ag.', 'L', 2024, 'Angkatan III (2024)',
    'Tahfidz 30 Juz Bersanad', 'KH. Jauharul Afif, Lc. M.Ag', "MA Mamba'ul Ma'arif Denanyar",
    'UIN Sunan Kalijaga', "Ilmu Al-Qur'an dan Tafsir", 'Pengajar Tahfidz',
    'Yogyakarta', '081234567890', "Barokah Al-Qur'an membimbing langkah hidup."
  ];
  const ws = XLSX.utils.aoa_to_sheet([headers, sampleRow]);
  ws['!cols'] = [
    { wch: 25 }, { wch: 18 }, { wch: 14 }, { wch: 20 },
    { wch: 25 }, { wch: 26 }, { wch: 26 },
    { wch: 25 }, { wch: 25 }, { wch: 22 },
    { wch: 18 }, { wch: 16 }, { wch: 35 }
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Template Impor");
  XLSX.writeFile(wb, "Template_Impor_Alumni_Sunan_Bonang.xlsx");
  showToast("Template Excel impor alumni berhasil diunduh!", "info");
}

function triggerImporAlumniExcel() {
  if (!isAlumniAdminUnlocked) {
    openModalVerifikasiAdminAlumni();
    return;
  }
  const fileInput = document.getElementById('fileInputAlumniExcel');
  if (fileInput) {
    fileInput.value = '';
    fileInput.click();
  }
}

function prosesImporAlumniExcel(e) {
  const file = e.target.files[0];
  if (!file) return;

  if (typeof XLSX === 'undefined') {
    showToast("Modul XLSX belum dimuat. Silakan muat ulang halaman.", "error");
    return;
  }

  const reader = new FileReader();
  reader.onload = function(evt) {
    try {
      const data = evt.target.result;
      const workbook = XLSX.read(data, { type: 'binary' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const rawRows = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

      if (!rawRows || rawRows.length < 2) {
        showToast("File Excel tidak memiliki baris data yang valid.", "warning");
        return;
      }

      // Baris 0 adalah header, cari index kolom yang sesuai
      const headerRow = rawRows[0].map(h => String(h || '').toLowerCase().trim());
      
      const getColIdx = (patterns) => {
        return headerRow.findIndex(h => patterns.some(p => h.includes(p)));
      };

      const idxNama = getColIdx(['nama', 'name']);
      const idxJK = getColIdx(['jenis kelamin', 'jk', 'gender', 'l/p']);
      const idxTahun = getColIdx(['tahun', 'thn', 'year']);
      const idxAngkatan = getColIdx(['angkatan']);
      const idxCapaian = getColIdx(['capaian', 'tahfidz', 'status']);
      const idxSanad = getColIdx(['sanad', 'pembimbing']);
      const idxSekolah = getColIdx(['sekolah', 'almamater']);
      const idxKampus = getColIdx(['kampus', 'universitas', 'ptn', 'studi']);
      const idxJurusan = getColIdx(['jurusan', 'prodi']);
      const idxProfesi = getColIdx(['profesi', 'aktivitas', 'pekerjaan']);
      const idxDomisili = getColIdx(['domisili', 'kota']);
      const idxWa = getColIdx(['wa', 'whatsapp', 'telepon', 'hp']);
      const idxPesan = getColIdx(['pesan', 'kesan', 'motivasi']);

      if (idxNama === -1) {
        showToast("Kolom 'Nama' tidak ditemukan di baris header Excel.", "error");
        return;
      }

      let importedCount = 0;
      const newItems = [];

      for (let i = 1; i < rawRows.length; i++) {
        const row = rawRows[i];
        if (!row || !row[idxNama] || String(row[idxNama]).trim() === '') continue;

        const nama = String(row[idxNama]).trim();
        // Skip template contoh
        if (nama.toLowerCase().startsWith('contoh:')) continue;

        const jkRaw = idxJK >= 0 && row[idxJK] ? String(row[idxJK]).toUpperCase().trim() : 'L';
        const jk = (jkRaw.includes('P') || jkRaw.includes('PEREMPUAN') || jkRaw.includes('PUTRI')) ? 'P' : 'L';
        const tahunRaw = idxTahun >= 0 && row[idxTahun] ? parseInt(String(row[idxTahun]).replace(/\D/g, ''), 10) : 2025;
        const tahun = isNaN(tahunRaw) ? 2025 : tahunRaw;
        const angkatan = idxAngkatan >= 0 && row[idxAngkatan] ? String(row[idxAngkatan]).trim() : `Angkatan ${tahun}`;
        const capaianRaw = idxCapaian >= 0 && row[idxCapaian] ? String(row[idxCapaian]).trim() : '';
        const is30 = capaianRaw.toLowerCase().includes('30') || capaianRaw.toLowerCase().includes('khatam');
        const statusTahfidz = is30 ? '30_juz' : (capaianRaw.toLowerCase().includes('bin') ? 'binnadzor' : 'tahfidz_sebagian');

        newItems.push({
          id: 'alm-' + Date.now() + '-' + i,
          name: nama,
          gender: jk,
          angkatan: angkatan,
          tahunLulus: tahun,
          programTahfidz: is30 ? 'Tahfidz 30 Juz Bersanad' : 'Wisuda Binnadzor Fashahah',
          statusTahfidz: statusTahfidz,
          sanadSyaikh: idxSanad >= 0 && row[idxSanad] ? String(row[idxSanad]).trim() : 'KH. Jauharul Afif, Lc. M.Ag / Hj. Mazidatul Faizah, M.Si',
          sekolahAsalPondok: idxSekolah >= 0 && row[idxSekolah] ? String(row[idxSekolah]).trim() : "MA Mamba'ul Ma'arif Denanyar",
          lanjutanStudi: idxKampus >= 0 && row[idxKampus] ? String(row[idxKampus]).trim() : '',
          jurusan: idxJurusan >= 0 && row[idxJurusan] ? String(row[idxJurusan]).trim() : '',
          profesiSaatIni: idxProfesi >= 0 && row[idxProfesi] ? String(row[idxProfesi]).trim() : 'Alumni Santri',
          domisili: idxDomisili >= 0 && row[idxDomisili] ? String(row[idxDomisili]).trim() : '',
          kontakWa: idxWa >= 0 && row[idxWa] ? String(row[idxWa]).trim() : '',
          pesan: idxPesan >= 0 && row[idxPesan] ? String(row[idxPesan]).trim() : '',
          foto: ''
        });
        importedCount++;
      }

      if (importedCount === 0) {
        showToast("Tidak ada baris data alumni yang valid untuk diimpor.", "warning");
        return;
      }

      if (!Array.isArray(WebState.alumni)) WebState.alumni = [];
      WebState.alumni = [...newItems, ...WebState.alumni];
      try {
        localStorage.setItem(STORAGE_KEYS.ALUMNI, JSON.stringify(WebState.alumni));
      } catch (e) {}

      renderAlumni();
      showToast(`Alhamdulillah! Berhasil mengimpor ${importedCount} data alumni dari Excel!`, "success");
    } catch (err) {
      console.error(err);
      showToast("Terjadi kesalahan saat memproses file Excel: " + err.message, "error");
    }
  };
  reader.readAsBinaryString(file);
}

// Global window exposure
window.checkAlumniAdminStatus = checkAlumniAdminStatus;
window.toggleAlumniAdminMode = toggleAlumniAdminMode;
window.openModalVerifikasiAdminAlumni = openModalVerifikasiAdminAlumni;
window.closeModalVerifikasiAdminAlumni = closeModalVerifikasiAdminAlumni;
window.verifikasiPinAdminAlumni = verifikasiPinAdminAlumni;
window.renderAlumni = renderAlumni;
window.switchAlumniFilterPill = switchAlumniFilterPill;
window.handleAlumniSearch = handleAlumniSearch;
window.handleAlumniAngkatanChange = handleAlumniAngkatanChange;
window.switchAlumniViewMode = switchAlumniViewMode;
window.resetAlumniFilter = resetAlumniFilter;
window.openModalAlumniDetail = openModalAlumniDetail;
window.closeModalAlumniDetail = closeModalAlumniDetail;
window.openModalFormAlumni = openModalFormAlumni;
window.closeModalFormAlumni = closeModalFormAlumni;
window.submitFormAlumni = submitFormAlumni;
window.editAlumni = editAlumni;
window.hapusAlumni = hapusAlumni;
window.eksporAlumniExcel = eksporAlumniExcel;
window.unduhTemplateExcelAlumni = unduhTemplateExcelAlumni;
window.triggerImporAlumniExcel = triggerImporAlumniExcel;
window.prosesImporAlumniExcel = prosesImporAlumniExcel;

// ================= MODE SIMULASI SEMENTARA PSB (?demo=psb) =================
function createPsbDemoSampleImage(title, subtitle, accentColor) {
  try {
    const c = document.createElement('canvas');
    c.width = 480;
    c.height = 300;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f7f5f0';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = accentColor || '#0f4c3a';
    ctx.fillRect(0, 0, c.width, 58);
    ctx.strokeStyle = '#c4b89f';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, c.width - 20, c.height - 20);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, c.width / 2, 37);
    ctx.fillStyle = '#1f2522';
    ctx.font = 'bold 18px Arial, sans-serif';
    ctx.fillText(subtitle, c.width / 2, 145);
    ctx.fillStyle = '#636a65';
    ctx.font = '14px Arial, sans-serif';
    ctx.fillText('BERKAS CONTOH — MODE SIMULASI SEMENTARA', c.width / 2, 185);
    ctx.fillText('Tidak dikirim ke Google Drive / Firebase asli', c.width / 2, 212);
    return c.toDataURL('image/jpeg', 0.72);
  } catch (e) {
    return 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
  }
}

function autoFillPsbDemo(gender = 'L') {
  const isPutri = gender === 'P';
  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.removeAttribute('readonly');
    el.value = val;
  };

  if (typeof navigateToPsb === 'function') navigateToPsb('form');

  setVal('psbNama', isPutri ? 'Zahra Aulia Rahmah (Simulasi)' : 'Muhammad Zaki Pratama (Simulasi)');
  setVal('psbNamaPanggilan', isPutri ? 'Zahra' : 'Zaki');
  setVal('psbNoKK', isPutri ? '3517092204150008' : '3517081405140003');
  setVal('psbNik', isPutri ? '3517095506140002' : '3517081903140001');
  setVal('psbNisn', isPutri ? '0148876543' : '0147654321');
  setVal('psbTempatLahir', isPutri ? 'Kediri' : 'Jombang');
  setVal('psbTanggalLahir', isPutri ? '2014-06-15' : '2014-03-19');
  if (typeof selectPsbGender === 'function') selectPsbGender(isPutri ? 'P' : 'L');
  setVal('psbAnakKe', isPutri ? '2' : '1');
  setVal('psbJumlahSaudara', isPutri ? '3' : '2');
  setVal('psbRiwayatPenyakit', 'Tidak ada');
  setVal('psbAlamat', isPutri
    ? 'Jl. Merdeka No. 18, Dusun Krajan RT 003 RW 002, Desa Pare, Kec. Pare, Kab. Kediri, Jawa Timur'
    : 'Jl. KH. Wahid Hasyim No. 45, Dusun Denanyar Utara RT 002 RW 001, Desa Denanyar, Kec. Jombang, Kab. Jombang, Jawa Timur');
  setVal('psbKodePos', isPutri ? '64211' : '61416');

  setVal('psbAsalSekolah', isPutri ? 'MI Al-Falah Pare' : 'SDIT Al-Ummah Jombang');
  setVal('psbAlamatSekolahAsal', isPutri ? 'Kec. Pare, Kab. Kediri' : 'Kec. Jombang, Kab. Jombang');
  setVal('psbSekolahTujuan', isPutri ? 'MTs MM Denanyar' : 'MTsN 4 Denanyar');
  setVal('psbKelasTujuan', 'Kelas 7 MTs');
  setVal('psbStatusDaftarSekolah', 'Sudah Mendaftar');
  setVal('psbRiwayatHafalan', isPutri ? 'Sudah hafal Juz 30 & QS. Al-Mulk' : 'Sudah hafal Juz 30 (setengah juz)');

  setVal('psbNamaAyah', isPutri ? 'H. Ahmad Sholihin' : 'Bpk. Hendra Kusuma');
  setVal('psbNoKtpAyah', isPutri ? '3517091205800001' : '3517080408810004');
  setVal('psbNoHpAyah', isPutri ? '081233445566' : '081299887766');
  setVal('psbPendidikanAyah', 'S1');
  setVal('psbPekerjaanAyah', isPutri ? 'Guru Madrasah' : 'Wiraswasta');
  setVal('psbPenghasilanAyah', 'Rp 2.000.000 - Rp 5.000.000');

  setVal('psbNamaIbu', isPutri ? 'Hj. Nurul Hidayah' : 'Ibu Siti Fatimah');
  setVal('psbNoKtpIbu', isPutri ? '3517095108830002' : '3517084809840005');
  setVal('psbNoHpIbu', isPutri ? '081233445577' : '081299887755');
  setVal('psbPendidikanIbu', 'S1');
  setVal('psbPekerjaanIbu', 'Ibu Rumah Tangga');
  setVal('psbPenghasilanIbu', 'Tidak Berpenghasilan');
  setVal('psbNoWa', isPutri ? '081233445566' : '081299887766');

  const sampleName = isPutri ? 'Zahra Aulia Rahmah' : 'Muhammad Zaki Pratama';
  const docs = [
    { fileId: 'psbFotoSantri', hiddenId: 'base64FotoSantri', prevId: 'previewFotoSantri', title: 'PAS FOTO 3x4', color: '#0f4c3a' },
    { fileId: 'psbFotoKK', hiddenId: 'base64FotoKK', prevId: 'previewFotoKK', title: 'KARTU KELUARGA (KK)', color: '#1d4ed8' },
    { fileId: 'psbFotoKTP', hiddenId: 'base64FotoKTP', prevId: 'previewFotoKTP', title: 'KTP AYAH KANDUNG', color: '#047857' },
    { fileId: 'psbFotoKtpIbu', hiddenId: 'base64FotoKtpIbu', prevId: 'previewFotoKtpIbu', title: 'KTP IBU KANDUNG', color: '#9d174d' },
    { fileId: 'psbFotoAkta', hiddenId: 'base64FotoAkta', prevId: 'previewFotoAkta', title: 'AKTA KELAHIRAN', color: '#87601f' }
  ];
  docs.forEach(doc => {
    const fEl = document.getElementById(doc.fileId);
    if (fEl) fEl.removeAttribute('required');
    const hEl = document.getElementById(doc.hiddenId);
    if (hEl) hEl.value = createPsbDemoSampleImage(doc.title, sampleName, doc.color);
    const pEl = document.getElementById(doc.prevId);
    if (pEl) {
      pEl.style.display = 'block';
      pEl.style.color = '#059669';
      pEl.textContent = `✓ Berkas contoh (${doc.title}) siap disimulasikan`;
    }
  });

  if (typeof showToast === 'function') {
    showToast(`Data contoh PSB ${isPutri ? 'Putri' : 'Putra'} + 5 berkas sudah terisi! Silakan cek formulir lalu klik tombol "Kirim Pendaftaran Online Sekarang".`, 'info');
  }
}
window.autoFillPsbDemo = autoFillPsbDemo;

function renderPsbDemoSpreadsheetPreview(p) {
  const host = document.getElementById('buktiPembayaranContainer');
  if (!host || !p) return;
  host.style.display = 'block';
  host.innerHTML = `
    <div style="background:#f9f3e5; border:1.5px solid #dfcca4; border-radius:11px; padding:12px 14px; font-size:11.5px; color:#3a403c; line-height:1.55;">
      <div style="font-weight:800; color:#87601f; margin-bottom:6px;">
        PREVIEW HASIL INPUT (DATA YANG MASUK KE GOOGLE SPREADSHEET &amp; ADMIN)
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:4px 10px; font-size:11px;">
        <div><strong>No. Reg:</strong> ${escapeHtml(p.noRegistrasi)}</div>
        <div><strong>Tujuan Sheet:</strong> ${p.jenisKelamin === 'P' ? 'Spreadsheet Putri (37 kolom, Jawaban Formulir 1)' : 'Spreadsheet Putra (36 kolom, Form Responses 1)'}</div>
        <div><strong>No. KK:</strong> ${escapeHtml(p.noKk)}</div>
        <div><strong>NIK:</strong> ${escapeHtml(p.nik)}</div>
        <div><strong>NISN:</strong> ${escapeHtml(p.nisn)}</div>
        <div><strong>Kode Pos:</strong> ${escapeHtml(p.kodePos || '-')}</div>
        <div style="grid-column:1 / -1;"><strong>Alamat:</strong> ${escapeHtml(p.alamat)}</div>
        <div style="grid-column:1 / -1;"><strong>Berkas Drive:</strong> 5 dokumen (Pas Foto, KK, KTP Ayah, KTP Ibu, Akta) siap diunggah otomatis</div>
      </div>
      <div style="margin-top:8px; display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" onclick="closeModalBuktiPSB(); openModalDataPendaftar();" style="background:#0f4c3a; color:#fff; border:none; border-radius:8px; padding:6px 11px; font-size:11.5px; font-weight:700; cursor:pointer;">
          Lihat di Tabel Hasil Input PSB →
        </button>
      </div>
    </div>
  `;
}

function initPsbDemoSimulation() {
  window.isPsbDemoMode = true;
  WebState.psbPendaftar = [];

  let banner = document.getElementById('psbDemoSimBanner');
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'psbDemoSimBanner';
    banner.style.cssText = 'background:#fef08a; color:#422006; border-bottom:1.5px solid #eab308; padding:9px 12px; font-size:12px; display:flex; align-items:center; justify-content:center; flex-wrap:wrap; gap:6px; position:sticky; top:0; z-index:100050; text-align:center;';
    banner.innerHTML = `
      <span><strong>SIMULASI PSB</strong> (Aman di memori):</span>
      <button type="button" onclick="autoFillPsbDemo('L')" style="background:#0a3629; color:#fff; border:none; border-radius:999px; padding:4px 10px; font-size:11.5px; font-weight:700; cursor:pointer;">1. Isi Contoh Putra</button>
      <button type="button" onclick="autoFillPsbDemo('P')" style="background:#9d174d; color:#fff; border:none; border-radius:999px; padding:4px 10px; font-size:11.5px; font-weight:700; cursor:pointer;">2. Isi Contoh Putri</button>
      <button type="button" onclick="openModalDataPendaftar()" style="background:#fff; color:#0a3629; border:1px solid #0a3629; border-radius:999px; padding:3px 10px; font-size:11.5px; font-weight:700; cursor:pointer;">Hasil Input (<span id="countPendaftarBadge">0</span>)</button>
      <span style="opacity:0.4;">|</span>
      <a href="panel-ustadz.html?demo=ustadz" style="background:#fff; color:#1f2522; border:1px solid #a16207; text-decoration:none; border-radius:999px; padding:3px 9px; font-size:11px; font-weight:700;">Panel Ustadz</a>
      <a href="admin-tahfidz.html?demo=pengurus" style="background:#fff; color:#1f2522; border:1px solid #a16207; text-decoration:none; border-radius:999px; padding:3px 9px; font-size:11px; font-weight:700;">Keamanan &amp; Ubudiyah</a>
      <a href="portal-wali.html?demo=wali" style="background:#fff; color:#1f2522; border:1px solid #a16207; text-decoration:none; border-radius:999px; padding:3px 9px; font-size:11px; font-weight:700;">Portal Wali</a>
      <a href="index.html" style="background:#422006; color:#fef08a; text-decoration:none; border-radius:999px; padding:3px 9px; font-size:11px; font-weight:700;">Keluar</a>
    `;
    document.body.insertBefore(banner, document.body.firstChild);
  }

  setTimeout(() => {
    if (typeof navigateToPsb === 'function') navigateToPsb('form');
    autoFillPsbDemo('L');
  }, 150);
}
window.initPsbDemoSimulation = initPsbDemoSimulation;
