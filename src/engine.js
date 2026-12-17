// Diagnosis engine + DRAFT templates (to be reviewed by Rono before launch).
// Pure functions: answers in, labels/scripts/plans out. No AI, fully predictable.
import { STYLE_SCRIPTS, FACTS_STYLE, FACTS_CUE_STYLE, APPRECIATION_CUE_STYLE } from './styleScripts.js';

const STYLES = [
  { name: 'singkat dan tegas', tip: 'sampaikan inti pembicaraan tanpa berputar-putar' },
  { name: 'ramah dan ekspresif', tip: 'awali dengan percakapan ringan dan tanyakan kabarnya selama 3–5 menit sebelum membahas pekerjaan' },
  { name: 'tenang dan stabil', tip: 'bicaralah dengan tenang, beri waktu untuk berpikir, dan jangan menyampaikan masalah secara tiba-tiba' },
  { name: 'teliti dan terstruktur', tip: 'siapkan data, contoh, dan standar tertulis yang relevan' },
];

// Index 4 = suspected dishonesty: handled as an investigation, never as a coaching conversation
export const INVESTIGATION = 4;
export const CROSSUNIT = 5; // Bab 10: two units, no diagnosis of one person
import { situationOverride, CAUSE_SHORT } from './situationScripts.js';

const PROBLEM = ['pencapaian target', 'kedisiplinan, terutama soal jam kerja dan kehadiran', 'sikap dan semangat kerja', 'kualitas hasil kerja', 'dugaan ketidakjujuran', 'kerja sama antarunit'];
const PROBLEM_SHORT = ['target tidak tercapai', 'disiplin', 'sikap dan semangat', 'kualitas kerja', 'dugaan tidak jujur', 'ego sektoral antarunit'];
const STRENGTH = ['selalu mencapai bahkan melewati target', 'bisa diandalkan untuk tugas sulit', 'sering membantu rekan lain', 'punya ide perbaikan yang berguna'];
const DESIRE = ['tantangan baru', 'pengakuan', 'keleluasaan mengatur cara kerjanya', 'kepastian karier dan penghasilan'];

import { QUIZ_UNDER, QUIZ_PERFORM } from './data.js';
import { situationOf, rescueEvidence, isUnnamed } from './rescue.js';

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
      retain: { label: 'Kinerja baik, tapi ada risiko resign', status: 'watch' },
      burnout: { label: 'Kinerja baik, tapi ada tanda kelelahan', status: 'watch' },
      recognize: { label: 'Kinerja baik, tapi perlu lebih banyak apresiasi', status: 'good' },
      grow: { label: 'Kinerja baik dan siap berkembang', status: 'good' },
    }[key];
    const flags = [];
    if (key !== 'burnout' && burnout) flags.push('Beban kerja berat');
    if (key !== 'recognize' && recognize) flags.push('Jarang diapresiasi');
    if (key !== 'retain' && a[3] === 1) flags.push('Mulai gelisah');
    return { type, key, ...meta, style, flags };
  }
  if (a[0] === CROSSUNIT) {
    return { type, key: 'crossunit', label: 'KPI kedua unit perlu diselaraskan', status: 'problem', style, flags: [], problem: a[0] };
  }
  if (a[0] === INVESTIGATION) {
    return { type, key: 'investigate', label: 'Perlu diklarifikasi berdasarkan bukti bersama HRD', status: 'problem', style, flags: [], problem: a[0] };
  }
  const skill = a[1] <= 1; // Sering / Kadang-kadang
  const willScore = [2, 1, 0, 0][a[4]] + [2, 1, 0, 0][a[5]];
  const will = willScore >= 3;
  const clarity = a[2] >= 2;
  const environment = a[3] >= 2;
  const unclear = a[2] === 3; // the standard was never discussed: explain it before judging willingness or skill
  const key = unclear ? 'unclear' : skill && will ? 'blocked' : skill ? 'unwilling' : will ? 'untrained' : 'both';
  const label = { unclear: 'Belum memahami standar dan target pekerjaannya', blocked: 'Mampu dan termotivasi, tetapi terkendala situasi kerja', unwilling: 'Mampu bekerja, tetapi motivasinya perlu dibangun', untrained: 'Termotivasi bekerja, tetapi keterampilannya perlu dikembangkan', both: 'Membutuhkan arahan dan pendampingan lebih intensif' }[key];
  const flags = [];
  if (clarity) flags.push('Standar belum jelas');
  if (environment) flags.push('Dukungan kurang');
  return { type, key, label, status: 'problem', style, flags, skill, will, clarity, environment, problem: a[0] };
}

