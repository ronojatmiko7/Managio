import { track } from './beta.js';

// Painkiller flow: one situation question, four diagnostic taps, then the script.
// The answers are translated into the 7-answer shape that engine.js already understands,
// so the diagnosis, scripts, plan and Poin Kunci stay exactly as they were.

export const UNNAMED = 'Anggota tim';
export const isUnnamed = (m) => Boolean(m?.rescue?.unnamed);
// First name for display; a team member without a name is simply "anggota tim"
// Name shown in lists: an unnamed member is told apart by the situation it was created for
export const displayName = (m) => {
  if (!isUnnamed(m)) return m?.name ?? '';
  const sit = SITUATIONS.find((x) => x.id === m?.rescue?.situation);
  return sit ? `Anggota tim · ${sit.short}` : UNNAMED;
};
export const firstName = (m) => (isUnnamed(m) ? 'anggota tim' : (m?.name ?? '').split(' ')[0]);

// problem = index into engine.js PROBLEM; phrase and short override the wording in scripts and chips.
// tip = extra guidance that the generic scripts do not cover (DRAFT, to be reviewed by Rono).
// Situation picked on the landing page; the app opens straight on the next question after signup
export const LP_SITUATION_KEY = 'managio.lpSituation.v1';

// Lines from the book (Buku Panduan Lengkap Mengelola Karyawan Bermasalah): the Lampiran scripts word for word,
// and for Bab 7 the chapter's own preparation and interview steps, shortened.
// book = the chapter a situation comes from; hrd = show the HRD notice; investigate = skip the four taps.
const BOOK = {
  bab3: {
    chapter: 'Bab 3', title: 'Beda Usia, Beda Cara: Mengelola Karyawan Generasi Z',
    lines: [
      'Pembuka: “Saya mau membahas pekerjaanmu minggu ini. Sebelumnya, saya ingin bilang bahwa [hasil kerja spesifik] berdampak besar bagi tim, yaitu [dampak].”',
      'Pertanyaan: “Menurutmu, cara kerja seperti apa yang membuat kamu paling produktif?” dan “Bagian mana dari aturan kita yang paling sulit kamu jalankan, dan apa alasannya?”',
      'Kesepakatan: “Kita sepakati hasil akhirnya [target dan tenggat], dan kita check-in singkat lewat chat setiap [jam]. Cara kamu mengerjakannya saya serahkan kepadamu.”',
      'Tindak lanjut: Check-in lima menit setiap hari selama dua minggu pertama.',
    ],
  },
  bab4: {
    chapter: 'Bab 4', title: 'Sulit Berubah? Mengelola Karyawan Senior yang Menolak Inovasi', formalAlready: true,
    lines: [
      'Pembuka: “Pak/Bu, pengalaman Bapak/Ibu selama [X] tahun di bidang ini sangat berharga, dan justru karena itu saya ingin minta saran.”',
      'Pertanyaan: “Menurut pengalaman Bapak/Ibu, apa risiko terbesar dari perubahan ini?” dan “Bagian mana yang menurut Bapak/Ibu paling perlu kita jaga agar tidak rusak?”',
      'Kesepakatan: “Saya ingin Bapak/Ibu memegang peran [validator, mentor, atau penguji] dalam perubahan ini, dengan tugas pertama [tugas spesifik] paling lambat [tanggal].”',
      'Tindak lanjut: Minta laporan singkat dari tugas pertama tersebut, lalu berikan pengakuan di depan tim.',
    ],
  },
  bab5: {
    chapter: 'Bab 5', title: 'Karyawan Hebat, tetapi Sikapnya Toksik (The Toxic Star)',
    lines: [
      'Pembuka: “Capaianmu bulan ini [angka], dan kami sangat menghargainya. Hari ini saya ingin membahas satu hal yang terpisah dari capaian tersebut, yaitu perilakumu di [kejadian spesifik].”',
      'Pertanyaan: “Bagaimana kamu melihat kejadian tersebut?” dan “Menurutmu, apa dampaknya terhadap orang-orang yang bekerja denganmu?”',
      'Kesepakatan: “Mulai hari ini, [perilaku yang diharapkan]. [Perilaku garis merah] tidak bisa diterima, dan jika terjadi lagi, prosesnya akan berlanjut sesuai peraturan perusahaan.”',
      'Tindak lanjut: Catat setiap insiden dan tinjau bersama HRD setiap dua minggu.',
    ],
  },
  bab6: {
    chapter: 'Bab 6', title: 'Menangani Karyawan yang Tidak Disiplin',
    lines: [
      'Pembuka: “Berdasarkan data absensi, kamu terlambat [jumlah] kali dalam [periode], yaitu pada tanggal [tanggal]. Saya ingin memahami apa yang sedang terjadi.”',
      'Pertanyaan: “Apa yang membuat kamu kesulitan datang tepat waktu?” dan “Apa yang bisa membantu kamu datang tepat waktu secara konsisten?”',
      'Kesepakatan: “Dalam [dua minggu] ke depan, kita sepakat kamu datang paling lambat pukul [jam]. Dari sisi saya, saya akan membantu dengan [dukungan].”',
      'Tindak lanjut: Kirimkan rekap kesepakatan lewat email pada hari yang sama, lalu tinjau kembali setelah dua minggu.',
    ],
  },
  bab7: {
    chapter: 'Bab 7', title: 'Menghadapi Karyawan yang Tidak Jujur', formalAlready: true, intro: 'Jalankan langkah-langkah dari buku ini sebelum dan saat wawancara klarifikasi.',
    lines: [
      'Tetap tenang dan jaga kerahasiaan. Jangan membahas kecurigaan Anda dengan karyawan lain, termasuk teman dekat Anda di kantor.',
      'Kumpulkan bukti awal bersama satu atau dua orang terpercaya, misalnya HRD atau Kepala Keuangan. Carilah pola, karena satu insiden saja belum cukup untuk menarik kesimpulan.',
      'Evaluasi risikonya. Jika kerugiannya besar atau sudah masuk ranah pidana, libatkan konsultan hukum atau auditor eksternal sebelum Anda melakukan wawancara apa pun.',
      'Saat wawancara, hadirkan minimal dua perwakilan manajemen atau HRD, tunjukkan bukti secara bertahap, beri ia kesempatan penuh untuk menjelaskan, dan catat semua pernyataannya.',
    ],
  },
  bab8: {
    chapter: 'Bab 8', title: 'Mengelola Karyawan Berkinerja Rendah (Low Performer)',
    lines: [
      'Pembuka: “Saya ingin membantu kamu mencapai target [target]. Saat ini capaianmu [capaian]. Mari kita cari tahu bersama apa yang menghambat.”',
      'Pertanyaan: “Tolong tunjukkan langkah demi langkah bagaimana kamu mengerjakan [tugas].” dan “Di tahap mana waktumu paling banyak habis?”',
      'Kesepakatan: “Dalam [periode], targetmu adalah [target terukur]. Kamu akan mendapatkan [dukungan], dan kita akan meninjau perkembangannya setiap [hari dan jam].”',
      'Tindak lanjut: Tuangkan kesepakatan ke dalam dokumen PIP yang ditinjau HRD dan ditandatangani kedua belah pihak.',
    ],
  },
  bab9: {
    chapter: 'Bab 9', title: 'Meredakan Ketegangan: Mengelola Konflik Antarkaryawan',
    lines: [
      'Pembuka pertemuan terpisah: “Saya melihat ada ketegangan antara kamu dan [nama]. Saya ingin mendengar pandanganmu tentang situasi ini, tanpa mencari siapa yang salah.”',
      'Pembuka pertemuan bersama: “Tujuan kita satu, yaitu [tujuan pekerjaan]. Kita pakai dua aturan: tidak memotong pembicaraan, dan fokus pada perilaku.”',
      'Pertanyaan: “Agar situasi ini tidak terulang minggu depan, apa yang perlu kita sepakati bersama?”',
      'Kesepakatan dan tindak lanjut: Tuliskan aturan komunikasi yang disepakati, kirimkan kepada kedua pihak, lalu jadwalkan check-in setelah dua minggu.',
    ],
  },
  bab10: {
    chapter: 'Bab 10', title: 'Merobohkan Tembok Ego Sektoral Antarunit Kerja', formalAlready: true,
    lines: [
      'Pembuka: “Kedua tim sudah bekerja keras, tetapi hasilnya saling merugikan. Saya ingin kita melihat di mana KPI kedua tim saling bertabrakan.”',
      'Pertanyaan: “Apa yang paling menghambat tim Anda saat bekerja sama dengan tim [nama]?” dan “Satu ukuran keberhasilan apa yang bisa kita kejar bersama?”',
      'Kesepakatan: “Kita tetapkan Super-KPI [ukuran bersama] dan SLA internal [kesepakatan waktu atau proses].”',
      'Tindak lanjut: Tinjau Super-KPI di rapat bulanan dan rayakan kemenangan kolaborasi pertama secara terbuka.',
    ],
  },
  bab11personal: {
    chapter: 'Bab 11', title: 'Karyawan yang Penuh Drama Pribadi',
    lines: [
      'Empati: “Saya ikut sedih mendengar kesulitan yang kamu alami.”',
      'Batas: “Sebagai atasan, tanggung jawab saya adalah memastikan pekerjaanmu tetap berjalan. Jika masalah ini terus memengaruhi kehadiranmu, saya harus memperlakukannya sebagai masalah disiplin dan kinerja.”',
      'Bantuan: Jika perusahaan memiliki layanan konseling atau Employee Assistance Program, arahkan karyawan ke sana.',
      'Tindak lanjut: Jika masalah pribadinya mengganggu pekerjaan, masukkan ia ke dalam PIP singkat seperti di Bab 8 yang berfokus pada output dan kehadiran.',
    ],
  },
  bab11politics: {
    chapter: 'Bab 11', title: 'Ketika Karyawan Mulai Berpolitik dan Membentuk Kubu',
    lines: [
      'Identifikasi: Perhatikan siapa yang paling sering menyebarkan kabar burung dan siapa yang paling gigih memengaruhi rekan kerjanya.',
      'Transparansi: Buat keputusan tentang kenaikan gaji, promosi, dan proyek baru setransparan dan seobjektif mungkin.',
      'Konfrontasi: Bicaralah empat mata dengan pemimpin kubu tersebut dengan data tentang perilaku yang mengganggu tim.',
      'Tindak lanjut: Jika memungkinkan, pindahkan anggota kubu yang paling berpengaruh ke proyek atau unit yang berbeda.',
    ],
  },
  bab11: {
    chapter: 'Bab 11', title: 'Menangani Karyawan yang Sering Mengeluh, Penuh Drama, dan Berpolitik',
    lines: [
      'Pembuka: “Terima kasih atas masukannya. Kita sudah memahami masalahnya, yaitu [masalah].”',
      'Pertanyaan: “Karena kamu yang paling merasakan masalah ini, solusi apa yang kamu usulkan? Tolong sampaikan minimal tiga opsi.”',
      'Kesepakatan: “Kita pilih opsi [pilihan]. Tolong siapkan [langkah pertama] paling lambat [tanggal], karena kamu yang memimpin solusi ini.”',
      'Tindak lanjut: Berikan apresiasi di depan tim ketika solusinya berhasil dijalankan.',
    ],
  },
  bab12: {
    chapter: 'Bab 12', title: 'Si Muka Dua: Mengelola Karyawan yang Pandai Bersandiwara',
    lines: [
      'Pembuka: “Saya sudah membaca laporanmu tentang [pencapaian]. Mari kita lihat datanya bersama.”',
      'Pertanyaan: “Data [sistem] menunjukkan [fakta]. Bisa kamu jelaskan perbedaan antara laporanmu dan data ini?” dan “Siapa saja yang terlibat dalam menyelesaikan pekerjaan tersebut?”',
      'Kesepakatan: “Mulai bulan ini, setiap capaian yang kamu laporkan akan diverifikasi oleh [dua pihak].”',
      'Tindak lanjut: Jalankan PIP berbasis data, atau proses sesuai Bab 7 bersama HRD jika ditemukan klaim yang tidak benar.',
    ],
  },
};

