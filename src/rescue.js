// Painkiller flow: one situation question, four diagnostic taps, then the script.
// The answers are translated into the 7-answer shape that engine.js already understands,
// so the diagnosis, scripts, plan and Poin Kunci stay exactly as they were.

export const UNNAMED = 'Anggota tim';
export const isUnnamed = (m) => Boolean(m?.rescue?.unnamed);
// First name for display; a team member without a name is simply "anggota tim"
export const firstName = (m) => (isUnnamed(m) ? 'anggota tim' : (m?.name ?? '').split(' ')[0]);

// problem = index into engine.js PROBLEM; phrase and short override the wording in scripts and chips.
// tip = extra guidance that the generic scripts do not cover (DRAFT, to be reviewed by Rono).
export const SITUATIONS = [
  { id: 'late', label: 'Sering terlambat atau kurang disiplin', problem: 1, phrase: 'kedisiplinan, terutama soal jam kerja dan kehadiran', short: 'disiplin' },
  { id: 'below', label: 'Hasil kerjanya di bawah standar', problem: 3, phrase: 'kualitas hasil kerja', short: 'kualitas kerja' },
  {
    id: 'argue', label: 'Suka membantah atau melawan di depan anggota tim lain', problem: 2,
    phrase: 'komunikasi saat berbeda pendapat', short: 'sering membantah',
    tip: {
      title: 'Karena ia membantah di depan anggota tim lain',
      lines: [
        'Jangan menegurnya di depan anggota tim lain. Ajak bicara empat mata, sebaiknya dalam 24 jam setelah kejadian.',
        'Sebutkan kejadiannya dengan tanggal dan contoh, lalu jelaskan dampaknya bagi tim. Jangan menilai wataknya.',
        'Akui bahwa keberatannya mungkin benar, lalu sepakati tempat dan cara menyampaikannya, misalnya langsung kepada Anda sebelum rapat.',
      ],
    },
  },
  { id: 'drop', label: 'Kinerjanya turun drastis', problem: 0, phrase: 'pencapaian hasil kerja', short: 'kinerja turun' },
  {
    id: 'morale', label: 'Tampak kehilangan semangat dan mungkin ingin resign', problem: 2,
    phrase: 'sikap dan semangat kerja', short: 'semangat menurun',
    tip: {
      title: 'Karena ia mungkin ingin resign',
      lines: [
        'Tanyakan secara terbuka apakah ia sedang mempertimbangkan untuk keluar. Pertanyaan langsung membuat orang lebih mudah jujur.',
        'Siapkan lebih dulu apa yang realistis bisa Anda tawarkan, misalnya perubahan tugas atau jadwal, sehingga Anda tidak menjanjikan hal di luar wewenang Anda.',
        'Libatkan HRD bila ia menyebut alasan yang menyangkut gaji, jenjang karier, atau perlakuan di tempat kerja.',
      ],
    },
  },
  {
    id: 'conflict', label: 'Berkonflik dengan rekan kerjanya', problem: 2,
    phrase: 'hubungan kerja dengan rekan setim', short: 'konflik dengan rekan',
    tip: {
      title: 'Karena ia berkonflik dengan rekan kerjanya',
      lines: [
        'Dengarkan masing-masing pihak secara terpisah sebelum Anda mempertemukan mereka.',
        'Jangan menjadi hakim di depan keduanya. Minta masing-masing menyebut satu hal yang ingin diubah dari cara kerja sama mereka.',
        'Sepakati satu aturan kerja sama yang sederhana, lalu tinjau hasilnya dua minggu kemudian.',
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
      { title: 'Karena ini percakapan lanjutan', lines: ['Mulai dengan menanyakan apa yang sudah ia coba sejak percakapan terakhir, lalu tegaskan kembali kesepakatan yang dulu Anda buat.'] },
      { title: 'Karena sudah berulang kali dibahas', lines: ['Jangan mengulang nasihat yang sama. Tambahkan satu kalimat konsekuensi yang jelas dan sepakati batas waktunya.', 'Bicarakan dengan HRD sebelum Anda menetapkan langkah disiplin apa pun.'] },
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
      { title: 'Karena ada anggota tim lain dengan masalah serupa', lines: ['Bicarakan dengan masing-masing orang memakai pola kalimat yang sama, supaya perlakuannya adil.'] },
      { title: 'Karena hampir seluruh tim mengalaminya', lines: ['Masalah yang muncul pada hampir semua orang biasanya berasal dari aturan, target, atau cara kerja tim. Bahas bersama seluruh tim dan perbaiki sistemnya lebih dulu sebelum menegur satu orang.'] },
    ],
  },
  personal: {
    q: 'Apakah ia sedang menghadapi masalah di luar pekerjaan?',
    o: ['Tidak ada yang saya tahu', 'Ya, saya tahu sebagian', 'Ia belum bercerita, tetapi saya curiga'],
    notes: [
      null,
      { title: 'Karena ada masalah di luar pekerjaan', lines: ['Buka percakapan dengan menanyakan kabarnya sebelum membahas pekerjaan. Dengarkan sejauh yang ingin ia ceritakan, lalu tawarkan penyesuaian sementara yang realistis.', 'Bila ia membutuhkan bantuan di luar wewenang Anda, hubungkan dengan HRD.'] },
      { title: 'Karena Anda mencurigai ada masalah di luar pekerjaan', lines: ['Tanyakan kabarnya lebih dulu dan beri ruang bagi ia untuk bercerita. Jangan mendesak, dan jangan menebak penyebabnya.'] },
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