// ── Templates ────────────────────────────────────────────
const UNDER = {
  unwilling: {
    avoid: ["Mengulang teguran tanpa menanyakan penyebabnya.", "Mengambil alih pekerjaannya.", "Menunda percakapan sampai kesabaran Anda habis."],
    title: '{name} punya kemampuan. Mari gali apa yang sedang memengaruhi semangatnya.',
    diagnosis: '{name} pernah menunjukkan bahwa ia mampu menangani {problem} dengan baik. Namun, hasil kerjanya belakangan ini belum sesuai harapan. Jangan langsung menyimpulkan bahwa ia tidak lagi peduli atau tidak mau berusaha. Cari tahu apa yang berubah, apa yang sedang ia hadapi, dan apa yang memengaruhi pekerjaannya. Setelah itu, sepakati satu tindakan perbaikan dan waktu untuk mengevaluasi hasilnya.',
    script: [
      ['Pembuka', '“{name}, saya ingin membahas {problem} selama sekitar 15 menit. Saya tahu {you} punya kemampuan untuk menanganinya. Karena itu, saya ingin memahami apa yang sedang terjadi dan menentukan langkah perbaikannya.”'],
      ['Fakta', '“{facts}”'],
      ['Pertanyaan', '“Menurut {you}, apa yang berubah belakangan ini?” Dengarkan jawabannya, lalu lanjutkan dengan, “Hal apa yang paling memengaruhi pekerjaan {you} saat ini?”'],
      ['Jika ia tidak sependapat', '“Bisa jadi kita melihat situasi ini dari sudut pandang yang berbeda. Mari kita periksa datanya bersama. Saya juga ingin memahami alasan {you} melihatnya seperti itu.”'],
      ['Kesepakatan', '“Menurut {you}, satu langkah apa yang paling realistis untuk dilakukan minggu ini? Mari kita sepakati juga kapan kita akan meninjau perkembangannya.”'],
      ['Penutup', '“Jadi kita sepakat pada langkah tadi. Saya percaya {you} bisa memperbaiki hasilnya, dan kita cek bersama pada [tanggal].”'],
    ],
    facts: 'Dalam dua minggu terakhir, saya mencatat beberapa hal berikut: [sebutkan 2–3 kejadian beserta tanggalnya]. Padahal, sebelumnya {you} mampu mencapai hasil yang kita harapkan.',
    plan: ['Lakukan percakapan sekitar 15 menit dengan panduan ini.', 'Lakukan pengecekan singkat selama 5 menit untuk melihat kemajuan dan komitmennya.', 'Tinjau hasil pada minggu pertama bersama-sama.', 'Evaluasi apakah hasilnya sudah membaik atau perlu dilanjutkan ke tahap berikutnya.'],
    cues: [['Buka', 'Ajak meluangkan waktu sekitar 15 menit agar Anda bisa membahas perubahan yang terjadi dengan tenang.'], ['Fakta', 'Sampaikan fakta dan contoh kejadian yang relevan, lalu jelaskan dampaknya terhadap hasil kerja. {factsCue}'], ['Tanya', 'Tanyakan, “Apa yang berubah belakangan ini?” lalu dengarkan jawabannya sampai selesai.'], ['Dengarkan', 'Beri ia waktu untuk menjelaskan. Dengarkan sampai selesai sebelum menanggapi.'], ['Sepakati', 'Tutup percakapan dengan satu langkah yang akan dilakukan minggu ini dan tanggal untuk meninjau hasilnya bersama.']],
  },
  untrained: {
    avoid: ["Menegur keras atau membandingkannya dengan rekan lain.", "Melepasnya sendirian tanpa contoh.", "Memberi terlalu banyak instruksi sekaligus."],
    title: '{name} sudah berusaha. Mari bantu ia menemukan cara kerja yang tepat.',
    diagnosis: '{name} menunjukkan kemauan untuk bekerja, tetapi masih perlu mengembangkan keterampilan dalam menangani {problem}. Cari tahu bagian pekerjaan yang belum dikuasai. Setelah itu, jelaskan cara yang benar, berikan contoh, dan dampingi saat ia mempraktikkannya.',
    script: [
      ['Pembuka', '“{name}, saya melihat {you} sudah berusaha. Sekarang mari kita cari tahu bagian mana yang masih sulit, lalu kita latih cara mengerjakannya satu per satu.”'],
      ['Fakta', '“{facts}”'],
      ['Pertanyaan', '“Bagian mana yang paling sulit saat {you} mengerjakan tugas ini?” Setelah mendengar jawabannya, tanyakan, “Apakah akan membantu jika saya menunjukkan contoh cara mengerjakannya?”'],
      ['Jika ia merasa disalahkan', '“Saya menghargai usaha yang sudah {you} lakukan. Pembicaraan ini untuk menemukan cara kerja yang lebih tepat dan mudah diterapkan, supaya usaha {you} membuahkan hasil yang lebih baik.”'],
      ['Kesepakatan', '“Minggu ini, mari kita fokus berlatih satu langkah terlebih dahulu: [sebutkan langkahnya]. Saya akan melihat perkembangan {you} pada [hari].”'],
      ['Penutup', '“Fokus pada satu langkah itu dulu. Kalau macet, langsung hubungi saya supaya kita cepat menyelesaikannya.”'],
    ],
    facts: 'Untuk {problem}, standar yang harus dicapai adalah [sebutkan standarnya]. Saat ini, hasil yang dicapai masih [sebutkan hasil aktualnya].',
    plan: ['Lakukan percakapan dan tunjukkan contoh untuk satu langkah kerja.', 'Amati saat ia mempraktikkan langkah tersebut.', 'Berikan umpan balik yang spesifik berdasarkan hasil kerjanya.', 'Putuskan: sudah membaik, atau perlu pelatihan tambahan.'],
    cues: [['Buka', 'Mulailah dengan mengakui usahanya, lalu sampaikan bahwa Anda ingin membantu menemukan cara kerja yang lebih efektif.'], ['Standar', 'Jelaskan standar yang diharapkan, kemudian bandingkan dengan hasil yang terlihat saat ini.'], ['Tanya', 'Tanyakan, “Bagian mana yang paling sulit saat ini?” lalu beri waktu untuk menjawab.'], ['Contohkan', 'Tunjukkan satu langkah kerja terlebih dahulu, kemudian minta ia mencoba langkah tersebut.'], ['Sepakati', 'Tentukan satu langkah yang akan dilatih minggu ini dan sepakati kapan Anda akan mengecek perkembangannya.']],
  },
  both: {
    avoid: ["Memberi target besar sekaligus.", "Menganggap diamnya sebagai tanda setuju.", "Menunggu ia berubah sendiri."],
    title: '{name} membutuhkan arahan yang jelas dan langkah awal yang realistis.',
    diagnosis: '{name} masih membutuhkan arahan yang lebih terstruktur untuk menyelesaikan pekerjaannya. Pastikan ia memahami standar yang harus dicapai, lalu berikan petunjuk yang jelas tentang cara memulainya. Tetapkan satu target kecil yang realistis untuk minggu ini, dampingi pelaksanaannya, dan tinjau hasilnya sebelum menambah target berikutnya.',
    script: [
      ['Pembuka', '“{name}, hari ini saya ingin memastikan kita memiliki pemahaman yang sama tentang pekerjaan {you}. Saya akan menjelaskan standar yang diharapkan, lalu kita sepakati satu target yang bisa {you} capai terlebih dahulu.”'],
      ['Fakta', '“{facts}”'],
      ['Pertanyaan', '“Dari standar yang sudah kita bahas, bagian mana yang paling sulit untuk {you} penuhi?” Setelah itu, tanyakan, “Apa yang membuat pekerjaan ini terasa sulit atau kurang menarik belakangan ini?”'],
      ['Jika ia diam', 'Beri ia waktu untuk berpikir. Jika ia masih belum menjawab, tanyakan dengan lebih spesifik, “Dari beberapa hal tadi, mana yang paling menyulitkan pekerjaan?”'],
      ['Kesepakatan', '“Untuk minggu ini, kita fokus pada satu target terlebih dahulu: [sebutkan target kecil]. Saya akan mengecek perkembangannya pada [sebutkan hari].”'],
      ['Penutup', '“Fokus pada target itu dulu, lalu kita tentukan langkah berikutnya setelah melihat hasilnya.”'],
    ],
    facts: 'Untuk {problem}, kondisi yang terjadi saat ini adalah [sebutkan kejadian atau hasilnya]. Standar yang harus dicapai adalah [sebutkan standar].',
    plan: ['Pastikan standar dipahami dan sepakati satu target kecil.', 'Periksa pencapaian target kecil pertama.', 'Jika target pertama tercapai, sepakati satu target berikutnya.', 'Evaluasi apakah hasilnya sudah membaik atau perlu dilanjutkan ke tahap berikutnya.'],
    cues: [['Buka', 'Jelaskan bahwa tujuan percakapan ini adalah menyamakan harapan agar kedua pihak memahami hasil yang perlu dicapai.'], ['Standar', 'Ceritakan kejadian yang Anda amati, kemudian jelaskan standar kerja yang diharapkan.'], ['Tanya', 'Tanyakan, “Dari hal-hal yang kita bahas, bagian mana yang paling berat?”'], ['Dengarkan', 'Beri waktu untuk berpikir. Jika jawabannya belum jelas, ajukan pertanyaan yang lebih spesifik.'], ['Sepakati', 'Pilih satu target realistis untuk minggu ini, lalu tentukan kapan Anda akan membahas hasilnya bersama.']],
  },
  unclear: {
    avoid: ["Menganggap ia malas atau tidak peduli sebelum memastikan bahwa standar kerja sudah dijelaskan dengan jelas.", "Menuntut standar yang belum pernah disampaikan secara jelas.", "Memarahi anggota tim atas hal yang belum pernah dibahas atau disepakati."],
    title: '{name} perlu tahu persis standar yang Anda harapkan. Mulai dari sana.',
    diagnosis: '{name} mungkin belum memahami standar yang Anda harapkan terkait {problem}. Jika standar belum pernah dijelaskan dengan jelas, jangan langsung menyalahkannya karena tidak memenuhi harapan tersebut. Mulailah dengan menjelaskan standar menggunakan contoh konkret. Minta ia menjelaskan kembali apa yang dipahaminya, lalu sepakati tindakan yang perlu dilakukan dan tanggal untuk meninjau hasilnya.',
    script: [
      ['Pembuka', '“{name}, saya ingin meluangkan 15 menit untuk membahas standar kerja terkait {problem}. Saya akan langsung ke intinya agar kita punya pemahaman yang sama tentang apa yang diharapkan.”'],
      ['Bagian Anda', '“Sebelum kita lanjut, saya ingin mengakui bahwa saya belum menjelaskan standar ini dengan cukup jelas. Itu tanggung jawab saya. Hari ini, saya ingin memperjelasnya agar kita punya acuan yang sama.”'],
      ['Fakta', '“{facts}”'],
      ['Pertanyaan', '“Agar saya tahu penjelasan saya sudah cukup jelas, coba jelaskan kembali dengan kata-kata {you} sendiri: standar apa yang perlu {you} capai?” Setelah ia menjawab, tanyakan, “Bagian mana dari standar tersebut yang menurut {you} paling sulit dipenuhi?”'],
      ['Kesepakatan', '“Mulai [hari], kita akan menggunakan standar berikut: [ulangi standar]. Saya akan meninjau hasilnya pada [tanggal] bersama {you}.”'],
      ['Penutup', '“Jadi standarnya sudah jelas. Kita cek bersama pada [tanggal].”'],
    ],
    facts: 'Untuk {problem}, standar yang harus dicapai adalah [sebutkan standar, termasuk angka atau batas waktunya]. Namun, berdasarkan pengamatan saya, yang terjadi saat ini adalah [sebutkan kejadian atau hasil yang ditemukan].',
    plan: ['Jelaskan standar memakai naskah ini dan minta ia mengulanginya.', 'Tuliskan standarnya dan kirimkan kepadanya pada hari yang sama.', 'Periksa apakah standar tersebut mulai terpenuhi.', 'Evaluasi apakah hasilnya sudah membaik atau masih ada penyebab lain yang perlu ditelusuri.'],
    cues: [['Buka', 'Minta waktu 15 menit dan sampaikan bahwa Anda ingin menyamakan standar.'], ['Standar', 'Akui dulu bahwa Anda belum menjelaskan standarnya dengan jelas, lalu sebutkan standar beserta angka atau contohnya. {factsCue}'], ['Minta ulang', 'Minta ia mengulang standar itu dengan kata-katanya sendiri, lalu tanyakan bagian mana yang paling sulit dipenuhi.'], ['Dengarkan', 'Beri waktu untuk berpikir. Bila ia diam, tunggu beberapa detik sebelum menanyakan apa yang masih membuatnya ragu.'], ['Sepakati', 'Tentukan standar tertulis yang berlaku mulai hari ini dan tanggal untuk meninjau hasilnya.']],
  },
  blocked: {
    avoid: ["Menuntut hasil sebelum hambatannya beres.", "Langsung menyimpulkan ini masalah sikap.", "Menjanjikan bantuan yang tidak bisa Anda penuhi."],
    title: '{name} punya kemampuan dan kemauan. Mari cari hambatan yang perlu diatasi.',
    diagnosis: '{name} memiliki kemampuan dan kemauan untuk bekerja. Namun, hasilnya mungkin terhambat oleh kondisi atau dukungan yang belum memadai. {obstacle} Cari tahu hambatan yang sebenarnya, lalu sepakati dukungan yang dapat diberikan dan langkah yang perlu dilakukan selanjutnya.',
    script: [
      ['Pembuka', '“{name}, saya tahu {you} memiliki kemampuan dan kemauan untuk menyelesaikan pekerjaan ini. Namun, hasilnya belum sesuai harapan. Mari kita cari tahu apa yang menghambat dan apa yang bisa kita lakukan untuk mengatasinya.”'],
      ['Fakta', '“{facts}”'],
      ['Pertanyaan', '“Apa hambatan terbesar yang {you} hadapi saat ini?” Lalu tanyakan, “Jika ada satu hal yang bisa saya bantu selesaikan minggu ini, apa yang paling {you} butuhkan?”'],
      ['Jika ia menyebut faktor di luar kendalinya', '“Terima kasih sudah menjelaskan situasinya. Mari kita bedakan mana yang bisa {you} tangani sendiri dan mana yang membutuhkan bantuan atau keputusan dari saya.”'],
      ['Kesepakatan', '“Saya akan membantu dengan cara [sebutkan bentuk bantuan] paling lambat [tanggal]. Dari sisi {you}, tindakan yang akan dilakukan adalah [sebutkan komitmen].”'],
      ['Penutup', '“Kalau ada hambatan baru sebelum itu, langsung kabari saya. Kita evaluasi minggu depan.”'],
    ],
    facts: 'Untuk {problem}, hasil yang dicapai belum sesuai target. Contohnya, [sebutkan kejadian atau data pendukung].',
    plan: ['Lakukan percakapan untuk mengidentifikasi hambatan.', 'Tindak lanjuti hambatan yang menjadi tanggung jawab Anda.', 'Periksa apakah hasil kerjanya mulai membaik.', 'Putuskan: sudah membaik, atau ada hambatan lain.'],
    cues: [['Buka', 'Sampaikan bahwa Anda melihat kemampuan dan kemauannya, lalu ajak mencari tahu hambatan yang mungkin terjadi.'], ['Fakta', 'Jelaskan hasil yang belum sesuai harapan dengan menyebutkan contoh dan data yang relevan.'], ['Tanya', 'Tanyakan, “Apa yang paling menghambat pekerjaan saat ini?” lalu dengarkan penjelasannya.'], ['Pisahkan', 'Bahas bersama mana yang bisa dikendalikan dan mana yang membutuhkan bantuan atau keputusan dari Anda.'], ['Sepakati', 'Tentukan bantuan yang akan Anda berikan, komitmen yang akan dilakukan anggota tim, dan tanggal untuk meninjau hasilnya.']],
  },
  // Book, Bab 7. The script lines come from the book's Lampiran; it always uses "Anda".
  investigate: {
    avoid: ['Menuduh atau menginterogasi sebelum bukti awal terkumpul.', 'Membahas kecurigaan ini dengan anggota tim lain, termasuk teman dekat Anda di kantor.', 'Mengambil keputusan sendiri tanpa HRD, atau membiarkan prosesnya menggantung terlalu lama.'],
    title: 'Kumpulkan bukti, lalu klarifikasi secara adil bersama HRD.',
    diagnosis: 'Dugaan ketidakjujuran menyangkut integritas, sehingga penanganannya berbeda dari masalah kinerja. Jaga kerahasiaannya, kumpulkan bukti awal bersama HRD, lalu beri ia kesempatan penuh untuk menjelaskan dalam wawancara yang dihadiri minimal dua perwakilan perusahaan. Keputusan diambil bersama HRD sesuai peraturan perusahaan, dan sebaiknya tidak dibiarkan menggantung terlalu lama.',
    script: [
      ['Pembuka', '“Kami sedang meninjau [jenis dokumen] untuk periode [periode], dan ada beberapa hal yang perlu kami klarifikasi bersama Anda.”'],
      ['Pertanyaan', '“Bisakah Anda menjelaskan [transaksi atau kejadian] pada tanggal [tanggal]?”'],
      ['Setelah bukti ditunjukkan', '“Bisakah Anda menjelaskan perbedaan antara laporan ini dan data yang kami terima?”'],
      ['Hak jawab', 'Beri ia kesempatan penuh untuk menjelaskan sudut pandangnya, menyerahkan bukti tandingan, atau mengakui perbuatannya. Catat semua pernyataannya apa adanya.'],
      ['Kesepakatan', '“Kami mencatat penjelasan Anda, dan kami akan menyampaikan keputusan setelah meninjau seluruh bukti bersama HRD.”'],
    ],
    plan: ['Lakukan wawancara klarifikasi di ruang tertutup bersama minimal dua perwakilan manajemen atau HRD, dan catat seluruh pernyataannya.', 'Tinjau penjelasannya bersama HRD dan cocokkan dengan bukti yang ada.', 'Sampaikan keputusan sesuai peraturan perusahaan, didampingi HRD.', 'Periksa apakah sistem pengawasan perlu diperbaiki agar kejadian serupa tidak terulang.'],
    cues: [['Buka', 'Sampaikan dengan tenang bahwa perusahaan sedang meninjau dokumen tertentu dan membutuhkan klarifikasinya.'], ['Tanya', 'Minta ia menjelaskan kejadian atau transaksi pada tanggal tertentu, lalu dengarkan sampai selesai.'], ['Bukti', 'Tunjukkan bukti secara bertahap, lalu tanyakan perbedaan antara laporannya dan data yang ada.'], ['Catat', 'Catat seluruh penjelasannya apa adanya. Hindari perdebatan dan jangan menyimpulkan di tempat.'], ['Tutup', 'Sampaikan bahwa keputusan akan diberikan setelah seluruh bukti ditinjau bersama HRD.']],
  },
};

