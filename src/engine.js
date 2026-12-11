// Diagnosis engine + DRAFT templates (to be reviewed by Rono before launch).
// Pure functions: answers in, labels/scripts/plans out. No AI, fully predictable.

const STYLES = [
  { name: 'cepat dan tegas', tip: 'buat percakapannya singkat dan langsung ke inti' },
  { name: 'ramah dan ekspresif', tip: 'buka dengan hubungan baik, lalu masuk ke fakta tanpa bertele-tele' },
  { name: 'tenang dan stabil', tip: 'sampaikan dengan tenang, beri ia waktu berpikir, dan hindari kejutan' },
  { name: 'teliti dan hati-hati', tip: 'siapkan data yang rinci dan standar tertulis, karena ia akan menanyakannya' },
];

const PROBLEM = ['pencapaian target', 'kedisiplinan, terutama soal jam kerja dan kehadiran', 'sikap dan semangat kerja', 'kualitas hasil kerja'];
const PROBLEM_SHORT = ['target tidak tercapai', 'disiplin', 'sikap dan semangat', 'kualitas kerja'];
const STRENGTH = ['selalu mencapai bahkan melewati target', 'bisa diandalkan untuk tugas sulit', 'sering membantu rekan lain', 'punya ide perbaikan yang berguna'];
const DESIRE = ['tantangan baru', 'pengakuan', 'keleluasaan mengatur cara kerjanya', 'kepastian karier dan penghasilan'];

import { QUIZ_UNDER, QUIZ_PERFORM } from './data.js';

const EVIDENCE_UNDER = ['Masalah utama', 'Pernah berhasil', 'Kejelasan standar', 'Alat dan dukungan', 'Energi saat diberi tugas', 'Reaksi saat dikoreksi', 'Gaya kerja'];
const EVIDENCE_PERFORM = ['Kekuatan utama', 'Lama di peran', 'Apresiasi terakhir', 'Tanda gelisah', 'Yang paling ia inginkan', 'Beban kerja', 'Gaya kerja'];

// Plan progress: 3 action steps (index 0 = the conversation itself), then a separate outcome decision
export const ACTION_STEPS = 3;
export const doneCount = (kase) => kase.ticks.slice(0, ACTION_STEPS).filter(Boolean).length;
export const talked = (kase) => Boolean(kase.ticks[0]);

// ── Dates ────────────────────────────────────────────────
export const fmtDate = (d) => new Date(d).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' });
export const fmtShort = (d) => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
export const todayLong = () => new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
const addDays = (iso, n) => new Date(new Date(iso).getTime() + n * 864e5);

// ── Diagnosis ────────────────────────────────────────────
export function diagnose(type, a) {
  const style = STYLES[a[6] ?? 0];
  if (type === 'perform') {
    const retain = a[3] >= 2;
    const burnout = a[5] >= 2;
    const recognize = a[2] >= 2;
    const key = retain ? 'retain' : burnout ? 'burnout' : recognize ? 'recognize' : 'grow';
    const meta = {
      retain: { label: 'Perform, berisiko pergi', status: 'watch' },
      burnout: { label: 'Perform, mulai kelelahan', status: 'watch' },
      recognize: { label: 'Perform, kurang diakui', status: 'good' },
      grow: { label: 'Perform, siap tumbuh', status: 'good' },
    }[key];
    const flags = [];
    if (key !== 'burnout' && burnout) flags.push('Beban kerja berat');
    if (key !== 'recognize' && recognize) flags.push('Jarang diapresiasi');
    if (key !== 'retain' && a[3] === 1) flags.push('Mulai gelisah');
    return { type, key, ...meta, style, flags };
  }
  const skill = a[1] <= 1; // Sering / Kadang-kadang
  const willScore = [2, 1, 0, 0][a[4]] + [2, 1, 0, 0][a[5]];
  const will = willScore >= 3;
  const clarity = a[2] >= 2;
  const environment = a[3] >= 2;
  const key = skill && will ? 'blocked' : skill ? 'unwilling' : will ? 'untrained' : 'both';
  const label = { blocked: 'Mampu dan mau, tapi terhambat', unwilling: 'Mampu, belum mau', untrained: 'Mau, belum mampu', both: 'Belum mampu, belum mau' }[key];
  const flags = [];
  if (clarity) flags.push('Standar belum jelas');
  if (environment) flags.push('Dukungan kurang');
  return { type, key, label, status: 'problem', style, flags, skill, will, clarity, environment, problem: a[0] };
}