const HRD_NOTE = {
  title: 'Libatkan HRD sebelum mengambil keputusan disipliner',
  lines: ['Aturan ketenagakerjaan dan peraturan di setiap perusahaan berbeda. Libatkan HRD atau konsultan hukum ketenagakerjaan sebelum Anda mengambil keputusan disipliner apa pun, termasuk surat peringatan, PIP, atau pemutusan hubungan kerja.'],
};

export const SITUATIONS = [
  { id: 'late', label: 'Sering terlambat atau kurang disiplin', problem: 1, phrase: 'kedisiplinan, terutama soal jam kerja dan kehadiran', short: 'disiplin', book: BOOK.bab6, hrd: true },
  { id: 'below', label: 'Hasil kerjanya di bawah standar', problem: 3, phrase: 'kualitas hasil kerja', short: 'kualitas kerja', book: BOOK.bab8, hrd: true },
  {
    id: 'argue', label: 'Menyampaikan bantahan di depan anggota tim lain', problem: 2,
    phrase: 'cara menyampaikan ketidaksetujuan', short: 'menyanggah di depan tim',
    tip: {
      title: 'Karena ia membantah di depan anggota tim lain',
      lines: [
        'Jangan menegurnya di depan anggota tim. Ajak ia berbicara secara pribadi, idealnya dalam 24 jam setelah kejadian.',
        'Jelaskan kejadian secara spesifik, termasuk tanggal dan contohnya. Terangkan dampaknya terhadap tim tanpa memberi label atau menilai kepribadiannya.',
        'Beri ruang untuk mendengar alasan atau keberatannya. Jika ia memiliki masukan, sepakati cara menyampaikannya secara tepat, misalnya membicarakannya langsung dengan Anda sebelum atau sesudah rapat.',
      ],
    },
  },
  { id: 'drop', label: 'Kinerjanya turun drastis', problem: 0, phrase: 'pencapaian hasil kerja', short: 'kinerja turun', book: BOOK.bab8 },
  {
    id: 'morale', label: 'Terlihat kehilangan semangat dan mempertimbangkan untuk resign', problem: 2,
    phrase: 'motivasi dan keterlibatan dalam pekerjaan', short: 'semangat kerja menurun',
    tip: {
      title: 'Karena ia mungkin ingin resign',
      lines: [
        'Tanyakan dengan terbuka apakah ia sedang mempertimbangkan untuk mengundurkan diri. Dengarkan jawabannya tanpa menghakimi atau langsung membujuknya untuk bertahan.',
        'Sebelum berbicara, pikirkan dukungan atau penyesuaian yang memang bisa Anda tawarkan, seperti perubahan tugas atau jadwal. Jangan menjanjikan sesuatu di luar kewenangan Anda.',
        'Libatkan HRD jika masalahnya berkaitan dengan kompensasi, jenjang karier, kebijakan perusahaan, atau perlakuan di tempat kerja.',
      ],
    },
  },
  {
    id: 'conflict', label: 'Mengalami konflik dengan rekan kerja', problem: 2,
    phrase: 'hubungan kerja dengan rekan satu tim', short: 'konflik dengan rekan kerja', book: BOOK.bab9,
    tip: {
      title: 'Karena ia berkonflik dengan rekan kerjanya',
      lines: [
        'Dengarkan cerita masing-masing pihak secara terpisah sebelum memutuskan apakah mereka perlu dipertemukan.',
        'Jangan terburu-buru menentukan siapa yang benar atau salah. Minta masing-masing pihak menyebutkan satu perubahan yang mereka butuhkan agar kerja sama membaik.',
        'Buat satu kesepakatan kerja sama yang spesifik dan mudah dijalankan. Tinjau pelaksanaannya dua minggu kemudian.',
      ],
    },
  },
  // Situations added with the ebook (Dec 2026); each one is a chapter of the book
  { id: 'genz', label: 'Anggota tim muda yang sulit mengikuti aturan atau cara kerja tim', problem: 2, phrase: 'cara mengikuti aturan dan cara kerja tim', short: 'sulit mengikuti aturan', book: BOOK.bab3 },
  { id: 'senior', label: 'Anggota tim senior yang menolak cara kerja baru', problem: 2, phrase: 'kesediaan menjalankan cara kerja yang baru', short: 'menolak perubahan', book: BOOK.bab4, address: 'senior' },
  { id: 'toxic', label: 'Hasil kerjanya bagus, tetapi sikapnya merusak suasana tim', problem: 2, phrase: 'sikap dan cara berinteraksi dengan rekan kerja', short: 'sikap merusak suasana tim', book: BOOK.bab5, hrd: true },
  { id: 'complain', label: 'Sering mengeluh tanpa menawarkan solusi', problem: 2, phrase: 'kebiasaan mengeluh dan cara menyampaikan masalah', short: 'sering mengeluh tanpa solusi', book: BOOK.bab11 },
  { id: 'personal', label: 'Masalah pribadinya mulai mengganggu pekerjaan', problem: 1, phrase: 'kehadiran dan hasil kerja yang terganggu masalah pribadi', short: 'masalah pribadi mengganggu pekerjaan', book: BOOK.bab11personal },
  { id: 'politics', label: 'Membentuk kubu atau menyebarkan kabar yang memecah tim', problem: 2, phrase: 'perilaku yang memecah tim', short: 'membentuk kubu', book: BOOK.bab11politics, hrd: true },
  { id: 'mismatch', label: 'Klaim capaiannya tidak sesuai data', problem: 3, phrase: 'kesesuaian laporan kerja dengan data', short: 'klaim capaian tidak sesuai data', book: BOOK.bab12, hrd: true },
  { id: 'dishonest', label: 'Ada dugaan ketidakjujuran dalam laporan atau transaksi', problem: 4, phrase: 'dugaan ketidakjujuran', short: 'dugaan tidak jujur', book: BOOK.bab7, hrd: true, investigate: true, skipTaps: true },
  // Bab 10 is about how two units are measured, so it skips the questions about one person
  { id: 'silo', label: 'Dua tim atau unit kerja saling menyalahkan dan sulit bekerja sama', problem: 5, phrase: 'kerja sama antarunit', short: 'ego sektoral antarunit', book: BOOK.bab10, crossunit: true, skipTaps: true },
];
export const OTHER = { id: 'other', label: 'Lainnya' };
export const isInvestigation = (id) => Boolean(SITUATIONS.find((s) => s.id === id)?.investigate);
// Situations that skip the four questions about one person (Bab 7 investigation, Bab 10 cross-unit)
export const skipsTaps = (id) => Boolean(SITUATIONS.find((s) => s.id === id)?.skipTaps);