// Book, Bab 10. A meeting with the heads of both units; the script follows the book's Lampiran and always uses "Anda".
UNDER.crossunit = {
  avoid: ['Mencari siapa yang salah di antara kedua tim.', 'Meminta salah satu tim mengalah tanpa mengubah cara kedua tim diukur.', 'Memakai kalimat yang menyalahkan unit, seperti “Tim [nama] tidak mau membantu.”'],
  title: 'Satukan kedua tim di bawah satu ukuran keberhasilan.',
  diagnosis: 'Ego sektoral biasanya masalah desain sistem. Setiap tim mengejar KPI-nya sendiri, sehingga capaian satu tim bisa merugikan tim lain. Bandingkan KPI kedua tim, temukan titik benturannya, lalu sepakati satu Super-KPI, SLA internal, penanggung jawab, dan tanggal tinjauan yang mengikat keduanya.',
  script: [
    ['Persiapan', 'Sebelum bertemu, tuliskan KPI kedua tim: [KPI tim pertama] dan [KPI tim kedua]. Tandai titik di mana capaian satu tim merugikan tim lainnya, misalnya [contoh benturan].'],
    ['Pembuka', '“Kedua tim sudah bekerja keras, tetapi hasilnya saling merugikan. Saya ingin kita melihat di mana KPI kedua tim saling bertabrakan.”'],
    ['Kejadian', '“Pada [tanggal atau nama proyek], [kejadian, misalnya pengiriman tertunda satu minggu]. Akibatnya, [dampak pada pelanggan atau perusahaan].”'],
    ['Pertanyaan', '“Apa yang paling menghambat tim Anda saat bekerja sama dengan tim [nama tim lain]?” Setelah kedua pihak menjawab, lanjutkan dengan “Satu ukuran keberhasilan apa yang bisa kita kejar bersama?”'],
    ['Kesepakatan', '“Kita tetapkan Super-KPI [ukuran bersama] dan SLA internal [kesepakatan waktu atau proses]. Penanggung jawabnya [nama], dan kita tinjau bersama pada [tanggal].”'],
    ['Penutup', '“Pesaing kita ada di luar perusahaan. Mulai bulan ini, rapat bulanan membahas Super-KPI ini lebih dulu, dan kemenangan bersama akan kita rayakan secara terbuka.”'],
  ],
  plan: ['Bandingkan KPI kedua tim dan tandai titik benturannya sebelum pertemuan.', 'Pertemukan kedua pimpinan tim, lalu sepakati Super-KPI, SLA internal, dan penanggung jawabnya.', 'Jalankan job shadowing atau bentuk tim proyek gabungan untuk masalah yang paling mendesak.', 'Tinjau Super-KPI di rapat bulanan dan rayakan kemenangan kolaborasi pertama secara terbuka.'],
  cues: [['Buka', 'Akui kerja keras kedua tim, lalu ajak mereka melihat benturan KPI bersama.'], ['Kejadian', 'Sebutkan satu kejadian dan dampaknya pada pelanggan tanpa menyalahkan salah satu tim.'], ['Tanya', 'Tanyakan hambatan terbesar setiap tim, lalu cari satu ukuran keberhasilan bersama.'], ['Sepakati', 'Tetapkan Super-KPI, SLA internal, penanggung jawab, dan tanggal tinjauan.'], ['Tutup', 'Pakai bahasa “kita” dan jadwalkan tinjauan bulanan.']],
};

