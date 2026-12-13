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

export const SITUATIONS = [
  { id: 'late', label: 'Sering terlambat atau kurang disiplin', problem: 1, phrase: 'kedisiplinan, terutama soal jam kerja dan kehadiran', short: 'disiplin' },
  { id: 'below', label: 'Hasil kerjanya di bawah standar', problem: 3, phrase: 'kualitas hasil kerja', short: 'kualitas kerja' },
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
  { id: 'drop', label: 'Kinerjanya turun drastis', problem: 0, phrase: 'pencapaian hasil kerja', short: 'kinerja turun' },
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
    phrase: 'hubungan kerja dengan rekan satu tim', short: 'konflik dengan rekan kerja',
    tip: {
      title: 'Karena ia berkonflik dengan rekan kerjanya',
      lines: [
        'Dengarkan cerita masing-masing pihak secara terpisah sebelum memutuskan apakah mereka perlu dipertemukan.',
        'Jangan terburu-buru menentukan siapa yang benar atau salah. Minta masing-masing pihak menyebutkan satu perubahan yang mereka butuhkan agar kerja sama membaik.',
        'Buat satu kesepakatan kerja sama yang spesifik dan mudah dijalankan. Tinjau pelaksanaannya dua minggu kemudian.',
      ],
    },
  },
];
export const OTHER = { id: 'other', label: 'Lainnya' };
export const situationOf = (id) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[0];

// Four diagnostic taps, in the order Rono designed them
export const RESCUE_QUESTIONS = [
  { key: 'clarity', q: 'Apakah ia sudah paham persis standar kinerja yang Anda harapkan?', short: 'Pemahaman standar', o: ['Sudah paham', 'Baru sebagian', 'Belum paham'] },
  { key: 'skill', q: 'Apakah ia sudah memiliki keahlian yang cukup untuk pekerjaannya?', short: 'Keahlian', o: ['Sudah cukup', 'Baru sebagian', 'Belum cukup'] },
  { key: 'will', q: 'Bagaimana sikapnya di tempat kerja?', short: 'Sikap kerja', o: ['Bersungguh-sungguh', 'Biasa saja, kadang antusias kadang tidak', 'Acuh dan cenderung menghindar'] },
  { key: 'disc', q: 'Bagaimana karakternya secara umum?', short: 'Karakter', o: ['Tegas dan langsung ke inti', 'Ramah, ekspresif, dan suka mengobrol', 'Tenang, sabar, dan menghindari konflik', 'Teliti, analitis, dan suka data'] },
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
  return notes;
}

// Case summary for a human follow-up. It never contains a team member's name.
export function rescueSummary(rescue) {
  const lines = [`Situasi: ${situationOf(rescue.situation).label}`];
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