// Deep links from the ebook: /?kasus=<key>&src=ebook opens that case straight away
export const KASUS = {
  'gen-z-aturan': 'genz',
  'senior-menolak-perubahan': 'senior',
  'toxic-star': 'toxic',
  'tidak-disiplin': 'late',
  'tidak-jujur': 'dishonest',
  'kinerja-rendah': 'below',
  'sering-mengeluh': 'complain',
  'muka-dua': 'mismatch',
  'konflik-dua-orang': 'conflict',
  'ego-sektoral': 'silo',
  'masalah-pribadi': 'personal',
  'politik-kantor': 'politics',
};
export const SRC_KEY = 'managio.src.v1';
// Reads ?kasus= and ?src= once, keeps them in this browser, then removes them from the address bar
export function captureDeepLink() {
  try {
    const url = new URL(window.location.href);
    const kasus = url.searchParams.get('kasus');
    const src = url.searchParams.get('src');
    if (!kasus && !src) return;
    const id = KASUS[kasus] ?? (SITUATIONS.some((s) => s.id === kasus) ? kasus : null);
    if (id) localStorage.setItem(LP_SITUATION_KEY, id);
    if (src && !localStorage.getItem(SRC_KEY)) localStorage.setItem(SRC_KEY, src.slice(0, 40)); // first touch wins
    track('deep_link_opened', { kasus: kasus ?? null, situation: id });
    url.searchParams.delete('kasus');
    url.searchParams.delete('src');
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
  } catch { /* storage optional */ }
}
export const getSrc = () => { try { return localStorage.getItem(SRC_KEY) || null; } catch { return null; } };
// The situation waiting from a deep link or the landing page, taken once
export function takePendingSituation() {
  try {
    const id = localStorage.getItem(LP_SITUATION_KEY);
    if (id) localStorage.removeItem(LP_SITUATION_KEY);
    return id && SITUATIONS.some((x) => x.id === id) ? id : null;
  } catch { return null; }
}
export const situationOf = (id) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[0];