const PERFORM = {
  retain: {
    avoid: ["Langsung menawarkan kenaikan gaji sebelum menggali penyebabnya.", "Menunggu sampai ia menyerahkan surat resign.", "Menjanjikan hal yang tidak bisa Anda perjuangkan."],
    title: '{name} adalah anggota tim yang berkinerja baik. Luangkan waktu untuk memahami rencana dan kebutuhannya.',
    diagnosis: '{name} {strength}, tetapi jawaban Anda menunjukkan kemungkinan ia sedang mempertimbangkan pilihan lain. Luangkan waktu untuk membahas pengalaman kerjanya, hal yang membuatnya ingin bertahan, dan hal yang mungkin mendorongnya mencari peluang lain. Menurut Anda, saat ini ia mungkin menginginkan {desire}; pastikan dengan menanyakannya langsung.',
    script: [
      ['Pembuka', '“{name}, saya ingin meluangkan 20 menit khusus untuk membicarakan pengalaman {you} dan rencana {you} ke depan.”'],
      ['Apresiasi', '“Saya menghargai cara {you} [sebut satu kontribusi spesifik]. Dampaknya besar bagi tim.”'],
      ['Pertanyaan', '“Apa hal yang paling membuat {you} nyaman bekerja di sini?” Setelah itu, tanyakan, “Adakah hal yang belakangan ini membuat {you} mempertimbangkan peluang di tempat lain?”'],
      ['Jika ia menyebut tawaran lain', 'Tetap tenang dan dengarkan lebih dulu. Anda bisa mengatakan, “Terima kasih sudah terbuka. Apa yang ditawarkan peluang tersebut dan belum {you} temukan di sini?”'],
      ['Kesepakatan', '“Dari hal-hal yang {you} sampaikan, ada satu hal yang akan saya tindak lanjuti, yaitu [sebut]. Saya akan memberi kabar paling lambat [tanggal].”'],
      ['Penutup', '“{You} punya kontribusi penting bagi tim ini, dan saya ingin mendukung agar {you} terus berkembang di sini.”'],
    ],
    plan: ['Lakukan percakapan retensi dengan menggunakan panduan ini.', 'Kabari hasil dari hal yang Anda perjuangkan.', 'Cek apakah semangatnya membaik.', 'Putuskan: ia tetap terlibat, atau perlu langkah berikutnya.'],
    offsets: [0, 3, 14, 30],
    cues: [['Buka', 'Ajak meluangkan sekitar 20 menit agar Anda bisa mendengar pengalaman dan rencananya ke depan.'], ['Apresiasi', 'Sebutkan satu kontribusi spesifiknya dan jelaskan dampak positifnya bagi tim.'], ['Tanya', 'Tanyakan, “Apa hal yang paling membuat {you} nyaman bekerja di sini?” lalu dengarkan jawabannya.'], ['Tanya lagi', 'Tanyakan dengan terbuka, “Adakah hal yang belakangan ini membuat {you} mempertimbangkan peluang di tempat lain?”'], ['Sepakati', 'Rangkum satu hal yang akan Anda tindak lanjuti dan sampaikan kapan Anda akan memberi kabar.']],
  },
  burnout: {
    avoid: ["Menambah tugas baru karena ia selalu bisa.", "Memuji ketahanannya tanpa mengurangi bebannya.", "Menunggu ia mengeluh lebih dulu."],
    title: '{name} memikul beban kerja yang berat. Mari pastikan bebannya tetap sehat.',
    diagnosis: '{name} {strength}, dan jawaban Anda menunjukkan bahwa beban kerjanya mungkin lebih berat dibandingkan rekan lain. Jika berlangsung terus-menerus, kondisi ini dapat memengaruhi energi dan kinerjanya. Tinjau pembagian tugas bersama dan cari pekerjaan yang bisa dialihkan atau disesuaikan.',
    script: [
      ['Pembuka', '“{name}, saya melihat beban kerja {you} cukup besar dibandingkan anggota tim lainnya. Saya ingin tahu bagaimana kondisi {you} dan apakah beban ini masih bisa dikelola dengan baik.”'],
      ['Apresiasi', '“Saya sangat terbantu karena {you} [sebut kontribusinya]. Karena itu saya tidak ingin {you} kelelahan.”'],
      ['Pertanyaan', '“Dari semua pekerjaan yang sedang {you} tangani, mana yang paling menyita waktu atau energi? Setelah itu, adakah tugas yang bisa dibagi atau dialihkan ke orang lain?”'],
      ['Jika ia mengatakan semuanya baik-baik saja', '“Saya senang mendengarnya. Meski begitu, mari kita tinjau pembagian tugas agar bebannya tetap seimbang dan bisa dipertahankan.”'],
      ['Kesepakatan', '“Mulai minggu ini, [sebut tugas] saya alihkan ke [sebut nama]. Kita cek lagi dua minggu lagi.”'],
      ['Penutup', '“Kalau bebannya terasa berat lagi, langsung bilang ke saya.”'],
    ],
    plan: ['Bicara dan pilih satu tugas untuk dialihkan.', 'Alihkan tugas itu dan umumkan ke tim.', 'Cek energinya setelah dua minggu.', 'Putuskan: bebannya sudah wajar, atau perlu penyesuaian lagi.'],
    offsets: [0, 3, 14, 30],
    cues: [['Buka', 'Sampaikan bahwa Anda melihat beban kerjanya cukup besar, lalu tanyakan bagaimana kondisinya.'], ['Apresiasi', 'Sebutkan kontribusi yang paling membantu tim dan jelaskan mengapa kontribusi itu berarti.'], ['Tanya', 'Tanyakan, “Dari semua pekerjaan saat ini, mana yang paling menguras waktu atau energi?”'], ['Tanya lagi', 'Lanjutkan dengan, “Adakah tugas yang bisa dibagi atau dialihkan agar beban kerja lebih seimbang?”'], ['Sepakati', 'Sepakati satu tugas yang akan dialihkan dan tentukan waktu untuk meninjau pembagian kerja tersebut.']],
  },
  recognize: {
    avoid: ["Apresiasi umum seperti “kerja bagus” tanpa contoh.", "Menggabungkan apresiasi dengan kritik dalam satu kalimat.", "Menunda apresiasi sampai penilaian kinerja."],
    title: '{name} sudah memberikan kontribusi yang baik. Pastikan apresiasi Anda tersampaikan.',
    diagnosis: '{name} {strength}. Namun, Anda sudah cukup lama belum menyampaikan apresiasi yang spesifik. Sampaikan kontribusi yang Anda hargai, jelaskan dampaknya bagi tim, dan tanyakan bentuk apresiasi yang paling bermakna baginya.',
    script: [
      ['Pembuka', '“{name}, ada hal yang ingin saya apresiasi dan seharusnya sudah saya sampaikan sejak beberapa waktu lalu.”'],
      ['Apresiasi', '“Saat {you} [sebut tindakan spesifik], hasilnya [sebut dampaknya]. Terima kasih, itu kerja yang sangat baik.”'],
      ['Pertanyaan', '“Bagian mana dari pekerjaan ini yang paling {you} nikmati?” Lalu: “Pengakuan seperti apa yang paling berarti buat {you}?”'],
      ['Jika ia merasa canggung', 'Sampaikan dengan tenang, “Saya sungguh menghargai kontribusi itu. Dampaknya terasa bagi tim, dan saya ingin hal itu diketahui.”'],
      ['Kesepakatan', '“Saya akan sampaikan kontribusi {you} ini ke [atasan atau tim] minggu ini.”'],
      ['Penutup', '“Teruskan. Saya akan lebih sering menyampaikan hal seperti ini.”'],
    ],
    plan: ['Sampaikan apresiasi spesifik memakai naskah ini.', 'Sampaikan kontribusinya ke atasan atau tim.', 'Beri apresiasi spesifik berikutnya.', 'Jadikan apresiasi dua mingguan sebagai kebiasaan.'],
    offsets: [0, 3, 14, 30],
    cues: [['Buka', 'Sampaikan bahwa ada kontribusi anggota tim yang ingin Anda apresiasi secara khusus.'], ['Apresiasi', 'Jelaskan tindakan spesifik yang Anda hargai, lalu ceritakan dampaknya bagi tim.'], ['Tanya', 'Tanyakan, “Bagian mana dari pekerjaan ini yang paling {you} nikmati?” lalu dengarkan jawabannya.'], ['Tanya lagi', 'Lanjutkan dengan, “Bentuk apresiasi seperti apa yang paling bermakna?”'], ['Sepakati', 'Sampaikan bahwa Anda akan membagikan kontribusinya kepada pihak terkait dan sepakati kapan hal itu dilakukan.']],
  },
  grow: {
    avoid: ["Memberi tanggung jawab baru tanpa menanyakan minatnya.", "Menambah beban tanpa menambah wewenang.", "Lupa meninjau perkembangannya."],
    title: '{name} mungkin siap mengambil tantangan berikutnya.',
    diagnosis: '{name} {strength}, dan jawaban Anda menunjukkan bahwa ia mungkin siap berkembang. Menurut Anda, ia tertarik pada {desire}. Bicarakan minatnya terlebih dahulu, lalu sepakati peluang pengembangan yang sesuai dengan kesiapan dan kebutuhannya.',
    script: [
      ['Pembuka', '“{name}, kinerja {you} sudah stabil di atas standar. Saya ingin membicarakan langkah {you} berikutnya dan mendengar apa yang ingin dikembangkan.”'],
      ['Apresiasi', '“Yang paling saya lihat dari {you} adalah [sebut kekuatan utamanya].”'],
      ['Pertanyaan', '“Dalam satu tahun ke depan, pekerjaan seperti apa yang ingin {you} kuasai?” Setelah itu, tanyakan, “Tanggung jawab atau tantangan baru apa yang ingin {you} coba?”'],
      ['Jika ia belum tahu', '“Tidak apa-apa jika belum punya jawaban sekarang. Saya punya satu gagasan, yaitu [sebut tantangannya]. Apakah itu menarik untuk dicoba?”'],
      ['Kesepakatan', '“Bagaimana kalau mulai bulan ini {you} mencoba [sebut tanggung jawab baru]? Kita sepakati dukungan yang dibutuhkan dan meninjau perkembangannya setiap dua minggu.”'],
      ['Penutup', '“Saya ingin {you} terus tumbuh di tim ini.”'],
    ],
    plan: ['Bicarakan langkah berikutnya memakai naskah ini.', 'Sepakati satu tanggung jawab baru.', 'Tinjau perkembangan tanggung jawab baru.', 'Putuskan langkah pengembangan berikutnya.'],
    offsets: [0, 7, 21, 45],
    cues: [['Buka', 'Apresiasi kinerjanya yang konsisten, lalu ajak membahas arah pengembangan berikutnya.'], ['Apresiasi', 'Sebutkan kekuatan utamanya dan jelaskan bagaimana kekuatan itu memberi dampak bagi tim.'], ['Tanya', 'Tanyakan, “Dalam satu tahun ke depan, pekerjaan seperti apa yang ingin dikuasai?”'], ['Tawarkan', 'Sampaikan satu peluang tanggung jawab atau tantangan baru, lalu tanyakan apakah ia tertarik mencobanya.'], ['Sepakati', 'Tentukan kapan tanggung jawab baru dimulai dan sepakati waktu untuk meninjau perkembangannya.']],
  },
};