// ── Templates ────────────────────────────────────────────
const UNDER = {
  unwilling: {
    avoid: ["Mengulang teguran tanpa menanyakan penyebabnya.", "Mengambil alih pekerjaannya.", "Menunda percakapan sampai kesabaran Anda habis."],
    title: '{name} mampu. Yang turun adalah kemauannya.',
    diagnosis: '{name} pernah menunjukkan bahwa ia mampu, dan masalahnya ada pada {problem}. Karena kemampuannya sudah terbukti, yang perlu Anda gali adalah kemauannya. Oleh karena itu, cari motifnya dulu, lalu sepakati satu komitmen yang jelas beserta konsekuensinya.',
    script: [
      ['Pembuka', '“{name}, saya minta waktu 15 menit. Saya ingin bicara soal {problem}, karena saya tahu {you} mampu.”'],
      ['Fakta', '“{facts}”'],
      ['Pertanyaan', '“Apa yang berubah belakangan ini?” Lalu: “Apa yang membuat hal ini terasa kurang penting sekarang?”'],
      ['Jika ia menyangkal', '“Saya pegang faktanya, dan saya ingin tahu cerita di baliknya.” Tetap tenang, lalu ulangi faktanya sekali lagi.'],
      ['Kesepakatan', '“Apa satu hal yang akan {you} lakukan minggu ini, dan kapan kita cek bersama?” Sebut juga konsekuensinya jika tidak ada perubahan.'],
      ['Penutup', '“Saya percaya {you} bisa kembali ke standar sebelumnya. Saya akan dukung, dan saya akan pegang komitmen ini.”'],
    ],
    facts: 'Dalam dua minggu terakhir saya melihat [sebut 2–3 kejadian dengan tanggalnya]. Sebelumnya {you} bisa melakukannya dengan baik.',
    plan: ['Bicara 15 menit memakai naskah ini.', 'Cek singkat 5 menit soal komitmennya.', 'Tinjau hasil minggu pertama bersama.', 'Putuskan: sudah membaik, atau masuk langkah berikutnya.'],
    cues: [['Buka', 'Minta 15 menit. Sebut bahwa ia mampu.'], ['Fakta', '{factsCue}'], ['Tanya', '“Apa yang berubah belakangan ini?”'], ['Dengarkan', 'Biarkan ia selesai bicara. Jangan memotong.'], ['Sepakati', 'Satu aksi minggu ini, tanggal cek, dan konsekuensinya.']],
  },
  untrained: {
    avoid: ["Menegur keras atau membandingkannya dengan rekan lain.", "Melepasnya sendirian tanpa contoh.", "Memberi terlalu banyak instruksi sekaligus."],
    title: '{name} mau berusaha. Ia butuh cara yang benar.',
    diagnosis: '{name} punya kemauan, namun belum menguasai cara kerja yang benar untuk {problem}. Teguran keras akan mematikan semangatnya. Ajari langkahnya, contohkan sekali, lalu cek lebih sering selama dua minggu pertama.',
    script: [
      ['Pembuka', '“{name}, saya lihat {you} sudah berusaha keras. Saya ingin bantu supaya usahanya membuahkan hasil.”'],
      ['Fakta', '“{facts}”'],
      ['Pertanyaan', '“Bagian mana yang paling sulit buat {you}?” Lalu: “Kalau saya contohkan, bagian mana yang paling ingin {you} lihat?”'],
      ['Jika ia merasa disalahkan', '“Saya tidak sedang menilai usahanya. Saya ingin {you} punya cara yang lebih mudah.”'],
      ['Kesepakatan', '“Minggu ini kita latih satu langkah dulu: [sebut langkahnya]. Saya cek hari [sebut hari], ya.”'],
      ['Penutup', '“Kalau ada yang macet, langsung tanya saya. Lebih cepat lebih baik.”'],
    ],
    facts: 'Untuk {problem}, standar yang saya harapkan adalah [sebut standarnya]. Saat ini hasilnya masih [sebut hasilnya].',
    plan: ['Bicara dan contohkan satu langkah kerja.', 'Amati ia mempraktikkan langkah itu.', 'Beri feedback spesifik atas hasilnya.', 'Putuskan: sudah membaik, atau perlu pelatihan tambahan.'],
    cues: [['Buka', 'Akui usahanya. Tawarkan bantuan.'], ['Standar', 'Sebut standar yang Anda harapkan dan hasilnya sekarang.'], ['Tanya', '“Bagian mana yang paling sulit?”'], ['Contohkan', 'Peragakan satu langkah, lalu minta ia mencoba.'], ['Sepakati', 'Satu langkah minggu ini dan hari Anda mengecek.']],
  },
  both: {
    avoid: ["Memberi target besar sekaligus.", "Menganggap diamnya sebagai tanda setuju.", "Menunggu ia berubah sendiri."],
    title: '{name} butuh harapan yang jelas dan kemenangan kecil.',
    diagnosis: '{name} belum menguasai caranya, dan energinya juga sedang turun. Mulailah dari harapan yang sangat jelas, karena tanpa itu ia tidak punya pegangan. Setelah itu, beri satu target kecil yang bisa ia menangkan dalam seminggu, lalu pantau dengan ketat.',
    script: [
      ['Pembuka', '“{name}, saya ingin kita menyamakan harapan supaya {you} tahu persis apa yang saya butuhkan.”'],
      ['Fakta', '“{facts}”'],
      ['Pertanyaan', '“Dari standar itu, bagian mana yang menurut {you} paling berat?” Lalu: “Apa yang membuat {you} kurang bersemangat belakangan ini?”'],
      ['Jika ia diam', 'Biarkan hening sebentar. Lalu tanya lebih spesifik: “Kalau harus memilih satu, mana yang paling mengganggu?”'],
      ['Kesepakatan', '“Minggu ini targetnya cukup satu: [sebut target kecil]. Kita cek hari [sebut hari].”'],
      ['Penutup', '“Saya ingin {you} berhasil di sini. Kita mulai dari langkah kecil, dan saya akan dampingi.”'],
    ],
    facts: 'Untuk {problem}, yang terjadi sekarang adalah [sebut kejadiannya]. Standar yang saya harapkan adalah [sebut standarnya].',
    plan: ['Samakan harapan dan sepakati satu target kecil.', 'Cek target kecil pertama.', 'Tambah satu target berikutnya bila berhasil.', 'Putuskan: sudah membaik, atau masuk langkah berikutnya.'],
    cues: [['Buka', 'Tujuannya menyamakan harapan.'], ['Standar', 'Sebut kejadiannya, lalu standarnya.'], ['Tanya', '“Bagian mana yang paling berat?”'], ['Dengarkan', 'Tahan hening. Tanya lebih spesifik.'], ['Sepakati', 'Satu target kecil untuk minggu ini.']],
  },
  blocked: {
    avoid: ["Menuntut hasil sebelum hambatannya beres.", "Langsung menyimpulkan ini masalah sikap.", "Menjanjikan bantuan yang tidak bisa Anda penuhi."],
    title: '{name} mampu dan mau. Ada hambatan yang perlu Anda singkirkan.',
    diagnosis: '{name} mampu dan mau, sehingga kemungkinan besar ada hambatan di luar dirinya. {obstacle} Singkirkan hambatan itu dulu sebelum Anda menuntut hasil.',
    script: [
      ['Pembuka', '“{name}, saya tahu {you} mampu dan mau. Karena itu saya curiga ada yang menghambat, dan saya ingin membantu menyingkirkannya.”'],
      ['Fakta', '“{facts}”'],
      ['Pertanyaan', '“Apa yang paling menghambat {you} saat ini?” Lalu: “Kalau satu hal bisa saya bereskan minggu ini, apa itu?”'],
      ['Jika ia menyalahkan pihak lain', '“Bisa jadi itu benar. Ayo kita pisahkan mana yang bisa {you} kendalikan dan mana yang perlu saya bantu.”'],
      ['Kesepakatan', '“Saya akan [sebut bantuan Anda] paling lambat [tanggal]. {You} akan [sebut komitmennya].”'],
      ['Penutup', '“Terima kasih sudah terbuka. Kita evaluasi bersama minggu depan.”'],
    ],
    facts: 'Untuk {problem}, hasilnya belum sesuai harapan: [sebut kejadiannya].',
    plan: ['Bicara dan temukan hambatannya.', 'Bereskan hambatan yang menjadi bagian Anda.', 'Cek apakah hasilnya mulai naik.', 'Putuskan: sudah membaik, atau ada hambatan lain.'],
    cues: [['Buka', 'Sebut bahwa ia mampu dan mau.'], ['Fakta', 'Sebut hasil yang belum sesuai.'], ['Tanya', '“Apa yang paling menghambat?”'], ['Pisahkan', 'Mana yang bisa ia kendalikan, mana bagian Anda.'], ['Sepakati', 'Bantuan Anda, komitmennya, dan tanggalnya.']],
  },
};