// Four diagnostic taps, in the order Rono designed them
export const RESCUE_QUESTIONS = [
  { key: 'clarity', q: 'Apakah ia sudah memahami standar yang Anda harapkan dalam situasi ini?', short: 'Pemahaman standar', o: ['Sudah paham', 'Baru sebagian', 'Belum paham'] },
  { key: 'skill', q: 'Apakah ia sudah memiliki kemampuan yang dibutuhkan untuk memenuhi harapan tersebut?', short: 'Kemampuan', o: ['Sudah cukup', 'Baru sebagian', 'Belum cukup'] },
  { key: 'will', q: 'Bagaimana kemauan dan semangatnya dalam menjalankan pekerjaan?', short: 'Kemauan kerja', o: ['Bersungguh-sungguh', 'Biasa saja, kadang antusias kadang tidak', 'Acuh dan cenderung menghindar'] },
  { key: 'disc', q: 'Bagaimana gaya komunikasinya saat bekerja?', short: 'Gaya komunikasi', o: ['Tegas dan langsung ke inti', 'Ramah, ekspresif, dan suka mengobrol', 'Tenang, sabar, dan menghindari konflik', 'Teliti, analitis, dan suka data'] },
];

// Extra questions used by the fit check. Each answer adds a note to the result (DRAFT wording).
export const EXTRA_QUESTIONS = {
  history: {
    q: 'Sudah pernah membahas hal ini langsung dengannya?',
    o: ['Belum pernah', 'Sudah satu kali', 'Sudah berulang kali'],
    notes: [
      null,
      { title: 'Karena ini percakapan lanjutan', lines: ['Ini bukan percakapan pertama. Tanyakan apa yang sudah ia lakukan sejak pembicaraan sebelumnya. Tinjau kesepakatan yang pernah dibuat dan bahas bagian yang belum terlaksana.'] },
      { title: 'Karena sudah berulang kali dibahas', lines: ['Masalah ini sudah beberapa kali dibahas. Hindari mengulang teguran yang sama tanpa tindak lanjut. Jelaskan konsekuensi sesuai kebijakan perusahaan, sepakati batas waktu perbaikan, dan konsultasikan dengan HRD sebelum mengambil tindakan disipliner.'] },
    ],
  },
  support: {
    q: 'Apakah alat, waktu, dan dukungan yang ia butuhkan sudah cukup?',
    o: ['Sudah cukup', 'Masih kurang'],
    notes: [null, null], // changes the diagnosis itself, so no separate note
  },
  pattern: {
    q: 'Apakah anggota tim lain menunjukkan masalah yang sama?',
    o: ['Tidak, hanya dia', 'Ada satu atau dua orang lain', 'Hampir semuanya'],
    notes: [
      null,
      { title: 'Karena ada anggota tim lain dengan masalah serupa', lines: ['Ada anggota tim lain yang mengalami masalah serupa. Periksa apakah penyebabnya juga sama. Bicarakan dengan setiap orang secara pribadi dan gunakan standar yang konsisten agar penanganannya adil.'] },
      { title: 'Karena hampir seluruh tim mengalaminya', lines: ['Masalah ini dialami oleh sebagian besar tim. Kemungkinan ada hal dalam aturan, target, sumber daya, atau proses kerja yang perlu diperbaiki. Bahas bersama tim dan periksa sistem kerjanya sebelum menyimpulkan bahwa masalah berasal dari individu.'] },
    ],
  },
  personal: {
    q: 'Apakah ia sedang menghadapi masalah di luar pekerjaan?',
    o: ['Tidak ada yang saya tahu', 'Ya, saya tahu sebagian', 'Ia belum bercerita, tetapi saya curiga'],
    notes: [
      null,
      { title: 'Karena ada masalah di luar pekerjaan', lines: ['Ia sedang menghadapi masalah di luar pekerjaan. Awali percakapan dengan menanyakan kabarnya. Dengarkan tanpa memaksa ia bercerita lebih jauh. Jika memungkinkan, tawarkan penyesuaian sementara yang realistis. Jika ia membutuhkan bantuan di luar kewenangan Anda, arahkan ke HRD atau saluran dukungan yang tersedia.'] },
      { title: 'Karena Anda mencurigai ada masalah di luar pekerjaan', lines: ['Anda menduga ada masalah di luar pekerjaan, tetapi belum mendapat konfirmasi. Tanyakan kabarnya dan beri kesempatan untuk bercerita jika ia bersedia. Jangan mendesak atau menyimpulkan sendiri penyebab perubahan perilakunya.'] },
    ],
  },
};

