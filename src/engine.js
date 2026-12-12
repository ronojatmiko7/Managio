// Diagnosis engine + DRAFT templates (to be reviewed by Rono before launch).
// Pure functions: answers in, labels/scripts/plans out. No AI, fully predictable.
import { STYLE_SCRIPTS, FACTS_STYLE, FACTS_CUE_STYLE, APPRECIATION_CUE_STYLE } from './styleScripts.js';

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
  const skill = a[1] <= 1; // Sering / Kadang-kadang
  const willScore = [2, 1, 0, 0][a[4]] + [2, 1, 0, 0][a[5]];
  const will = willScore >= 3;
  const clarity = a[2] >= 2;
  const environment = a[3] >= 2;
  const unclear = a[2] === 3; // the standard was never discussed: explain it before judging willingness or skill
  const key = unclear ? 'unclear' : skill && will ? 'blocked' : skill ? 'unwilling' : will ? 'untrained' : 'both';
  const label = { unclear: 'Standar kerja belum pernah dijelaskan dengan jelas', blocked: 'Kemampuan dan kemauan ada, tetapi mungkin ada hambatan', unwilling: 'Kemampuan terlihat, kemauan perlu digali', untrained: 'Ada kemauan, tetapi masih perlu menguasai caranya', both: 'Kemampuan dan motivasi perlu dipahami lebih lanjut' }[key];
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
    diagnosis: '{name} pernah menunjukkan bahwa ia mampu menangani {problem}. Namun, hasilnya belakangan ini belum sesuai harapan. Sebelum menyimpulkan penyebabnya, cari tahu apa yang berubah dan apa yang sedang ia hadapi. Setelah itu, sepakati satu langkah perbaikan yang jelas dan waktu untuk meninjau hasilnya.',
    script: [
      ['Pembuka', '“{name}, apakah ada waktu sekitar 15 menit? Saya ingin membahas {problem}. Saya tahu {you} pernah menangani hal ini dengan baik, jadi saya ingin memahami apa yang berubah belakangan ini.”'],
      ['Fakta', '“{facts}”'],
      ['Pertanyaan', '“Apa yang berubah belakangan ini?” Setelah ia menjawab, lanjutkan dengan, “Apa yang paling memengaruhi pekerjaan akhir-akhir ini?”'],
      ['Jika ia tidak sependapat', '“Saya memahami bahwa kita mungkin melihat situasi ini secara berbeda. Boleh kita lihat datanya bersama? Saya juga ingin memahami sudut pandang yang berbeda.”'],
      ['Kesepakatan', '“Menurut {you}, apa satu langkah realistis yang bisa dilakukan minggu ini? Mari kita sepakati kapan kita akan meninjau perkembangannya.”'],
      ['Penutup', '“Saya percaya {you} bisa memperbaiki hasilnya. Saya akan membantu jika ada hambatan yang perlu kita atasi bersama. Kita bertemu lagi pada [tanggal] untuk melihat perkembangannya.”'],
    ],
    facts: 'Dalam dua minggu terakhir saya melihat [sebut 2–3 kejadian dengan tanggalnya]. Sebelumnya {you} bisa melakukannya dengan baik.',
    plan: ['Bicara 15 menit memakai naskah ini.', 'Cek singkat 5 menit soal komitmennya.', 'Tinjau hasil minggu pertama bersama.', 'Putuskan: sudah membaik, atau masuk langkah berikutnya.'],
    cues: [['Buka', 'Ajak meluangkan waktu sekitar 15 menit agar Anda bisa membahas perubahan yang terjadi dengan tenang.'], ['Fakta', 'Sampaikan fakta dan contoh kejadian yang relevan, lalu jelaskan dampaknya terhadap hasil kerja. {factsCue}'], ['Tanya', 'Tanyakan, “Apa yang berubah belakangan ini?” lalu dengarkan jawabannya sampai selesai.'], ['Dengarkan', 'Beri ia waktu untuk menjelaskan. Dengarkan sampai selesai sebelum menanggapi.'], ['Sepakati', 'Tutup percakapan dengan satu langkah yang akan dilakukan minggu ini dan tanggal untuk meninjau hasilnya bersama.']],
  },
  untrained: {
    avoid: ["Menegur keras atau membandingkannya dengan rekan lain.", "Melepasnya sendirian tanpa contoh.", "Memberi terlalu banyak instruksi sekaligus."],
    title: '{name} sudah berusaha. Mari bantu ia menemukan cara kerja yang tepat.',
    diagnosis: '{name} tampak memiliki kemauan, tetapi mungkin masih membutuhkan arahan untuk menangani {problem}. Cari tahu bagian mana yang belum dikuasai. Setelah itu, jelaskan langkahnya, berikan contoh, dan dampingi saat ia mencoba.',
    script: [
      ['Pembuka', '“{name}, saya melihat {you} sudah berusaha. Saya ingin memahami bagian mana yang masih sulit, supaya kita bisa mencari cara agar usaha tersebut menghasilkan kemajuan.”'],
      ['Fakta', '“{facts}”'],
      ['Pertanyaan', '“Bagian mana yang paling sulit bagi {you} saat mengerjakan tugas ini?” Setelah itu, tanyakan, “Apakah {you} ingin saya menunjukkan contohnya terlebih dahulu?”'],
      ['Jika ia merasa disalahkan', '“Saya tidak sedang mengabaikan usaha {you}. Saya ingin kita menemukan cara kerja yang lebih jelas dan lebih mudah diterapkan.”'],
      ['Kesepakatan', '“Bagaimana kalau minggu ini kita berlatih satu langkah terlebih dahulu, yaitu [sebut langkahnya]? Saya akan mengecek perkembangannya pada [hari].”'],
      ['Penutup', '“Kalau ada bagian yang masih membingungkan saat mencoba, silakan hubungi saya. Kita cari solusinya bersama.”'],
    ],
    facts: 'Untuk {problem}, standar yang saya harapkan adalah [sebut standarnya]. Saat ini hasilnya masih [sebut hasilnya].',
    plan: ['Bicara dan contohkan satu langkah kerja.', 'Amati ia mempraktikkan langkah itu.', 'Beri feedback spesifik atas hasilnya.', 'Putuskan: sudah membaik, atau perlu pelatihan tambahan.'],
    cues: [['Buka', 'Mulailah dengan mengakui usahanya, lalu sampaikan bahwa Anda ingin membantu menemukan cara kerja yang lebih efektif.'], ['Standar', 'Jelaskan standar yang diharapkan, kemudian bandingkan dengan hasil yang terlihat saat ini.'], ['Tanya', 'Tanyakan, “Bagian mana yang paling sulit saat ini?” lalu beri waktu untuk menjawab.'], ['Contohkan', 'Tunjukkan satu langkah kerja terlebih dahulu, kemudian minta ia mencoba langkah tersebut.'], ['Sepakati', 'Tentukan satu langkah yang akan dilatih minggu ini dan sepakati kapan Anda akan mengecek perkembangannya.']],
  },
  both: {
    avoid: ["Memberi target besar sekaligus.", "Menganggap diamnya sebagai tanda setuju.", "Menunggu ia berubah sendiri."],
    title: '{name} membutuhkan arahan yang jelas dan langkah awal yang realistis.',
    diagnosis: '{name} mungkin masih membutuhkan arahan yang lebih jelas dan dukungan untuk kembali mencapai hasil yang diharapkan. Mulailah dengan menyepakati standar yang spesifik, lalu pilih satu target realistis untuk minggu ini. Tinjau hasilnya bersama sebelum menentukan langkah berikutnya.',
    script: [
      ['Pembuka', '“{name}, saya ingin kita menyamakan harapan supaya {you} tahu persis apa yang saya butuhkan.”'],
      ['Fakta', '“{facts}”'],
      ['Pertanyaan', '“Dari standar itu, bagian mana yang menurut {you} paling berat?” Lalu: “Apa yang membuat {you} kurang bersemangat belakangan ini?”'],
      ['Jika ia diam', 'Beri ia waktu untuk berpikir. Jika ia masih belum menjawab, tanyakan dengan lebih spesifik, “Dari beberapa hal tadi, mana yang paling menyulitkan pekerjaan?”'],
      ['Kesepakatan', '“Minggu ini targetnya cukup satu: [sebut target kecil]. Kita cek hari [sebut hari].”'],
      ['Penutup', '“Saya ingin {you} berhasil di sini. Kita mulai dari langkah kecil, dan saya akan dampingi.”'],
    ],
    facts: 'Untuk {problem}, yang terjadi sekarang adalah [sebut kejadiannya]. Standar yang saya harapkan adalah [sebut standarnya].',
    plan: ['Samakan harapan dan sepakati satu target kecil.', 'Cek target kecil pertama.', 'Tambah satu target berikutnya bila berhasil.', 'Putuskan: sudah membaik, atau masuk langkah berikutnya.'],
    cues: [['Buka', 'Jelaskan bahwa tujuan percakapan ini adalah menyamakan harapan agar kedua pihak memahami hasil yang perlu dicapai.'], ['Standar', 'Ceritakan kejadian yang Anda amati, kemudian jelaskan standar kerja yang diharapkan.'], ['Tanya', 'Tanyakan, “Dari hal-hal yang kita bahas, bagian mana yang paling berat?”'], ['Dengarkan', 'Beri waktu untuk berpikir. Jika jawabannya belum jelas, ajukan pertanyaan yang lebih spesifik.'], ['Sepakati', 'Pilih satu target realistis untuk minggu ini, lalu tentukan kapan Anda akan membahas hasilnya bersama.']],
  },
  unclear: {
    avoid: ["Menilai ia malas atau tidak peduli sebelum memastikan ia tahu standarnya.", "Menyebut standar yang hanya ada di kepala Anda.", "Menegur keras untuk hal yang belum pernah Anda bahas dengannya."],
    title: '{name} perlu tahu persis standar yang Anda harapkan. Mulai dari sana.',
    diagnosis: '{name} mungkin belum memahami standar yang Anda harapkan untuk {problem}. Standar yang belum pernah dibahas secara langsung tidak bisa dituntut, sehingga bagian pertama dari perbaikan ada di tangan Anda. Jelaskan standarnya dengan contoh yang konkret, minta ia mengulanginya dengan kalimatnya sendiri, lalu sepakati satu langkah dan tanggal untuk meninjau hasilnya.',
    script: [
      ['Pembuka', '“{name}, saya ingin menyamakan standar {problem} supaya {you} tahu persis apa yang saya harapkan.”'],
      ['Bagian Anda', '“Sebelum kita lanjut, saya perlu mengakui satu hal: saya belum menjelaskan standar ini sejelas yang seharusnya. Itu bagian saya, dan hari ini saya perbaiki.”'],
      ['Fakta', '“{facts}”'],
      ['Pertanyaan', '“Supaya kita sepemahaman, coba {you} jelaskan kembali dengan kata-kata {you} sendiri, apa yang saya harapkan?” Beri ia waktu menjawab. Setelah itu, tanyakan, “Bagian mana dari standar ini yang paling sulit dipenuhi?”'],
      ['Kesepakatan', '“Mulai [hari], standarnya satu: [ulangi standarnya]. Saya akan mengeceknya pada [tanggal], dan kita lihat hasilnya bersama.”'],
      ['Penutup', '“Terima kasih sudah mau mendengarkan. Saya percaya {you} bisa memenuhinya.”'],
    ],
    facts: 'Untuk {problem}, standar yang saya harapkan adalah [sebut standarnya, lengkap dengan angka atau batas waktunya]. Yang saya lihat belakangan ini adalah [sebut kejadiannya].',
    plan: ['Jelaskan standar memakai naskah ini dan minta ia mengulanginya.', 'Tuliskan standarnya dan kirimkan kepadanya pada hari yang sama.', 'Amati apakah standar itu mulai terpenuhi.', 'Putuskan: sudah membaik, atau ada hal lain yang perlu digali.'],
    cues: [['Buka', 'Minta waktu 15 menit dan sampaikan bahwa Anda ingin menyamakan standar.'], ['Standar', 'Akui dulu bahwa Anda belum menjelaskan standarnya dengan jelas, lalu sebutkan standar beserta angka atau contohnya. {factsCue}'], ['Minta ulang', 'Minta ia mengulang standar itu dengan kata-katanya sendiri, lalu tanyakan bagian mana yang paling sulit dipenuhi.'], ['Dengarkan', 'Beri waktu untuk berpikir. Bila ia diam, tunggu beberapa detik sebelum menanyakan apa yang masih membuatnya ragu.'], ['Sepakati', 'Tentukan standar tertulis yang berlaku mulai hari ini dan tanggal untuk meninjau hasilnya.']],
  },
  blocked: {
    avoid: ["Menuntut hasil sebelum hambatannya beres.", "Langsung menyimpulkan ini masalah sikap.", "Menjanjikan bantuan yang tidak bisa Anda penuhi."],
    title: '{name} punya kemampuan dan kemauan. Mari cari hambatan yang perlu diatasi.',
    diagnosis: '{name} menunjukkan kemampuan dan kemauan. Ada kemungkinan faktor di luar dirinya ikut memengaruhi hasil kerja. {obstacle} Bicarakan hambatan tersebut dan sepakati dukungan yang realistis sebelum menetapkan target berikutnya.',
    script: [
      ['Pembuka', '“{name}, saya melihat {you} punya kemampuan dan kemauan untuk menyelesaikan pekerjaan ini. Namun, hasilnya belum sesuai harapan. Saya ingin memahami apakah ada hambatan yang bisa kita atasi bersama.”'],
      ['Fakta', '“{facts}”'],
      ['Pertanyaan', '“Apa yang paling menghambat {you} saat ini?” Lalu: “Kalau satu hal bisa saya bereskan minggu ini, apa itu?”'],
      ['Jika ia menyebut faktor di luar kendalinya', '“Terima kasih sudah menjelaskan. Mari kita lihat bersama, bagian mana yang bisa {you} kendalikan dan bagian mana yang perlu saya bantu.”'],
      ['Kesepakatan', '“Saya akan [sebut bantuan Anda] paling lambat [tanggal]. {You} akan [sebut komitmennya].”'],
      ['Penutup', '“Terima kasih sudah terbuka. Kita evaluasi bersama minggu depan.”'],
    ],
    facts: 'Untuk {problem}, hasilnya belum sesuai harapan: [sebut kejadiannya].',
    plan: ['Bicara dan temukan hambatannya.', 'Bereskan hambatan yang menjadi bagian Anda.', 'Cek apakah hasilnya mulai naik.', 'Putuskan: sudah membaik, atau ada hambatan lain.'],
    cues: [['Buka', 'Sampaikan bahwa Anda melihat kemampuan dan kemauannya, lalu ajak mencari tahu hambatan yang mungkin terjadi.'], ['Fakta', 'Jelaskan hasil yang belum sesuai harapan dengan menyebutkan contoh dan data yang relevan.'], ['Tanya', 'Tanyakan, “Apa yang paling menghambat pekerjaan saat ini?” lalu dengarkan penjelasannya.'], ['Pisahkan', 'Bahas bersama mana yang bisa dikendalikan dan mana yang membutuhkan bantuan atau keputusan dari Anda.'], ['Sepakati', 'Tentukan bantuan yang akan Anda berikan, komitmen yang akan dilakukan anggota tim, dan tanggal untuk meninjau hasilnya.']],
  },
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
export function buildCase(member, formal) {
  const kase = member.case;
  const d = diagnose(kase.type, kase.answers);
  const you = formal ? 'Anda' : 'kamu';
  const You = formal ? 'Anda' : 'Kamu';
  const unnamed = isUnnamed(member);
  const rescue = member.rescue ?? null;
  const sit = rescue ? situationOf(rescue.situation) : null;
  const name = unnamed ? '[nama]' : member.name.split(' ')[0]; // inside scripts, a bracket the manager fills in
  const who = unnamed ? 'anggota tim Anda' : name; // inside explanations
  const Who = unnamed ? 'Anggota tim Anda' : name;
  const isUnder = kase.type === 'under';
  const t = isUnder ? UNDER[d.key] : PERFORM[d.key];

  const obstacle = isUnder
    ? [d.clarity && 'Standar yang diharapkan mungkin belum dipahami dengan jelas.', d.environment && 'Alat, waktu, atau dukungan yang tersedia mungkin belum memadai.'].filter(Boolean).join(' ') || 'Tanyakan langsung apa yang menghambat pekerjaannya. Penyebabnya belum bisa dipastikan dari jawaban yang tersedia.'
    : '';
  const problemPhrase = sit?.phrase ?? PROBLEM[d.problem];
  const fill = (s, prose = false) => s
    .replaceAll('{facts}', member.facts ? member.facts : t.facts ?? '')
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
  const S = STYLE_SCRIPTS[d.key] ?? {};
  const styledScript = t.script.map(([title, text]) => {
    if (title === 'Pembuka' && S.open) return [title, S.open[si]];
    if (title === 'Penutup' && S.close) return [title, S.close[si]];
    if (title === 'Fakta') return [title, `${FACTS_STYLE[si]} ${text}`];
    if (title === 'Apresiasi' && S.appreciation) return [title, S.appreciation[si]];
    return [title, text];
  });
  const styledCues = t.cues.map(([label, text], i) => {
    if (i === 0 && S.cueOpen) return [label, S.cueOpen[si]];
    if (i === 1) return [label, `${text} ${isUnder ? FACTS_CUE_STYLE[si] : APPRECIATION_CUE_STYLE[si]}`];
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

  const why = rescue
    ? `Gambaran ini berasal dari jawaban Anda tentang pemahaman standar, keahlian, dan sikap kerjanya. ${d.key === 'unclear' ? 'Karena standarnya belum pernah dijelaskan dengan jelas, bagian itu diselesaikan lebih dulu sebelum Anda menilai kemauan atau keahliannya.' : ''} Karena karakternya ${d.style.name}, ${d.style.tip}.`.replace('  ', ' ')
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
    meaning: isUnder
      ? { unclear: 'Ia mungkin belum tahu persis standar yang Anda harapkan. Jelaskan standarnya lebih dulu sebelum menilai kemauan atau keahliannya.', blocked: 'Kemampuan dan kemauannya terlihat, tetapi mungkin ada hambatan yang perlu diatasi.', unwilling: 'Kemampuannya terlihat, tetapi alasan di balik perubahan hasil kerjanya perlu digali.', untrained: 'Ia tampak mau berusaha, tetapi mungkin masih membutuhkan arahan atau latihan.', both: 'Ia mungkin membutuhkan arahan yang lebih jelas dan dukungan bertahap.' }[d.key]
      : { retain: 'Ada tanda bahwa ia mungkin sedang mempertimbangkan peluang lain. Tanyakan langsung apa yang ia pikirkan.', burnout: 'Beban kerjanya mungkin terlalu berat dan perlu ditinjau bersama.', recognize: 'Kontribusinya perlu diapresiasi secara lebih spesifik.', grow: 'Ia mungkin siap membahas peluang pengembangan berikutnya.' }[d.key],
    next: nextIndex === -1 ? null : { index: nextIndex, date: plan[nextIndex].date, due: plan[nextIndex].due, text: plan[nextIndex].text },
    label: d.label,
    status: d.status,
    title: fill(t.title, true),
    diagnosis: fill(t.diagnosis, true),
    why,
    chips: [`Gaya: ${d.style.name}`, ...(isUnder ? [`Masalah: ${sit?.short ?? PROBLEM_SHORT[d.problem]}`] : []), ...d.flags],
    script: styledScript.map(([title, text]) => ({ title, text: fill(text) })),
    styleNote: `Naskah ini sudah disesuaikan dengan gaya kerja ${who} yang ${d.style.name}. Kuncinya, ${d.style.tip}.`,
    plan,
    cues: styledCues.map(([label, text]) => ({ label, text: fill(text) })),
    followQ: isUnder ? 'Sudah membaik?' : 'Masih bersemangat dan terlibat?',
    followHint: isUnder
      ? `Bandingkan hasil kerja ${who} dengan hal-hal yang telah disepakati dalam percakapan.`
      : `Perhatikan energi ${who} dan perubahannya sejak percakapan terakhir.`,
    doneTitle: isUnder ? `${Who} kembali ke jalur.` : `${Who} tetap terlibat.`,
    doneBody: isUnder
      ? 'Statusnya berubah menjadi sesuai jalur. Cek lagi dalam dua minggu agar perbaikannya bertahan.'
      : 'Jadwalkan sesi berikutnya dalam sebulan agar ia tidak terlupakan.',
    sessionLabel: isUnder ? `Sesi perbaikan: ${sit?.short ?? PROBLEM_SHORT[d.problem]}` : 'Sesi pengembangan: kinerja bagus',
  };
}
