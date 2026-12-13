// Quiz content and example team for the testing phase.
// In production, members and cases live in Supabase; templates in the approved library.

export const STATUS = {
  good: 'Sesuai harapan',
  watch: 'Perlu dipantau',
  problem: 'Perlu ditangani',
  new: 'Belum ada sesi',
};

// Session types
export const TYPES = {
  under: { title: 'Kinerjanya turun', short: 'kinerja turun' },
  perform: { title: 'Kinerjanya bagus', short: 'kinerja bagus' },
};

// 7-tap quiz: underperformance (Skill × Will + performance factors + DISC)
export const QUIZ_UNDER = [
  { q: 'Masalah utamanya apa?', o: ['Target tidak tercapai', 'Disiplin: telat atau absen', 'Sikap dan semangat kerja', 'Kualitas kerja, sering salah'] },
  { q: 'Pernah melakukan ini dengan baik sebelumnya?', o: ['Sering', 'Kadang-kadang', 'Jarang', 'Belum pernah'] },
  { q: 'Apakah ia tahu persis standar yang Anda harapkan?', o: ['Sangat jelas', 'Cukup jelas', 'Kurang jelas', 'Belum pernah dibahas'] },
  { q: 'Apakah alat, waktu, dan dukungannya cukup?', o: ['Cukup', 'Sebagian besar cukup', 'Kurang', 'Sangat kurang'] },
  { q: 'Saat diberi tugas, energinya seperti apa?', o: ['Antusias', 'Biasa saja', 'Menunda-nunda', 'Menolak atau mengeluh'] },
  { q: 'Saat dikoreksi, reaksinya biasanya?', o: ['Menerima dan memperbaiki', 'Diam saja', 'Membela diri', 'Menyalahkan pihak lain'] },
  { q: 'Gaya kerjanya paling mirip yang mana?', o: ['Cepat dan tegas', 'Ramah dan ekspresif', 'Tenang dan stabil', 'Teliti dan hati-hati'] },
];

// 7-tap quiz: high performers (engagement, recognition, workload, flight risk + DISC)
export const QUIZ_PERFORM = [
  { q: 'Apa yang paling menonjol dari kinerjanya?', o: ['Selalu mencapai atau melewati target', 'Bisa diandalkan untuk tugas sulit', 'Sering membantu rekan lain', 'Punya ide perbaikan yang berguna'] },
  { q: 'Sudah berapa lama ia di peran yang sama?', o: ['Kurang dari 1 tahun', '1–2 tahun', '2–4 tahun', 'Lebih dari 4 tahun'] },
  { q: 'Kapan terakhir Anda memberi apresiasi yang spesifik?', o: ['Minggu ini', 'Bulan ini', 'Lebih dari sebulan lalu', 'Saya tidak ingat'] },
  { q: 'Apakah ada tanda ia mulai bosan atau gelisah?', o: ['Tidak ada', 'Sedikit', 'Cukup jelas', 'Ia sudah menyinggung tawaran lain'] },
  { q: 'Menurut Anda, apa yang paling ia inginkan sekarang?', o: ['Tantangan baru', 'Pengakuan', 'Keleluasaan mengatur cara kerja', 'Kepastian karier dan penghasilan'] },
  { q: 'Seberapa berat bebannya dibanding rekan lain?', o: ['Lebih ringan', 'Sama', 'Lebih berat', 'Jauh lebih berat'] },
  { q: 'Gaya kerjanya paling mirip yang mana?', o: ['Cepat dan tegas', 'Ramah dan ekspresif', 'Tenang dan stabil', 'Teliti dan hati-hati'] },
];

export const quizFor = (type) => (type === 'perform' ? QUIZ_PERFORM : QUIZ_UNDER);

const daysAgo = (n) => new Date(Date.now() - n * 864e5).toISOString();

// Example team — shown only in the "Contoh" tab, never mixed with the user's own team.
export const EXAMPLE_MEMBERS = [
  {
    id: 'ex-dimas', name: 'Dimas Pratama', initials: 'DP', role: 'Sales Executive', example: true,
    status: 'problem', label: 'Mampu bekerja, tetapi motivasinya perlu dibangun',
    facts: 'Dua bulan terakhir pencapaian {you} 62% dan 58%. Sebelumnya konsisten di atas 100%.',
    note: 'Sejak pindah area pada November, Dimas selalu pulang tepat waktu. Tanyakan apakah ada perubahan pada rute atau beban kerjanya.',
    case: { type: 'under', answers: [0, 0, 0, 0, 2, 2, 0], createdAt: daysAgo(3), ticks: [true, false, false, false], closed: false },
  },
  {
    id: 'ex-sari', name: 'Sari Wulandari', initials: 'SW', role: 'Sales Executive', example: true,
    status: 'problem', label: 'Termotivasi bekerja, tetapi keterampilannya perlu dikembangkan',
    note: 'Baru tiga bulan pindah dari tim administrasi dan masih aktif bertanya.',
    case: { type: 'under', answers: [3, 2, 1, 1, 0, 0, 2], createdAt: daysAgo(8), ticks: [true, true, false, false], closed: false },
  },
  {
    id: 'ex-rizky', name: 'Rizky Hidayat', initials: 'RH', role: 'Admin Sales', example: true,
    status: 'good', label: 'Kinerja baik dan siap berkembang',
    note: 'Pernah bilang ingin belajar analisis data penjualan.',
    case: { type: 'perform', answers: [1, 2, 1, 0, 0, 1, 1], createdAt: daysAgo(1), ticks: [false, false, false, false], closed: false },
  },
  {
    id: 'ex-ayu', name: 'Ayu Lestari', initials: 'AL', role: 'Sales Executive', example: true,
    status: 'watch', label: 'Kinerja baik, tapi ada risiko resign',
    note: 'Target tercapai selama lima bulan berturut-turut. Belakangan ini, ia beberapa kali izin setengah hari.',
    case: { type: 'perform', answers: [0, 2, 3, 3, 3, 2, 3], createdAt: daysAgo(2), ticks: [false, false, false, false], closed: false },
  },
];