// Which extra questions to ask, in order, for each situation (at most two rounds)
const EXTRA_ORDER = {
  late: ['history', 'personal'],
  below: ['support', 'history'],
  argue: ['history', 'pattern'],
  drop: ['personal', 'support'],
  morale: ['personal', 'pattern'],
  conflict: ['history', 'pattern'],
  genz: ['history', 'pattern'],
  senior: ['history', 'support'],
  toxic: ['history', 'pattern'],
  complain: ['pattern', 'history'],
  mismatch: ['history', 'support'],
  personal: ['history', 'support'],
  politics: ['history', 'pattern'],
  dishonest: [], // an investigation has no extra questions: a script that does not fit goes to Rono
  silo: [],
};
export const MAX_EXTRA_ROUNDS = 2;
export const nextExtra = (rescue) => {
  const asked = Object.keys(rescue.extras ?? {});
  if (asked.length >= MAX_EXTRA_ROUNDS) return null;
  return (EXTRA_ORDER[rescue.situation] ?? ['history', 'personal']).find((k) => !asked.includes(k)) ?? null;
};

// Translate the rescue answers into engine.js's 7-answer shape
export function toEngineAnswers(rescue) {
  const s = situationOf(rescue.situation);
  const [clarity, skill, will, disc] = rescue.answers;
  return [
    s.problem,
    [0, 2, 3][skill] ?? 0,
    [0, 2, 3][clarity] ?? 0,
    rescue.extras?.support === 1 ? 2 : 0,
    [0, 1, 2][will] ?? 0,
    [0, 1, 3][will] ?? 0,
    disc ?? 0,
  ];
}