// ── Build everything a screen needs for one member's session ──
// The book's fixed script, split into its parts ("Pembuka: …")
function bookParts(book) {
  return {
    chapter: book.chapter,
    title: book.title,
    parts: book.lines.map((line) => {
      const i = line.indexOf(': ');
      return i > 0 && i < 40 ? { title: line.slice(0, i), text: line.slice(i + 2) } : { title: '', text: line };
    }),
  };
}

export function buildCase(member, formal) {
  const kase = member.case;
  const d = diagnose(kase.type, kase.answers);
  const unnamed = isUnnamed(member);
  const rescue = member.rescue ?? null;
  const sit = rescue ? situationOf(rescue.situation) : null;
  // A senior team member (book, Bab 4) is always addressed as Bapak/Ibu, whatever the app's register
  const senior = sit?.address === 'senior';
  const you = senior ? 'Bapak/Ibu' : formal ? 'Anda' : 'kamu';
  const You = senior ? 'Bapak/Ibu' : formal ? 'Anda' : 'Kamu';
  const firstName = unnamed ? '[nama]' : member.name.split(' ')[0];
  const name = senior ? `Pak/Bu ${firstName}` : firstName; // inside scripts, a bracket the manager fills in
  const who = unnamed ? 'anggota tim Anda' : firstName; // inside explanations
  const Who = unnamed ? 'Anggota tim Anda' : firstName;
  const isUnder = kase.type === 'under';
  const t = isUnder ? UNDER[d.key] : PERFORM[d.key];
  const investigate = d.key === 'investigate';
  const crossunit = d.key === 'crossunit';
  const special = investigate || crossunit; // fixed book scripts: no style, no situation override
  // The book's substance for this situation (facts, questions, pushback, agreement); the cause sets the structure
  const ov = isUnder && sit && !special ? situationOverride(sit.id, d.key) : null;

  const obstacle = isUnder
    ? [d.clarity && 'Standar kerja yang diharapkan mungkin belum dijelaskan atau dipahami sepenuhnya.', d.environment && 'Peralatan, waktu, atau dukungan yang dibutuhkan mungkin belum tersedia secara memadai.'].filter(Boolean).join(' ') || 'Penyebab hambatan belum diketahui. Tanyakan langsung apa yang membuat pekerjaan sulit diselesaikan.'
    : '';
  const problemPhrase = sit?.phrase ?? PROBLEM[d.problem];
  const fill = (s, prose = false) => s
    .replaceAll('{facts}', member.facts ? member.facts : ov?.facts ?? t.facts ?? '')
    .replaceAll('{factsCue}', member.facts ? `Contohnya: “${member.facts}”` : 'Sebutkan dua atau tiga kejadian beserta tanggalnya.')
    .replaceAll('{name}', prose ? Who : name)
    .replaceAll('{problem}', isUnder ? problemPhrase : '')
    .replaceAll('{strength}', !isUnder ? STRENGTH[kase.answers[0]] : '')
    .replaceAll('{desire}', !isUnder ? DESIRE[kase.answers[4]] : '')
    .replaceAll('{obstacle}', obstacle)
    .replaceAll('{You}', You)
    .replaceAll('{you}', you);

  // Dates are chosen by the manager. Example members keep sample dates so the demo reads naturally.
  // Opening, facts or appreciation, and closing follow the person's work style (question 7)
  const si = Math.min(Math.max(kase.answers?.[6] ?? 0, 0), 3);
  const S = special ? {} : STYLE_SCRIPTS[d.key] ?? {};
  const baseScript = t.script.flatMap(([title, text]) => {
    if (!ov) return [[title, text]];
    if (title === 'Pertanyaan' && ov.ask) return [[title, ov.ask]];
    if (title.startsWith('Jika ') && ov.objection) return [ov.objection];
    if (title === 'Kesepakatan') return [...(ov.add ? [ov.add] : []), [title, ov.agree ?? text]];
    return [[title, text]];
  });
  const styledScript = baseScript.map(([title, text]) => {
    if (title === 'Pembuka' && ov?.open) return [title, ov.open];
    if (title === 'Penutup' && ov?.close) return [title, ov.close];
    if (title === 'Pembuka' && S.open) return [title, S.open[si]];
    if (title === 'Penutup' && S.close) return [title, S.close[si]];
    if (title === 'Fakta' && !special) return [title, `${FACTS_STYLE[si]} ${text}`];
    if (title === 'Apresiasi' && S.appreciation) return [title, S.appreciation[si]];
    return [title, text];
  });
  const styledCues = t.cues.map(([label, text], i) => {
    if (ov && label === 'Tanya' && ov.cueAsk) return [label, ov.cueAsk];
    if (ov && label === 'Sepakati' && ov.cueAgree) return [label, ov.cueAgree];
    if (i === 0 && ov?.cueOpen) return [label, ov.cueOpen];
    if (i === 0 && S.cueOpen) return [label, S.cueOpen[si]];
    if (i === 1 && !special) return [label, `${text} ${isUnder ? FACTS_CUE_STYLE[si] : APPRECIATION_CUE_STYLE[si]}`];
    return [label, text];
  });
  const offsets = t.offsets ?? [0, 3, 7, 14];
  const isExample = String(member.id ?? '').startsWith('ex-');
  const dateOf = (i) => {
    const iso = kase.dates?.[i];
    if (iso) return new Date(`${iso}T09:00:00`);
    return isExample ? addDays(kase.createdAt, offsets[i]) : null;
  };
  const plan = t.plan.map((text, i) => {
    const d = dateOf(i);
    return { date: d ? fmtDate(d) : null, iso: kase.dates?.[i] ?? '', due: d, text: fill(text) };
  });

  const why = investigate
    ? 'Dugaan ketidakjujuran ditangani dengan proses klarifikasi yang sama untuk siapa pun. Karena itu, Managio tidak menanyakan kemampuan, kemauan, atau gaya komunikasinya, dan naskahnya selalu memakai sapaan “Anda”.'
    : crossunit
    ? 'Ego sektoral berasal dari cara kedua tim diukur. Karena itu, Managio tidak menilai satu orang, dan naskahnya membantu Anda mempertemukan kedua pimpinan tim.'
    : rescue
    ? `Gambaran ini berasal dari jawaban Anda tentang pemahaman standar, kemampuan, dan kemauan kerjanya. ${d.key === 'unclear' ? 'Karena standarnya belum pernah dijelaskan dengan jelas, bagian itu diselesaikan lebih dulu sebelum Anda menilai kemauan atau kemampuannya.' : ''} Karena gaya komunikasinya ${d.style.name}, ${d.style.tip}.`.replace('  ', ' ')
    : isUnder
    ? `Jawaban pertanyaan 2 menunjukkan ${d.skill ? 'ia pernah berhasil melakukannya' : 'ia jarang atau belum pernah berhasil melakukannya'}. Jawaban pertanyaan 5 dan 6 menunjukkan ${d.will ? 'energi dan sikap yang baik' : 'energi atau sikap yang sedang turun'}.${d.clarity || d.environment ? ' Pertanyaan 3 dan 4 menunjukkan ada hambatan yang perlu Anda bereskan.' : ''} Karena gaya kerjanya ${d.style.name}, ${d.style.tip}.`
    : `Jawaban Anda soal kegelisahan, apresiasi, dan beban kerja menentukan fokus sesi ini. Yang paling ia inginkan menurut Anda adalah ${DESIRE[kase.answers[4]]}. Karena gaya kerjanya ${d.style.name}, ${d.style.tip}.`;

  const quiz = isUnder ? QUIZ_UNDER : QUIZ_PERFORM;
  const labels = isUnder ? EVIDENCE_UNDER : EVIDENCE_PERFORM;
  const evidence = rescue ? rescueEvidence(rescue) : kase.answers.map((ai, qi) => ({ label: labels[qi], value: quiz[qi].o[ai] }));
  const nextIndex = kase.ticks.slice(0, ACTION_STEPS).findIndex((t) => !t);

  return {
    type: kase.type,
    key: d.key,
    avoid: t.avoid,
    evidence,
    meaning: investigate
      ? 'Ini masalah integritas. Kumpulkan bukti dan libatkan HRD sebelum Anda berbicara dengannya.'
      : crossunit
      ? 'Kedua tim mungkin sama-sama bekerja keras, tetapi diukur dengan target yang saling bertabrakan.'
      : isUnder
      ? { unclear: 'Ia mungkin belum tahu persis standar yang Anda harapkan. Jelaskan standarnya lebih dulu sebelum menilai kemauan atau keahliannya.', blocked: 'Kemampuan dan kemauannya terlihat, tetapi mungkin ada hambatan yang perlu diatasi.', unwilling: 'Kemampuannya terlihat, tetapi alasan di balik perubahan hasil kerjanya perlu digali.', untrained: 'Ia tampak mau berusaha, tetapi mungkin masih membutuhkan arahan atau latihan.', both: 'Ia mungkin membutuhkan arahan yang lebih jelas dan dukungan bertahap.' }[d.key]
      : { retain: 'Ada tanda bahwa ia mungkin sedang mempertimbangkan peluang lain. Tanyakan langsung apa yang ia pikirkan.', burnout: 'Beban kerjanya mungkin terlalu berat dan perlu ditinjau bersama.', recognize: 'Kontribusinya perlu diapresiasi secara lebih spesifik.', grow: 'Ia mungkin siap membahas peluang pengembangan berikutnya.' }[d.key],
    next: nextIndex === -1 ? null : { index: nextIndex, date: plan[nextIndex].date, due: plan[nextIndex].due, text: plan[nextIndex].text },
    label: d.label,
    status: d.status,
    title: fill(t.title, true),
    diagnosis: fill(t.diagnosis, true),
    why,
    chips: investigate ? [`Masalah: ${sit?.short ?? PROBLEM_SHORT[d.problem]}`, 'Libatkan HRD'] : crossunit ? [`Masalah: ${sit?.short ?? PROBLEM_SHORT[d.problem]}`, 'Super-KPI'] : [`Gaya: ${d.style.name}`, ...(isUnder ? [`Masalah: ${sit?.short ?? PROBLEM_SHORT[d.problem]}`] : []), ...d.flags],
    script: styledScript.map(([title, text]) => ({ title, text: fill(text) })),
    tailor: ov ? `Disusun untuk ${who} berdasarkan situasinya (${sit.short}), kemungkinan penyebabnya (${CAUSE_SHORT[d.key] ?? d.label.toLowerCase()}), dan gaya komunikasinya (${d.style.name}). Kuncinya, ${d.style.tip}.` : null,
    bookScript: isUnder && sit?.book && !special ? bookParts(sit.book) : null,
    styleNote: investigate ? 'Naskah ini berasal dari Bab 7 buku Panduan Lengkap Mengelola Karyawan Bermasalah. Jalankan wawancara bersama minimal dua perwakilan manajemen atau HRD.' : crossunit ? 'Naskah ini berasal dari Bab 10 buku Panduan Lengkap Mengelola Karyawan Bermasalah. Pertemukan kedua pimpinan tim dalam satu ruangan.' : `Naskah ini sudah disesuaikan dengan gaya komunikasi ${who} yang ${d.style.name}. Kuncinya, ${d.style.tip}.`,
    plan,
    cues: styledCues.map(([label, text]) => ({ label, text: fill(text) })),
    followQ: investigate ? 'Prosesnya sudah selesai?' : crossunit ? 'Kedua tim sudah bekerja sama?' : isUnder ? 'Sudah membaik?' : 'Masih bersemangat dan terlibat?',
    followHint: investigate
      ? 'Pastikan keputusan sudah diambil bersama HRD dan disampaikan sesuai peraturan perusahaan.'
      : crossunit
      ? 'Bandingkan capaian Super-KPI dan SLA internal dengan kesepakatan di pertemuan.'
      : isUnder
      ? `Bandingkan hasil kerja ${who} dengan hal-hal yang telah disepakati dalam percakapan.`
      : `Perhatikan energi ${who} dan perubahannya sejak percakapan terakhir.`,
    doneTitle: investigate ? 'Proses klarifikasi selesai.' : crossunit ? 'Kedua tim bekerja di bawah satu tujuan.' : isUnder ? `${Who} kembali ke jalur.` : `${Who} tetap terlibat.`,
    doneBody: investigate
      ? 'Simpan catatan wawancara dan keputusan di HRD. Periksa juga apakah sistem pengawasannya perlu diperbaiki.'
      : crossunit
      ? 'Tetap tinjau Super-KPI di rapat bulanan, dan rayakan setiap kemenangan bersama secara terbuka.'
      : isUnder
      ? 'Statusnya berubah menjadi sesuai jalur. Cek lagi dalam dua minggu agar perbaikannya bertahan.'
      : 'Jadwalkan sesi berikutnya dalam sebulan agar ia tidak terlupakan.',
    sessionLabel: investigate ? 'Klarifikasi: dugaan tidak jujur' : crossunit ? 'Pertemuan lintas unit: ego sektoral' : isUnder ? `Sesi perbaikan: ${sit?.short ?? PROBLEM_SHORT[d.problem]}` : 'Sesi pengembangan: kinerja bagus',
  };
}
