// What changes in the script per situation, taken from the book "Buku Panduan Lengkap Mengelola Karyawan Bermasalah".
// The root cause (from the four taps) still sets the structure, and the person's character (DISC) still sets the
// tone of the opening and closing. A situation supplies the substance:
//   facts      the {facts} line (what happened, with the right kind of evidence for this situation)
//   ask        the "Pertanyaan" part
//   objection  [title, text] replacing the "Jika ia ..." part
//   add        [title, text] inserted before "Kesepakatan"
//   agree      the "Kesepakatan" part
//   cueAsk / cueAgree  the Poin Kunci lines for Tanya and Sepakati
//   open / close / cueOpen  for behaviour situations, where the cause's work-skill opening would not fit;
//                 these replace the character-styled opening and closing
// default applies to every cause; a cause key (unclear, blocked, unwilling, untrained, both) overrides it.
// For "unclear" and "blocked" the default ask, objection, agree and cues are skipped: those causes need their own
// questions (confirming the standard, removing the obstacle). Their facts and add still apply.
// Placeholders: {name}, {you}, {You}. Brackets [ ] are filled in by the manager inside the app.

export const CAUSE_SPECIFIC = ['unclear', 'blocked'];

export const SITUATION_SCRIPTS = {
  // Bab 3
  genz: {
    default: {
      facts: 'Saya perhatikan beberapa kali [aturan atau cara kerja tim, misalnya jam check-in atau format laporan] tidak {you} jalankan, misalnya pada [tanggal]. Akibatnya, [dampak ke tim atau pelanggan].',
      ask: '“Menurut {you}, cara kerja seperti apa yang membuat {you} paling produktif?” Setelah itu, tanyakan, “Bagian mana dari aturan kita yang paling sulit {you} jalankan, dan apa alasannya?”',
      objection: ['Jika ia bertanya mengapa harus begitu', 'Jawab dengan alasan bisnisnya secara singkat: “Aturan ini ada karena [alasan dan dampaknya ke tim]. Kalau {you} punya cara lain yang hasilnya sama, saya terbuka untuk mendengarnya.”'],
      agree: '“Kita sepakati hasil akhirnya dulu, yaitu [target dan tenggat]. Cara mengerjakannya saya serahkan kepada {you}, dan kita check-in singkat lewat chat setiap [jam].”',
      cueAsk: 'Tanyakan cara kerja yang membuatnya paling produktif, lalu bagian aturan yang paling sulit ia jalankan.',
      cueAgree: 'Sepakati hasil akhir dan tenggatnya, beri ruang pada caranya, lalu tentukan jam check-in singkat setiap hari.',
    },
    unclear: {
      add: ['Alasan di balik aturan', '“Aturan [nama aturan] ada karena [alasan dan dampaknya ke tim]. Hasil yang saya harapkan adalah [hasil], dan untuk caranya, saya terbuka pada usulan {you}.”'],
    },
    unwilling: {
      objection: ['Jika ia merasa aturannya kuno', '“Saya paham sebagian aturan terasa kaku. Tolong usulkan satu perubahan yang menurut {you} lebih baik, lengkap dengan alasannya. Sampai kita putuskan bersama, aturan yang sekarang tetap kita jalankan.”'],
    },
  },

  // Bab 4: always addressed as Bapak/Ibu (see address in rescue.js)
  senior: {
    default: {
      facts: 'Sejak [cara kerja baru] mulai berlaku pada [tanggal], saya melihat [perilaku, misalnya laporan masih dikirim dengan cara lama]. Akibatnya, [dampak ke tim atau target].',
      ask: '“Menurut pengalaman {you}, apa risiko terbesar dari perubahan ini?” Setelah itu, tanyakan, “Bagian mana yang menurut {you} paling perlu kita jaga agar tidak rusak?”',
      objection: ['Jika ia berkata cara lama sudah terbukti', '“Saya setuju cara lama banyak berhasil, dan pengalaman {you} adalah alasan saya membicarakan ini dengan {you} lebih dulu. Perubahan ini tetap berjalan, dan saya ingin {you} ikut menentukan cara menjalankannya dengan aman.”'],
      agree: '“Saya ingin {you} memegang peran [validator, mentor, atau penguji] dalam perubahan ini. Tugas pertamanya adalah [tugas spesifik], paling lambat [tanggal].”',
      cueAsk: 'Mintalah pendapatnya tentang risiko terbesar perubahan ini, lalu dengarkan pengalamannya sampai selesai.',
      cueAgree: 'Berikan peran yang menghargai pengalamannya, dengan satu tugas pertama dan tenggat yang jelas.',
    },
    untrained: {
      add: ['Tawarkan pendampingan', '“Kalau ada bagian dari sistem baru yang belum nyaman dipakai, saya bisa meminta [nama rekan] mendampingi {you} selama minggu pertama.”'],
    },
    both: {
      add: ['Tawarkan pendampingan', '“Kalau ada bagian dari sistem baru yang belum nyaman dipakai, saya bisa meminta [nama rekan] mendampingi {you} selama minggu pertama.”'],
    },
  },

  // Bab 5
  toxic: {
    default: {
      open: '“{name}, saya ingin berbicara sekitar 15 menit tentang cara kita bekerja sama di tim. Ada satu hal yang perlu saya sampaikan secara langsung.”',
      close: '“Terima kasih sudah mendengarkan. Saya ingin {you} tetap menjadi andalan tim, dengan cara bekerja sama yang sesuai standar kita. Kita tinjau lagi pada [tanggal].”',
      cueOpen: 'Sampaikan langsung bahwa ada hal tentang cara bekerja sama yang perlu dibahas, tanpa basa-basi panjang.',
      facts: 'Capaian {you} bulan ini [angka capaian], dan kami sangat menghargainya. Hari ini saya ingin membahas hal yang terpisah dari capaian tersebut, yaitu perilaku {you} saat [kejadian spesifik] pada [tanggal]. Dampaknya, [dampak ke rekan kerja].',
      ask: '“Bagaimana {you} melihat kejadian tersebut?” Setelah itu, tanyakan, “Menurut {you}, apa dampaknya terhadap orang-orang yang bekerja dengan {you}?”',
      objection: ['Jika ia berlindung di balik capaiannya', '“Capaian {you} tetap kami hargai, dan penghargaan itu tidak berubah. Namun, hasil yang bagus tidak menghapus dampak perilaku tadi terhadap tim, sehingga keduanya kita bahas secara terpisah.”'],
      add: ['Garis merah', '“Mulai hari ini, [perilaku yang diharapkan]. [Perilaku garis merah] tidak bisa diterima, dan jika terjadi lagi, prosesnya akan berlanjut sesuai peraturan perusahaan bersama HRD.”'],
      agree: '“Saya akan mencatat setiap kejadian serupa, dan kita tinjau perkembangannya bersama setiap dua minggu, mulai [tanggal].”',
      cueAsk: 'Mintalah ia menceritakan kejadian itu dari sudut pandangnya, lalu tanyakan dampaknya bagi rekan kerja.',
      cueAgree: 'Sebutkan garis merahnya dengan jelas, termasuk konsekuensinya, lalu jadwalkan tinjauan setiap dua minggu.',
    },
    unclear: {
      add: ['Standar perilaku', '“Di tim ini, cara kita bekerja sama adalah [standar perilaku, misalnya menyampaikan kritik secara langsung dan sopan]. Mulai hari ini, standar ini berlaku untuk semua orang, termasuk {you}.”'],
    },
  },

  // Bab 6
  late: {
    default: {
      facts: 'Berdasarkan data absensi, {you} terlambat [jumlah] kali dalam [periode], yaitu pada tanggal [tanggal]. Akibatnya, [dampak, misalnya rapat pagi tertunda atau rekan harus menggantikan].',
      ask: '“Apa yang membuat {you} kesulitan datang tepat waktu?” Setelah itu, tanyakan, “Apa yang bisa membantu {you} datang tepat waktu secara konsisten?”',
      objection: ['Jika ia menyebut rekan lain juga terlambat', '“Saya akan membicarakannya dengan setiap orang yang terlambat, dan aturannya sama untuk semua. Hari ini kita fokus pada kehadiran {you}.”'],
      agree: '“Dalam [dua minggu] ke depan, kita sepakat {you} datang paling lambat pukul [jam]. Dari sisi saya, saya akan membantu dengan [dukungan]. Rekap kesepakatan ini saya kirim lewat email hari ini.”',
      cueAsk: 'Tanyakan apa yang membuatnya sulit datang tepat waktu, lalu apa yang bisa membantunya konsisten.',
      cueAgree: 'Sepakati jam datang selama dua minggu ke depan, dukungan dari Anda, dan kirim rekapnya hari ini.',
    },
    blocked: {
      ask: '“Apa yang terjadi di perjalanan atau di rumah yang membuat jam datang sulit dijaga?” Setelah itu, tanyakan, “Apakah ada penyesuaian jadwal atau rute yang bisa membantu?”',
      agree: '“Kita coba [penyesuaian jadwal atau rute] selama [dua minggu], dan {you} datang paling lambat pukul [jam]. Rekap kesepakatan ini saya kirim lewat email hari ini.”',
      cueAsk: 'Tanyakan apa yang terjadi di perjalanan atau di rumah, lalu apakah ada penyesuaian jadwal atau rute yang membantu.',
      cueAgree: 'Sepakati penyesuaian yang dicoba selama dua minggu dan jam datangnya, lalu kirim rekapnya hari ini.',
    },
  },

  // Bab 8
  below: {
    default: {
      facts: 'Target {you} untuk [periode] adalah [target]. Saat ini capaiannya [capaian], misalnya pada [tugas atau tanggal].',
      ask: '“Tolong tunjukkan langkah demi langkah bagaimana {you} mengerjakan [tugas].” Setelah itu, tanyakan, “Di tahap mana waktu {you} paling banyak habis?”',
      agree: '“Dalam [periode], target {you} adalah [target terukur]. {You} akan mendapatkan [dukungan], dan kita tinjau perkembangannya setiap [hari dan jam].”',
      cueAsk: 'Mintalah ia menunjukkan cara kerjanya langkah demi langkah, lalu tanyakan di tahap mana waktunya paling banyak habis.',
      cueAgree: 'Tetapkan target yang terukur, dukungan yang ia dapat, dan jadwal tinjauan rutin.',
    },
    unwilling: {
      ask: '“Saya tahu {you} pernah mencapai [hasil sebelumnya]. Menurut {you}, apa yang berubah sejak itu?” Setelah itu, tanyakan, “Apa yang paling memengaruhi pekerjaan {you} saat ini?”',
      agree: '“Dalam [periode], target {you} adalah [target terukur], dan kita tinjau setiap [hari dan jam]. Kesepakatan ini saya tuangkan dalam rencana perbaikan kinerja yang ditinjau HRD.”',
    },
    both: {
      agree: '“Dalam [periode], target {you} adalah [target terukur]. {You} akan mendapatkan [dukungan], dan kita tinjau setiap [hari dan jam]. Kesepakatan ini saya tuangkan dalam rencana perbaikan kinerja yang ditinjau HRD.”',
    },
  },

  // Bab 8, for a drop after a good period
  drop: {
    default: {
      facts: 'Sebelumnya, capaian {you} [hasil sebelumnya]. Dalam [periode] terakhir, capaiannya turun menjadi [capaian sekarang], misalnya pada [tugas atau tanggal].',
      ask: '“Saya tahu {you} pernah mencapai [hasil sebelumnya]. Menurut {you}, apa yang berubah sejak itu?” Setelah itu, tanyakan, “Di tahap mana pekerjaan {you} sekarang paling banyak tersendat?”',
      agree: '“Dalam [periode], kita kembalikan capaiannya ke [target terukur]. {You} akan mendapatkan [dukungan], dan kita tinjau perkembangannya setiap [hari dan jam].”',
      cueAsk: 'Ingatkan capaiannya yang dulu, lalu tanyakan apa yang berubah dan di mana pekerjaannya sekarang tersendat.',
      cueAgree: 'Tetapkan target untuk kembali ke capaian sebelumnya, dukungan yang ia dapat, dan jadwal tinjauan rutin.',
    },
  },

  // Bab 9
  conflict: {
    default: {
      open: '“{name}, saya ingin berbicara sekitar 15 menit tentang kerja sama {you} dengan [nama rekan]. Saya akan berbicara dengan kalian berdua secara terpisah lebih dulu.”',
      close: '“Terima kasih sudah terbuka. Setelah saya mendengar sisi [nama rekan], kita bertemu bertiga pada [tanggal].”',
      cueOpen: 'Jelaskan bahwa Anda berbicara dengan kedua pihak secara terpisah sebelum bertemu bertiga.',
      facts: 'Saya melihat ada ketegangan antara {you} dan [nama rekan], misalnya saat [kejadian] pada [tanggal]. Akibatnya, [dampak ke pekerjaan tim].',
      ask: '“Saya ingin mendengar pandangan {you} tentang situasi ini tanpa mencari siapa yang salah. Dari sisi {you}, apa yang sebenarnya terjadi?” Setelah itu, tanyakan, “Apa yang {you} butuhkan dari [nama rekan] agar pekerjaan berjalan lancar?”',
      objection: ['Jika ia terus menyalahkan rekannya', '“Saya juga akan mendengar sisi [nama rekan]. Untuk sekarang, mari kita fokus pada perilaku dan pekerjaan yang bisa kita ubah bersama.”'],
      agree: '“Setelah saya berbicara dengan [nama rekan], kita bertemu bertiga pada [tanggal]. Aturannya dua: tidak memotong pembicaraan, dan fokus pada perilaku.”',
      cueAsk: 'Dengarkan versi ceritanya tanpa mencari siapa yang salah, lalu tanyakan apa yang ia butuhkan dari rekannya.',
      cueAgree: 'Jadwalkan pertemuan bertiga setelah Anda mendengar sisi rekannya, dengan dua aturan bicara yang jelas.',
    },
  },

  // Bab 11
  complain: {
    default: {
      open: '“{name}, saya ingin berbicara sekitar 15 menit tentang beberapa masukan yang {you} sampaikan belakangan ini. Saya menganggapnya serius, dan saya ingin kita mengubahnya menjadi perbaikan.”',
      close: '“Terima kasih sudah mau memimpin solusi ini. Kita lihat hasil langkah pertamanya pada [tanggal].”',
      cueOpen: 'Sampaikan bahwa Anda menganggap masukannya serius dan ingin mengubahnya menjadi perbaikan.',
      facts: 'Dalam [periode] terakhir, {you} beberapa kali menyampaikan keluhan tentang [topik] di [rapat, grup chat, atau ke rekan], misalnya pada [tanggal]. Akibatnya, [dampak, misalnya suasana tim menjadi tegang].',
      ask: '“Terima kasih atas masukannya. Kita sudah memahami masalahnya, yaitu [masalah]. Karena {you} yang paling merasakan masalah ini, solusi apa yang {you} usulkan? Tolong sampaikan minimal tiga opsi.”',
      objection: ['Jika ia enggan ikut mencari solusi', '“Saya akan memastikan dukungan dari pihak terkait. Yang saya minta dari {you} adalah memimpin usulannya, karena {you} yang paling memahami masalahnya.”'],
      add: ['Saluran keluhan', '“Mulai sekarang, keluhan tentang pekerjaan langsung disampaikan kepada saya atau di rapat tim, lengkap dengan usulan solusinya. Dengan begitu, masalahnya bisa segera kita selesaikan.”'],
      agree: '“Kita pilih opsi [pilihan]. Tolong siapkan [langkah pertama] paling lambat [tanggal], karena {you} yang memimpin solusi ini.”',
      cueAsk: 'Ubah keluhannya menjadi tugas: mintalah ia mengusulkan minimal tiga opsi solusi.',
      cueAgree: 'Pilih satu opsi, minta ia memimpin langkah pertamanya, dan sepakati saluran keluhan yang tepat.',
    },
  },

  // Bab 12
  // Book, Bab 11 ("Karyawan yang penuh drama pribadi"): empathy with a professional boundary
  personal: {
    default: {
      open: '“{name}, saya ingin bicara sekitar 15 menit. Beberapa minggu ini saya melihat {you} sedang menghadapi masa yang berat, dan saya juga melihat dampaknya pada pekerjaan.”',
      close: '“Terima kasih sudah terbuka. Kalau ada perubahan, langsung kabari saya. Kita bertemu lagi pada [tanggal].”',
      cueOpen: 'Mulai dengan empati yang tulus, lalu sampaikan bahwa Anda juga perlu membahas dampaknya pada pekerjaan.',
      facts: 'Dalam [periode] terakhir, {you} [jumlah] kali terlambat atau izin mendadak, misalnya pada [tanggal]. Beberapa pekerjaan juga tertunda, seperti [contoh], sehingga rekan tim harus menutupinya.',
      ask: '“Saya ikut sedih mendengar kesulitan yang {you} alami. Agar saya bisa membantu dengan tepat, dukungan apa yang paling {you} butuhkan supaya pekerjaan tetap berjalan?”',
      objection: ['Jika ia merasa tidak dipahami', '“Saya memahami situasi {you} tidak mudah. Sebagai atasan, tanggung jawab saya adalah memastikan pekerjaan tetap berjalan. Jika masalah ini terus memengaruhi kehadiran {you}, saya harus memperlakukannya sebagai masalah disiplin dan kinerja.”'],
      add: ['Bantuan profesional', '“Untuk urusan pribadinya, saya sarankan {you} memanfaatkan [layanan konseling, Employee Assistance Program, atau HRD]. Saya bisa membantu menghubungkan {you} dengan HRD.”'],
      agree: '“Selama [periode], kita sepakati [jam kerja, cara mengajukan izin, atau target output]. Kita cek bersama setiap [hari]. Jika belum membaik, kita lanjutkan dengan rencana perbaikan kinerja yang berfokus pada kehadiran dan output.”',
      cueAsk: 'Tunjukkan empati, lalu tanyakan dukungan apa yang ia butuhkan agar pekerjaannya tetap berjalan.',
      cueAgree: 'Sepakati aturan kehadiran atau output untuk periode tertentu, arahkan ke HRD atau konseling, dan tetapkan jadwal check-in.',
    },
  },
  // Book, Bab 11 ("Ketika karyawan mulai berpolitik dan membentuk kubu"): face the informal leader with data
  politics: {
    default: {
      open: '“{name}, saya ingin bicara empat mata sekitar 20 menit tentang dinamika tim belakangan ini. Saya membawa beberapa catatan, dan saya juga ingin mendengar pandangan {you}.”',
      close: '“Terima kasih sudah mendengarkan. Pengaruh {you} di tim ini besar, dan saya ingin pengaruh itu dipakai untuk menyatukan tim. Kita bicara lagi pada [tanggal].”',
      cueOpen: 'Ajak bicara empat mata di ruang tertutup dengan nada tenang, lalu sampaikan bahwa Anda membawa catatan.',
      facts: 'Dalam [periode] terakhir, saya mendapat informasi bahwa {you} [perilaku, misalnya membahas keputusan promosi di luar forum resmi] kepada [siapa], misalnya pada [tanggal]. Akibatnya, [dampak, misalnya dua kelompok di tim enggan bekerja sama].',
      ask: '“Bagaimana {you} melihat situasi ini? Apa yang membuat {you} merasa perlu membahasnya di luar forum resmi?”',
      objection: ['Jika ia menyangkal', '“Yang saya bahas adalah dampaknya pada tim, dan dampak itu perlu berhenti. Jika ada keberatan tentang sebuah keputusan, sampaikan langsung kepada saya, dan saya akan menjelaskan alasannya berdasarkan data.”'],
      add: ['Transparansi', '“Mulai bulan ini, keputusan tentang [promosi, proyek, atau pembagian kerja] akan saya umumkan bersama alasan dan datanya, sehingga tidak ada lagi ruang untuk kabar yang simpang siur.”'],
      agree: '“Mulai hari ini, keberatan tentang keputusan tim {you} sampaikan langsung kepada saya atau di rapat tim. Saya akan memantau perubahannya sampai [tanggal]. Jika perilaku ini berulang, saya akan melibatkan HRD.”',
      cueAsk: 'Tanyakan pandangannya dan alasan ia membahas keputusan di luar forum resmi. Dengarkan sampai selesai.',
      cueAgree: 'Sepakati saluran resmi untuk keberatan, umumkan keputusan berikutnya bersama datanya, dan tetapkan tanggal tinjauan.',
    },
  },
  mismatch: {
    default: {
      open: '“{name}, saya ingin meluangkan 15 menit untuk mencocokkan laporan {you} dengan data yang kita miliki. Tujuannya agar laporan tim kita akurat.”',
      close: '“Terima kasih atas penjelasannya. Saya akan mencatat hasil pembicaraan ini, dan kita jalankan verifikasinya mulai [tanggal].”',
      cueOpen: 'Sampaikan dengan tenang bahwa Anda ingin mencocokkan laporan dengan data, dengan nada yang tidak menuduh.',
      facts: 'Saya sudah membaca laporan {you} tentang [pencapaian]. Data [sistem] menunjukkan [fakta], dan ada perbedaan pada [bagian yang tidak cocok].',
      ask: '“Bisa {you} jelaskan perbedaan antara laporan {you} dan data ini?” Setelah itu, tanyakan, “Siapa saja yang terlibat dalam menyelesaikan pekerjaan tersebut?”',
      objection: ['Jika ia berkelit atau menyalahkan sistem', 'Tetap tenang dan kembali ke data: “Mari kita cek datanya satu per satu. Bagian mana yang menurut {you} keliru?” Catat semua penjelasannya.'],
      agree: '“Mulai bulan ini, setiap capaian yang {you} laporkan akan diverifikasi oleh [dua pihak] sebelum masuk ke laporan tim.”',
      cueAsk: 'Tunjukkan data pembandingnya, lalu minta ia menjelaskan perbedaannya dan siapa saja yang terlibat.',
      cueAgree: 'Sepakati verifikasi oleh dua pihak untuk setiap capaian yang ia laporkan mulai bulan ini.',
    },
  },
};

// Default plus the cause's own lines; causes that need their own questions keep only facts and add
export function situationOverride(situationId, causeKey) {
  const s = SITUATION_SCRIPTS[situationId];
  if (!s) return null;
  const base = { ...(s.default ?? {}) };
  if (CAUSE_SPECIFIC.includes(causeKey)) {
    ['ask', 'objection', 'agree', 'cueAsk', 'cueAgree'].forEach((k) => delete base[k]);
  }
  return { ...base, ...(s[causeKey] ?? {}) };
}

// How the root cause reads in the "why this script" line
export const CAUSE_SHORT = {
  unclear: 'standar kerjanya mungkin belum jelas baginya',
  blocked: 'ada hambatan di luar dirinya',
  unwilling: 'kemampuannya ada, tetapi semangatnya sedang turun',
  untrained: 'kemauannya ada, tetapi keahliannya belum cukup',
  both: 'ia membutuhkan arahan yang jelas dan dukungan bertahap',
};