const PERFORM = {
  retain: {
    avoid: ["Langsung menawarkan kenaikan gaji sebelum menggali penyebabnya.", "Menunggu sampai ia menyerahkan surat resign.", "Menjanjikan hal yang tidak bisa Anda perjuangkan."],
    title: '{name} aset tim yang mulai gelisah. Ajak bicara sebelum ia memutuskan pergi.',
    diagnosis: '{name} {strength}, dan tanda kegelisahannya sudah terlihat. Orang yang perform paling mudah mendapat tawaran di luar. Oleh karena itu, lakukan stay conversation minggu ini untuk menggali apa yang membuatnya bertahan dan apa yang bisa membuatnya pergi. Yang paling ia inginkan saat ini kemungkinan {desire}.',
    script: [
      ['Pembuka', '“{name}, saya ingin meluangkan 20 menit khusus untuk membicarakan {you} dan rencana {you} ke depan.”'],
      ['Apresiasi', '“Saya menghargai cara {you} [sebut satu kontribusi spesifik]. Dampaknya besar bagi tim.”'],
      ['Pertanyaan', '“Apa yang membuat {you} bertahan di sini?” Lalu: “Apa yang mungkin membuat {you} mempertimbangkan pindah?”'],
      ['Jika ia menyebut tawaran lain', 'Tetap tenang dan jangan langsung menawar. “Terima kasih sudah jujur. Apa yang ditawarkan di sana yang belum {you} dapatkan di sini?”'],
      ['Kesepakatan', '“Dari yang {you} sebut, satu hal yang bisa saya perjuangkan adalah [sebut]. Saya kabari paling lambat [tanggal].”'],
      ['Penutup', '“{You} penting untuk tim ini, dan saya ingin {you} tumbuh di sini.”'],
    ],
    plan: ['Lakukan stay conversation memakai naskah ini.', 'Kabari hasil dari hal yang Anda perjuangkan.', 'Cek apakah semangatnya membaik.', 'Putuskan: ia tetap terlibat, atau perlu langkah berikutnya.'],
    offsets: [0, 3, 14, 30],
    cues: [['Buka', '20 menit khusus untuk dirinya.'], ['Apresiasi', 'Sebut satu kontribusi spesifik.'], ['Tanya', '“Apa yang membuat {you} bertahan?”'], ['Tanya lagi', '“Apa yang bisa membuat {you} pindah?”'], ['Sepakati', 'Satu hal yang akan Anda perjuangkan, dan tanggalnya.']],
  },
  burnout: {
    avoid: ["Menambah tugas baru karena ia selalu bisa.", "Memuji ketahanannya tanpa mengurangi bebannya.", "Menunggu ia mengeluh lebih dulu."],
    title: '{name} memikul beban paling berat. Lindungi energinya sekarang.',
    diagnosis: '{name} {strength}, sehingga pekerjaan sulit cenderung jatuh kepadanya. Beban yang terus lebih berat dari rekan lain akan menggerus semangatnya. Kurangi atau bagi ulang bebannya sebelum kinerjanya ikut turun.',
    script: [
      ['Pembuka', '“{name}, saya perhatikan beban {you} paling berat di tim. Saya ingin memastikan {you} baik-baik saja.”'],
      ['Apresiasi', '“Saya sangat terbantu karena {you} [sebut kontribusinya]. Karena itu saya tidak ingin {you} kelelahan.”'],
      ['Pertanyaan', '“Dari semua pekerjaan {you} sekarang, mana yang paling menguras energi?” Lalu: “Mana yang bisa dialihkan ke orang lain?”'],
      ['Jika ia bilang tidak apa-apa', '“Saya senang mendengarnya. Tetap saja, kita pilih satu tugas untuk dialihkan supaya ada ruang bernapas.”'],
      ['Kesepakatan', '“Mulai minggu ini, [sebut tugas] saya alihkan ke [sebut nama]. Kita cek lagi dua minggu lagi.”'],
      ['Penutup', '“Kalau bebannya terasa berat lagi, langsung bilang ke saya.”'],
    ],
    plan: ['Bicara dan pilih satu tugas untuk dialihkan.', 'Alihkan tugas itu dan umumkan ke tim.', 'Cek energinya setelah dua minggu.', 'Putuskan: bebannya sudah wajar, atau perlu penyesuaian lagi.'],
    offsets: [0, 3, 14, 30],
    cues: [['Buka', 'Bebannya paling berat. Tanyakan kabarnya.'], ['Apresiasi', 'Sebut kontribusinya yang paling membantu.'], ['Tanya', '“Mana yang paling menguras energi?”'], ['Tanya lagi', '“Mana yang bisa dialihkan?”'], ['Sepakati', 'Satu tugas dialihkan, cek dua minggu lagi.']],
  },
  recognize: {
    avoid: ["Apresiasi umum seperti “kerja bagus” tanpa contoh.", "Menggabungkan apresiasi dengan kritik dalam satu kalimat.", "Menunda apresiasi sampai penilaian kinerja."],
    title: '{name} bekerja sangat baik, namun jarang mendengar itu dari Anda.',
    diagnosis: '{name} {strength}, namun apresiasi spesifik terakhir dari Anda sudah lama. Tanpa pengakuan, orang terbaik mulai bertanya apakah usahanya terlihat. Beri apresiasi yang spesifik minggu ini, lalu jadikan kebiasaan.',
    script: [
      ['Pembuka', '“{name}, ada yang ingin saya sampaikan, dan seharusnya saya sampaikan lebih awal.”'],
      ['Apresiasi', '“Saat {you} [sebut tindakan spesifik], hasilnya [sebut dampaknya]. Terima kasih, itu kerja yang sangat baik.”'],
      ['Pertanyaan', '“Bagian mana dari pekerjaan ini yang paling {you} nikmati?” Lalu: “Pengakuan seperti apa yang paling berarti buat {you}?”'],
      ['Jika ia canggung', 'Ulangi dampaknya dengan tenang: “Saya serius. Tim benar-benar merasakan hasilnya.”'],
      ['Kesepakatan', '“Saya akan sampaikan kontribusi {you} ini ke [atasan atau tim] minggu ini.”'],
      ['Penutup', '“Teruskan. Saya akan lebih sering menyampaikan hal seperti ini.”'],
    ],
    plan: ['Sampaikan apresiasi spesifik memakai naskah ini.', 'Sampaikan kontribusinya ke atasan atau tim.', 'Beri apresiasi spesifik berikutnya.', 'Jadikan apresiasi dua mingguan sebagai kebiasaan.'],
    offsets: [0, 3, 14, 30],
    cues: [['Buka', 'Ada yang ingin Anda sampaikan sejak lama.'], ['Apresiasi', 'Tindakan spesifik, lalu dampaknya.'], ['Tanya', '“Bagian mana yang paling {you} nikmati?”'], ['Tanya lagi', '“Pengakuan seperti apa yang berarti?”'], ['Sepakati', 'Kontribusinya Anda sampaikan ke atasan atau tim.']],
  },
  grow: {
    avoid: ["Memberi tanggung jawab baru tanpa menanyakan minatnya.", "Menambah beban tanpa menambah wewenang.", "Lupa meninjau perkembangannya."],
    title: '{name} siap untuk tantangan berikutnya.',
    diagnosis: '{name} {strength}, terlibat, dan bebannya wajar. Inilah saat yang tepat untuk menyiapkan langkah berikutnya. Yang paling ia inginkan kemungkinan {desire}, jadi rancang satu tantangan atau tanggung jawab baru ke arah itu.',
    script: [
      ['Pembuka', '“{name}, kinerja {you} sudah stabil di atas standar. Saya ingin membicarakan langkah {you} berikutnya.”'],
      ['Apresiasi', '“Yang paling saya lihat dari {you} adalah [sebut kekuatan utamanya].”'],
      ['Pertanyaan', '“Setahun lagi, {you} ingin sedang mengerjakan apa?” Lalu: “Tanggung jawab apa yang ingin {you} coba?”'],
      ['Jika ia belum tahu', '“Tidak apa-apa. Saya punya satu ide: [sebut tantangannya]. Bagaimana menurut {you}?”'],
      ['Kesepakatan', '“Mulai bulan ini, {you} pegang [sebut tanggung jawab baru]. Kita bahas perkembangannya tiap dua minggu.”'],
      ['Penutup', '“Saya ingin {you} terus tumbuh di tim ini.”'],
    ],
    plan: ['Bicarakan langkah berikutnya memakai naskah ini.', 'Sepakati satu tanggung jawab baru.', 'Tinjau perkembangan tanggung jawab baru.', 'Putuskan langkah pengembangan berikutnya.'],
    offsets: [0, 7, 21, 45],
    cues: [['Buka', 'Kinerjanya stabil. Bahas langkah berikutnya.'], ['Apresiasi', 'Sebut kekuatan utamanya.'], ['Tanya', '“Setahun lagi ingin mengerjakan apa?”'], ['Tawarkan', 'Satu tanggung jawab atau tantangan baru.'], ['Sepakati', 'Mulai kapan, dan cek tiap dua minggu.']],
  },
};