// The rows shown under "Lihat dasar gambaran situasi"
export function rescueEvidence(rescue) {
  const s = situationOf(rescue.situation);
  const rows = [{ label: 'Masalah utama', value: s.label }];
  if (s.skipTaps) return rows;
  RESCUE_QUESTIONS.forEach((q, i) => rows.push({ label: q.short, value: q.o[rescue.answers[i]] }));
  Object.entries(rescue.extras ?? {}).forEach(([k, v]) => rows.push({ label: 'Tambahan', value: `${EXTRA_QUESTIONS[k].q} ${EXTRA_QUESTIONS[k].o[v]}` }));
  return rows;
}

// Notes shown under the script: situation-specific guidance plus one per extra answer
export function rescueNotes(rescue) {
  const notes = [];
  const s = situationOf(rescue.situation);
  if (s.tip) notes.push(s.tip);
  Object.entries(rescue.extras ?? {}).forEach(([k, v]) => { const n = EXTRA_QUESTIONS[k].notes[v]; if (n) notes.push(n); });
  if (s.book && s.skipTaps) notes.push(bookNote(s.book)); // other chapters show in the script's "Versi buku" tab
  if (s.hrd) notes.push(HRD_NOTE);
  return notes;
}

function bookNote(b) {
  const intro = b.intro ?? `Kalimat berikut berasal dari Lampiran buku. Pakai bagian yang cocok untuk melengkapi naskah di atas.${b.formalAlready ? '' : ' Sesuaikan sapaan “kamu” dengan “Anda”, “Bapak”, atau “Ibu” sesuai budaya perusahaan dan usia anggota tim Anda.'}`;
  return {
    title: `Dari buku, ${b.chapter}: ${b.title}`,
    lines: [intro, ...b.lines, `Penjelasan lengkap dan contoh kasusnya ada di ${b.chapter} buku Panduan Lengkap Mengelola Karyawan Bermasalah.`],
  };
}

