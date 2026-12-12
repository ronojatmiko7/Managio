// Landing page quiz: diagnoses the LEADER's daily challenge (not a team member).
// Each option adds points to one or more challenge areas. Highest score = main challenge.

export const CHALLENGE_QUIZ = [
  { q: 'Berapa orang yang Anda pimpin langsung?', o: [['1–3 orang'], ['4–6 orang'], ['7–12 orang'], ['Lebih dari 12 orang']] },
  {
    q: 'Situasi mana yang paling sering membuat Anda pusing?',
    o: [['Anggota tim belum mencapai target', { under: 2 }], ['Anggota tim berkinerja baik mulai kehilangan semangat', { keep: 2 }], ['Ada percakapan tidak enak yang terus saya tunda', { talk: 2 }], ['Saya mengerjakan sendiri tugas yang seharusnya didelegasikan', { time: 2 }]],
  },
  {
    q: 'Saat anggota tim tidak perform, apa yang biasanya Anda lakukan?',
    o: [['Langsung menegur', { under: 1 }], ['Menunggu ia sadar sendiri', { talk: 2 }], ['Bertanya ke atasan atau senior', { under: 2 }], ['Mengambil alih pekerjaannya', { time: 2 }]],
  },
  {
    q: 'Bagaimana Anda mendukung anggota tim yang perform?',
    o: [['Memberinya lebih banyak tugas', { keep: 2, time: 1 }], ['Jarang memberi feedback karena ia sudah bagus', { keep: 2 }], ['Memberi apresiasi secara rutin'], ['Menyiapkan langkah pengembangannya']],
  },
  {
    q: 'Berapa lama Anda menyiapkan sebuah percakapan sulit?',
    o: [['Tidak menyiapkan, langsung saja', { under: 1 }], ['Beberapa menit'], ['Berhari-hari, sampai susah tidur', { talk: 2 }], ['Saya cenderung menghindarinya', { talk: 2 }]],
  },
  {
    q: 'Apa yang paling Anda khawatirkan sebagai atasan?',
    o: [['Tim gagal mencapai target', { under: 2 }], ['Anggota tim terbaik resign', { keep: 2 }], ['Hubungan dengan tim jadi canggung', { talk: 2 }], ['Tidak punya waktu untuk pekerjaan saya sendiri', { time: 2 }]],
  },
  {
    q: 'Berapa waktu yang Anda punya untuk urusan tim setiap minggu?',
    o: [['Kurang dari 15 menit', { time: 1 }], ['15–30 menit'], ['30–60 menit'], ['Lebih dari 1 jam']],
  },
];

export const CHALLENGES = {
  under: {
    title: 'Mendampingi anggota tim yang kinerjanya menurun',
    body: 'Anda sering menghadapi anggota tim yang belum mencapai standar. Anda membutuhkan cara yang lebih terarah untuk memahami penyebabnya dan menentukan langkah berikutnya.',
    help: ['Tujuh pertanyaan singkat untuk memahami kemampuan, motivasi, dan kemungkinan hambatan', 'Naskah percakapan kata per kata, sesuai gaya kerjanya', 'Rencana aksi bertanggal sampai ia kembali ke jalur'],
  },
  keep: {
    title: 'Mempertahankan anggota tim berkinerja baik',
    body: 'Anggota tim yang perform juga membutuhkan perhatian dan peluang berkembang. Tanpa percakapan yang terbuka, Anda bisa terlambat mengetahui kebutuhan atau rencana mereka.',
    help: ['Deteksi dini: siap tumbuh, kurang diakui, mulai kelelahan, atau berisiko pergi', 'Panduan percakapan retensi dan apresiasi yang spesifik', 'Daftar langkah berikutnya supaya mereka tidak terlupakan'],
  },
  talk: {
    title: 'Memulai percakapan sulit',
    body: 'Anda tahu ada yang perlu dibicarakan, namun menyiapkannya terasa berat sehingga percakapan itu terus tertunda.',
    help: ['Naskah lengkap: pembuka, fakta, pertanyaan, dan penutup', 'Respons siap pakai saat ia menyangkal, marah, atau diam', 'Poin Kunci: hal terpenting tampil di layar selama percakapan'],
  },
  time: {
    title: 'Membagi pekerjaan ke tim',
    body: 'Waktu Anda habis untuk pekerjaan yang seharusnya bisa dikerjakan tim, sehingga urusan people management selalu kalah prioritas.',
    help: ['Tahu siapa yang mampu dan mau, sehingga Anda mendelegasikan dengan tepat', 'Satu sesi selesai dalam satu menit', 'Langkah berikutnya selalu tampil di halaman Tim'],
  },
};

const ORDER = ['under', 'keep', 'talk', 'time'];

export function scoreChallenge(answers) {
  const score = { under: 0, keep: 0, talk: 0, time: 0 };
  answers.forEach((ai, qi) => {
    const pts = CHALLENGE_QUIZ[qi].o[ai][1] ?? {};
    Object.entries(pts).forEach(([k, v]) => { score[k] += v; });
  });
  const ranked = [...ORDER].sort((a, b) => score[b] - score[a] || ORDER.indexOf(a) - ORDER.indexOf(b));
  const main = ranked[0];
  const second = score[ranked[1]] > 0 ? ranked[1] : null;
  const teamSize = CHALLENGE_QUIZ[0].o[answers[0]][0];
  const shortOnTime = answers[6] === 0;
  return { main, second, teamSize, shortOnTime, score };
}