// ── Build everything a screen needs for one member's session ──
export function buildCase(member, formal) {
  const kase = member.case;
  const d = diagnose(kase.type, kase.answers);
  const you = formal ? 'Anda' : 'kamu';
  const You = formal ? 'Anda' : 'Kamu';
  const name = member.name.split(' ')[0];
  const isUnder = kase.type === 'under';
  const t = isUnder ? UNDER[d.key] : PERFORM[d.key];

  const obstacle = isUnder
    ? [d.clarity && 'Standar yang Anda harapkan belum jelas baginya.', d.environment && 'Alat, waktu, atau dukungannya belum cukup.'].filter(Boolean).join(' ') || 'Tanyakan langsung apa yang menghambatnya, karena jawabannya belum terlihat dari luar.'
    : '';
  const fill = (s) => s
    .replaceAll('{facts}', member.facts ? member.facts : t.facts ?? '')
    .replaceAll('{factsCue}', member.facts ? member.facts : 'Sebut 2–3 kejadian dengan tanggalnya.')
    .replaceAll('{name}', name)
    .replaceAll('{problem}', isUnder ? PROBLEM[d.problem] : '')
    .replaceAll('{strength}', !isUnder ? STRENGTH[kase.answers[0]] : '')
    .replaceAll('{desire}', !isUnder ? DESIRE[kase.answers[4]] : '')
    .replaceAll('{obstacle}', obstacle)
    .replaceAll('{You}', You)
    .replaceAll('{you}', you);

  const offsets = t.offsets ?? [0, 3, 7, 14];
  const plan = t.plan.map((text, i) => ({ date: fmtDate(addDays(kase.createdAt, offsets[i])), text: fill(text) }));

  const why = isUnder
    ? `Jawaban pertanyaan 2 menunjukkan ${d.skill ? 'ia pernah berhasil melakukannya' : 'ia jarang atau belum pernah berhasil melakukannya'}. Jawaban pertanyaan 5 dan 6 menunjukkan ${d.will ? 'energi dan sikap yang baik' : 'energi atau sikap yang sedang turun'}.${d.clarity || d.environment ? ' Pertanyaan 3 dan 4 menunjukkan ada hambatan yang perlu Anda bereskan.' : ''} Karena gaya kerjanya ${d.style.name}, ${d.style.tip}.`
    : `Jawaban Anda soal kegelisahan, apresiasi, dan beban kerja menentukan fokus sesi ini. Yang paling ia inginkan menurut Anda adalah ${DESIRE[kase.answers[4]]}. Karena gaya kerjanya ${d.style.name}, ${d.style.tip}.`;

  const quiz = isUnder ? QUIZ_UNDER : QUIZ_PERFORM;
  const labels = isUnder ? EVIDENCE_UNDER : EVIDENCE_PERFORM;
  const evidence = kase.answers.map((ai, qi) => ({ label: labels[qi], value: quiz[qi].o[ai] }));
  const nextIndex = kase.ticks.slice(0, ACTION_STEPS).findIndex((t) => !t);

  return {
    type: kase.type,
    key: d.key,
    avoid: t.avoid,
    evidence,
    meaning: isUnder
      ? { blocked: 'Masalahnya ada di luar dirinya.', unwilling: 'Kemampuannya ada, kemauannya yang turun.', untrained: 'Kemauannya ada, caranya yang belum dikuasai.', both: 'Ia butuh pegangan yang jelas dan kemenangan kecil.' }[d.key]
      : { retain: 'Ia aset tim yang mulai mempertimbangkan pilihan lain.', burnout: 'Bebannya terlalu berat untuk terus dipikul sendiri.', recognize: 'Usahanya belum terlihat dari sudut pandangnya.', grow: 'Ia siap untuk tanggung jawab berikutnya.' }[d.key],
    next: nextIndex === -1 ? null : { index: nextIndex, date: plan[nextIndex].date, due: addDays(kase.createdAt, offsets[nextIndex]), text: plan[nextIndex].text },
    label: d.label,
    status: d.status,
    title: fill(t.title),
    diagnosis: fill(t.diagnosis),
    why,
    chips: [`Gaya: ${d.style.name}`, ...(isUnder ? [`Masalah: ${PROBLEM_SHORT[d.problem]}`] : []), ...d.flags],
    script: t.script.map(([title, text]) => ({ title, text: fill(text) })),
    plan,
    cues: t.cues.map(([label, text]) => ({ label, text: fill(text) })),
    followQ: isUnder ? 'Sudah membaik?' : 'Masih bersemangat dan terlibat?',
    followHint: isUnder
      ? `Bandingkan hasil ${name} dengan kesepakatan saat percakapan.`
      : `Perhatikan energi ${name} dan perubahannya sejak percakapan terakhir.`,
    doneTitle: isUnder ? `${name} kembali ke jalur.` : `${name} tetap terlibat.`,
    doneBody: isUnder
      ? 'Statusnya berubah menjadi sesuai jalur. Cek lagi dalam dua minggu agar perbaikannya bertahan.'
      : 'Jadwalkan sesi berikutnya dalam sebulan agar ia tidak terlupakan.',
    sessionLabel: isUnder ? `Sesi perbaikan: ${PROBLEM_SHORT[d.problem]}` : 'Sesi pengembangan: kinerja bagus',
  };
}