// Case summary for a human follow-up. It never contains a team member's name.
export function rescueSummary(rescue) {
  const lines = [`Situasi: ${situationOf(rescue.situation).label}`];
  if (situationOf(rescue.situation).skipTaps) return lines.join('\n');
  RESCUE_QUESTIONS.forEach((q, i) => lines.push(`${q.short}: ${q.o[rescue.answers[i]]}`));
  Object.entries(rescue.extras ?? {}).forEach(([k, v]) => lines.push(`${EXTRA_QUESTIONS[k].q} ${EXTRA_QUESTIONS[k].o[v]}`));
  return lines.join('\n');
}

// Build the member record for a finished rescue flow
export function newRescueMember(id, rescue, diagnose) {
  const answers = toEngineAnswers(rescue);
  const d = diagnose('under', answers);
  return {
    id, name: UNNAMED, initials: '?', role: 'Anggota tim', status: d.status, label: d.label, note: '',
    rescue: { ...rescue, unnamed: true },
    case: { type: 'under', answers, createdAt: new Date().toISOString(), ticks: [false, false, false, false], closed: false },
  };
}

// Apply a change (a corrected answer, an extra answer, a name) and recompute everything derived from it
export function updateRescue(m, patch, diagnose) {
  const rescue = { ...m.rescue, ...patch };
  const answers = toEngineAnswers(rescue);
  const d = diagnose('under', answers);
  return {
    rescue,
    case: { ...m.case, answers },
    ...(m.case.closed ? {} : { status: d.status, label: d.label }),
  };
}
