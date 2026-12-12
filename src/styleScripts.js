// Script lines tuned to the team member's work style (question 7).
// Order in every array: [cepat dan tegas, ramah dan ekspresif, tenang dan stabil, teliti dan hati-hati].
// The app never names the underlying model; the manager only sees a script that fits the person.
// Placeholders: {name}, {you}, {You}, {problem} are filled in engine.js. Cue lines speak to the manager as "Anda".

export const STYLE_SCRIPTS = {
  // ── Perbaiki kinerja ─────────────────────────────────
  unwilling: {
    open: [
      '“{name}, saya minta waktu 15 menit untuk membahas {problem}. Saya akan langsung ke intinya, karena saya tahu {you} mampu menanganinya dan saya ingin kita cepat menemukan jalan keluarnya.”',
      '“{name}, boleh kita berbincang sekitar 15 menit? Saya ingin mendengar kabar {you} dulu, lalu kita bahas {problem} bersama. Saya ingat {you} pernah menangani hal ini dengan sangat baik, jadi saya ingin tahu apa yang berubah belakangan ini.”',
      '“{name}, apakah ada waktu sekitar 15 menit? Saya ingin membahas {problem} dengan santai. Saya tahu {you} pernah menangani hal ini dengan baik, sehingga saya hanya ingin memahami apa yang sedang terjadi supaya saya bisa membantu.”',
      '“{name}, saya ingin meluangkan 15 menit untuk membahas {problem}. Saya sudah menyiapkan beberapa data supaya pembahasannya jelas. Catatan sebelumnya menunjukkan {you} mampu menangani hal ini dengan baik, sehingga saya ingin memahami apa yang berubah.”',
    ],
    close: [
      '“Jadi kita sepakat pada langkah tadi. Saya percaya {you} bisa memperbaiki hasilnya, dan kita cek bersama pada [tanggal].”',
      '“Terima kasih sudah terbuka hari ini. Saya senang kita bisa membahasnya bersama, dan saya yakin {you} bisa kembali ke performa terbaik. Kita bertemu lagi pada [tanggal], dan kalau ada yang menghambat sebelum itu, langsung kabari saya.”',
      '“Terima kasih sudah mau berbagi. Kita jalani langkah ini pelan-pelan, dan saya akan membantu jika ada hambatan. Kita bertemu lagi pada [tanggal] untuk melihat perkembangannya bersama.”',
      '“Saya rangkum dulu: langkahnya [sebut langkah], ukurannya [sebut ukuran], dan kita tinjau pada [tanggal]. Jika ada data atau kendala baru sebelum itu, silakan sampaikan kepada saya.”',
    ],
    cueOpen: [
      'Minta waktu 15 menit, lalu langsung sebutkan topik yang ingin dibahas tanpa basa-basi panjang.',
      'Awali dengan menanyakan kabarnya, lalu ajak membahas perubahan hasil kerjanya dengan nada hangat.',
      'Ajak berbicara dengan tenang, dan sampaikan sejak awal bahwa tujuan Anda adalah membantu.',
      'Sampaikan topik yang akan dibahas, dan tunjukkan bahwa Anda sudah menyiapkan data pendukungnya.',
    ],
  },
  untrained: {
    open: [
      '“{name}, saya lihat {you} sudah berusaha keras. Supaya usaha itu cepat membuahkan hasil, mari kita bahas bagian yang paling menyulitkan, lalu kita bereskan satu per satu.”',
      '“{name}, saya senang melihat semangat {you} dalam mengerjakan tugas ini. Saya ingin membantu supaya usaha {you} terlihat hasilnya, jadi mari kita cari bersama bagian mana yang masih terasa sulit.”',
      '“{name}, saya melihat {you} sudah berusaha dengan sungguh-sungguh. Tidak perlu khawatir, karena belajar cara baru memang butuh waktu. Saya ingin memahami bagian mana yang masih sulit supaya kita bisa melatihnya pelan-pelan.”',
      '“{name}, saya melihat {you} sudah berusaha. Saya ingin kita melihat langkah kerjanya satu per satu, supaya kita tahu persis bagian mana yang perlu diperbaiki dan bagaimana caranya.”',
    ],
    close: [
      '“Fokus pada satu langkah itu dulu. Kalau macet, langsung hubungi saya supaya kita cepat menyelesaikannya.”',
      '“Saya yakin {you} akan cepat menguasainya. Kalau ada bagian yang membingungkan saat mencoba, jangan sungkan bertanya, karena kita belajar bersama.”',
      '“Pelan-pelan saja, yang penting langkahnya benar. Saya akan mendampingi, dan kalau ada yang membingungkan, silakan sampaikan kapan saja.”',
      '“Langkah kerjanya sudah kita tulis, sehingga {you} bisa menjadikannya pegangan saat mencoba. Kalau ada bagian yang belum jelas, catat pertanyaannya dan kita bahas saat saya mengecek perkembangannya nanti.”',
    ],
    cueOpen: [
      'Akui usahanya dalam satu kalimat, lalu langsung tawarkan bantuan untuk bagian yang paling sulit.',
      'Puji semangatnya dengan tulus, lalu ajak mencari bersama bagian yang masih sulit.',
      'Tenangkan dulu bahwa belajar cara baru butuh waktu, lalu tawarkan pendampingan.',
      'Akui usahanya, lalu ajak meninjau langkah kerjanya satu per satu secara runtut.',
    ],
  },
  both: {
    open: [
      '“{name}, saya ingin kita menyamakan harapan hari ini. Saya akan jelaskan standarnya dengan singkat, lalu kita tentukan satu target yang realistis.”',
      '“{name}, terima kasih sudah meluangkan waktu. Saya ingin kita berbincang soal pekerjaan {you} belakangan ini, supaya kita punya gambaran yang sama tentang apa yang diharapkan dan bagaimana saya bisa membantu.”',
      '“{name}, saya ingin kita berbincang dengan santai tentang pekerjaan belakangan ini. Tujuan saya adalah memastikan {you} tahu apa yang diharapkan dan merasa didukung untuk mencapainya.”',
      '“{name}, saya ingin kita menyamakan harapan secara jelas. Saya sudah menuliskan standarnya, sehingga kita bisa membahasnya poin demi poin.”',
    ],
    close: [
      '“Fokus pada target itu dulu, lalu kita tentukan langkah berikutnya setelah melihat hasilnya.”',
      '“Saya ingin {you} berhasil di sini, dan saya percaya kita bisa mulai dari langkah kecil ini. Saya akan mendampingi, jadi kabari saya bagaimana perkembangannya.”',
      '“Kita mulai dari satu langkah kecil, dan {you} tidak menjalaninya sendirian. Saya akan mendampingi sampai hasilnya terlihat.”',
      '“Standar dan target minggu ini sudah tertulis, sehingga {you} bisa memeriksanya kapan saja. Saat meninjau nanti, kita akan melihat angka yang sama.”',
    ],
    cueOpen: [
      'Sampaikan bahwa tujuan percakapan ini adalah menyamakan harapan, lalu langsung jelaskan standarnya dengan singkat.',
      'Buka dengan suasana yang hangat, lalu ajak menyamakan harapan sebagai pembicaraan bersama.',
      'Ajak berbincang dengan santai, dan tegaskan bahwa ia akan didukung untuk mencapai standar.',
      'Tunjukkan standar yang sudah Anda tuliskan, lalu bahas satu per satu.',
    ],
  },
  unclear: {
    open: [
      '“{name}, saya minta 15 menit untuk menyamakan standar {problem}. Saya akan langsung ke intinya, karena saya ingin memastikan {you} tahu persis apa yang saya harapkan.”',
      '“{name}, boleh kita berbincang sekitar 15 menit? Saya ingin mendengar kabar {you} dulu, lalu kita samakan harapan soal {problem}, supaya ke depannya kita sama-sama jelas.”',
      '“{name}, apakah ada waktu sekitar 15 menit? Saya ingin berbincang pelan-pelan soal {problem}. Tidak ada yang perlu dikhawatirkan, saya hanya ingin memastikan harapan saya sudah tersampaikan dengan jelas.”',
      '“{name}, saya ingin meluangkan 15 menit untuk membahas standar {problem}. Saya sudah menuliskan standarnya, sehingga kita bisa memeriksanya poin demi poin.”',
    ],
    close: [
      '“Jadi standarnya sudah jelas. Kita cek bersama pada [tanggal].”',
      '“Terima kasih sudah mau mendengarkan dan bertanya. Saya yakin {you} bisa memenuhinya, dan kita bertemu lagi pada [tanggal] untuk melihat hasilnya.”',
      '“Terima kasih sudah mau berbincang. Kalau ada bagian yang masih membingungkan, silakan bertanya kapan saja tanpa menunggu kita bertemu pada [tanggal].”',
      '“Standar tertulisnya akan saya kirim hari ini, sehingga {you} bisa memeriksanya kapan saja. Kita tinjau hasilnya pada [tanggal] dengan ukuran yang sama.”',
    ],
    cueOpen: [
      'Minta waktu 15 menit dan langsung sampaikan bahwa Anda ingin menyamakan standar.',
      'Tanyakan kabarnya dengan hangat, lalu ajak menyamakan harapan sebagai pembicaraan bersama.',
      'Ajak berbincang dengan tenang, dan sampaikan sejak awal bahwa tujuan Anda memperjelas harapan.',
      'Siapkan standar tertulis, lalu tunjukkan dan bahas satu per satu.',
    ],
  },
  blocked: {
    open: [
      '“{name}, saya tahu {you} mampu dan mau, tetapi hasilnya belum sesuai harapan. Mari kita cari hambatannya sekarang, supaya bisa segera kita singkirkan.”',
      '“{name}, saya selalu melihat {you} punya kemampuan dan semangat yang baik. Karena itu, saya ingin tahu apa yang sedang menghambat, supaya kita bisa mengatasinya bersama.”',
      '“{name}, saya melihat {you} punya kemampuan dan kemauan, sehingga saya yakin ada hal lain yang sedang menghambat. Saya ingin mendengar dari sudut pandang {you} dulu, lalu kita cari jalan keluarnya bersama.”',
      '“{name}, kemampuan dan kemauan {you} sudah terlihat, tetapi hasilnya belum sesuai harapan. Saya ingin kita memetakan hambatannya satu per satu, supaya jelas mana yang perlu saya bantu.”',
    ],
    close: [
      '“Kalau ada hambatan baru sebelum itu, langsung kabari saya. Kita evaluasi minggu depan.”',
      '“Terima kasih sudah terbuka. Saya senang kita menemukan hambatannya bersama, dan saya akan segera mengerjakan bagian saya. Kita evaluasi lagi minggu depan.”',
      '“Terima kasih sudah mau bercerita. Saya akan mengurus bagian saya, dan kita lihat lagi perkembangannya minggu depan.”',
      '“Saya akan mencatat kesepakatan kita hari ini, dan kita evaluasi minggu depan dengan data yang sama.”',
    ],
    cueOpen: [
      'Sampaikan bahwa Anda melihat kemampuan dan kemauannya, lalu langsung ajak mencari hambatannya.',
      'Puji kemampuan dan semangatnya, lalu ajak mencari hambatan bersama dengan nada hangat.',
      'Sampaikan bahwa Anda yakin ada hambatan di luar dirinya, lalu dengarkan sudut pandangnya lebih dulu.',
      'Sampaikan bahwa Anda ingin memetakan hambatannya satu per satu secara jelas.',
    ],
  },

  // ── Kembangkan potensi ───────────────────────────────
  retain: {
    open: [
      '“{name}, saya ingin meluangkan 20 menit untuk membicarakan rencana {you} ke depan. Saya akan terus terang, karena kontribusi {you} penting bagi tim ini.”',
      '“{name}, saya ingin meluangkan 20 menit khusus untuk berbincang tentang {you}, termasuk pengalaman {you} di tim ini dan apa yang {you} harapkan ke depan.”',
      '“{name}, saya ingin meluangkan 20 menit untuk berbincang santai tentang pengalaman {you} di sini. Tidak ada masalah yang ingin saya bahas, saya hanya ingin tahu kabar dan rencana {you}.”',
      '“{name}, saya ingin meluangkan 20 menit untuk membahas perkembangan karier {you} secara terbuka. Saya ingin memahami apa yang sudah berjalan baik dan apa yang perlu diperbaiki dari sisi pekerjaan {you}.”',
    ],
    appreciation: [
      '“Hasil kerja {you} di [sebut kontribusi spesifik] langsung terlihat dampaknya bagi target tim.”',
      '“Saya sering menceritakan bagaimana {you} [sebut kontribusi spesifik], karena dampaknya sangat terasa bagi seluruh tim.”',
      '“Saya ingin {you} tahu bahwa saya menghargai cara {you} [sebut kontribusi spesifik]. Kehadiran {you} membuat tim ini lebih stabil.”',
      '“Saya mencatat bahwa {you} [sebut kontribusi spesifik], dan hasilnya [sebut angka atau dampaknya]. Itu kontribusi yang sangat berarti.”',
    ],
    close: [
      '“{You} penting untuk tim ini, dan saya serius ingin {you} tetap berkembang di sini.”',
      '“Terima kasih sudah terbuka. {You} punya peran penting di tim ini, dan saya ingin {you} terus berkembang bersama kami.”',
      '“Terima kasih sudah mau berbagi. {You} bagian penting dari tim ini, dan saya akan berusaha memastikan {you} tetap nyaman bekerja di sini.”',
      '“Terima kasih sudah menjelaskan dengan terbuka. Saya akan mencatat hal-hal yang kita bahas hari ini, dan jika ada hal lain yang perlu saya ketahui, silakan sampaikan kapan saja.”',
    ],
    cueOpen: [
      'Minta waktu 20 menit, dan sampaikan terus terang bahwa Anda ingin membahas rencananya ke depan.',
      'Ajak berbincang 20 menit dengan nada hangat tentang pengalaman dan harapannya.',
      'Ajak berbincang santai, dan tegaskan bahwa tidak ada masalah yang ingin Anda bahas.',
      'Sampaikan bahwa Anda ingin membahas perkembangan kariernya secara terbuka dan terstruktur.',
    ],
  },
  burnout: {
    open: [
      '“{name}, beban kerja {you} paling besar di tim saat ini. Saya ingin kita segera mencari tugas yang bisa dialihkan.”',
      '“{name}, saya ingin tahu kabar {you}. Saya melihat {you} banyak sekali membantu tim belakangan ini, dan saya ingin memastikan {you} tetap punya energi untuk hal-hal yang {you} sukai.”',
      '“{name}, saya ingin menanyakan kabar {you}. Beban kerja {you} cukup besar dibandingkan rekan lain, dan saya ingin memastikan {you} baik-baik saja serta bebannya masih bisa dikelola.”',
      '“{name}, saya sudah melihat daftar tugas tim, dan beban {you} saat ini lebih besar dibandingkan rekan lain. Saya ingin kita meninjaunya bersama supaya pembagiannya lebih seimbang.”',
    ],
    appreciation: [
      '“{You} sudah menyelesaikan [sebut kontribusinya], dan itu sangat membantu target tim.”',
      '“Tim sangat terbantu karena {you} [sebut kontribusinya]. Saya tidak ingin {you} sampai kelelahan karenanya.”',
      '“Saya sangat menghargai kesediaan {you} membantu, terutama saat [sebut kontribusinya]. Karena itu, saya ingin menjaga agar {you} tidak kelelahan.”',
      '“Dari catatan saya, {you} menangani [sebut jumlah atau jenis tugas], dan hasilnya tetap baik. Saya ingin menjaga agar kualitas itu tidak terganggu karena beban yang berlebihan.”',
    ],
    close: [
      '“Kalau bebannya berat lagi, langsung bilang ke saya supaya kita atur ulang.”',
      '“Terima kasih sudah jujur soal bebannya. Kalau terasa berat lagi, cerita saja ke saya, karena saya lebih senang tahu lebih awal.”',
      '“Terima kasih sudah bercerita. Kalau bebannya terasa berat lagi, sampaikan saja kepada saya kapan pun, dan kita atur ulang bersama.”',
      '“Pembagian tugas yang baru akan saya tuliskan dan bagikan, sehingga semua pihak tahu perubahannya. Kalau ada perubahan beban sebelum peninjauan, silakan sampaikan kepada saya.”',
    ],
    cueOpen: [
      'Sampaikan langsung bahwa bebannya paling besar dan Anda ingin segera menguranginya.',
      'Tanyakan kabarnya dengan hangat, lalu akui seberapa banyak ia membantu tim.',
      'Tanyakan kabarnya dengan tenang, dan pastikan ia merasa aman untuk bercerita.',
      'Tunjukkan data pembagian tugas, lalu ajak meninjaunya bersama.',
    ],
  },
  recognize: {
    open: [
      '“{name}, ada satu hal yang ingin saya sampaikan langsung, dan seharusnya sudah saya sampaikan sejak lama.”',
      '“{name}, saya punya kabar baik yang ingin saya sampaikan, dan sejujurnya seharusnya sudah saya sampaikan dari kemarin-kemarin.”',
      '“{name}, ada hal yang ingin saya sampaikan secara pribadi, dan seharusnya sudah saya sampaikan sejak beberapa waktu lalu.”',
      '“{name}, saya ingin menyampaikan apresiasi atas pekerjaan {you}, lengkap dengan contoh spesifiknya, karena hal ini seharusnya sudah saya sampaikan lebih awal.”',
    ],
    appreciation: [
      '“Saat {you} [sebut tindakan spesifik], hasilnya [sebut dampaknya]. Itu kerja yang sangat baik.”',
      '“Saat {you} [sebut tindakan spesifik], hasilnya [sebut dampaknya], dan tim benar-benar merasakannya. Terima kasih banyak.”',
      '“Saat {you} [sebut tindakan spesifik], hasilnya [sebut dampaknya]. Saya sungguh berterima kasih atas ketekunan {you}.”',
      '“Saat {you} [sebut tindakan spesifik], hasilnya [sebut dampak yang terukur]. Ketelitian {you} membuat hasil itu bisa dicapai.”',
    ],
    close: [
      '“Teruskan. Saya akan lebih sering menyampaikan hal seperti ini.”',
      '“Terima kasih banyak, dan teruskan semangatnya. Saya senang sekali punya {you} di tim ini.”',
      '“Terima kasih atas semua yang sudah {you} lakukan. Mulai sekarang, saya akan lebih sering menyampaikan apresiasi seperti ini.”',
      '“Saya akan mencatat kontribusi ini dalam penilaian kinerja {you}, dan saya akan lebih rutin memberi feedback seperti ini.”',
    ],
    cueOpen: [
      'Langsung sampaikan bahwa ada apresiasi yang ingin Anda berikan.',
      'Buka dengan antusias, karena yang Anda bawa adalah kabar baik.',
      'Sampaikan apresiasi secara pribadi, sebaiknya empat mata.',
      'Siapkan contoh dan data spesifik sebelum menyampaikan apresiasi.',
    ],
  },
  grow: {
    open: [
      '“{name}, kinerja {you} sudah stabil di atas standar. Saya ingin langsung membahas tantangan berikutnya untuk {you}.”',
      '“{name}, saya senang sekali melihat perkembangan {you}. Saya ingin kita berbincang tentang langkah berikutnya, dan saya ingin mendengar apa yang paling membuat {you} bersemangat.”',
      '“{name}, kinerja {you} sudah stabil dan sangat bisa diandalkan. Saya ingin berbincang santai tentang langkah berikutnya, sesuai dengan kesiapan dan keinginan {you}.”',
      '“{name}, kinerja {you} sudah stabil di atas standar. Saya ingin kita membahas pilihan pengembangan berikutnya secara rinci, termasuk tanggung jawab dan ukuran keberhasilannya.”',
    ],
    appreciation: [
      '“Yang paling saya lihat dari {you} adalah [sebut kekuatan utamanya], dan hasilnya jelas terlihat.”',
      '“Yang paling saya kagumi dari {you} adalah [sebut kekuatan utamanya]. Banyak rekan yang terinspirasi karenanya.”',
      '“Yang paling saya hargai dari {you} adalah [sebut kekuatan utamanya]. Tim bisa mengandalkan {you} setiap saat.”',
      '“Yang paling saya lihat dari {you} adalah [sebut kekuatan utamanya], misalnya saat [sebut contoh spesifik].”',
    ],
    close: [
      '“Saya yakin {you} siap, dan saya ingin {you} terus naik di tim ini.”',
      '“Saya sangat antusias melihat {you} mengambil tantangan ini, dan saya ingin {you} terus tumbuh di tim ini.”',
      '“Kita jalani pelan-pelan dan sesuaikan jika perlu. Saya akan mendukung {you} di setiap langkahnya.”',
      '“Saya akan menuliskan tanggung jawab baru beserta ukuran keberhasilannya, supaya kita punya pegangan yang sama. Jika ada yang perlu diperjelas, silakan sampaikan kepada saya.”',
    ],
    cueOpen: [
      'Akui kinerjanya dalam satu kalimat, lalu langsung bahas tantangan berikutnya.',
      'Tunjukkan antusiasme Anda terhadap perkembangannya, lalu tanyakan apa yang membuatnya bersemangat.',
      'Ajak berbincang santai, dan tegaskan bahwa langkah berikutnya akan menyesuaikan kesiapannya.',
      'Siapkan pilihan pengembangan yang rinci, termasuk tanggung jawab dan ukuran keberhasilannya.',
    ],
  },
};

// How to deliver the facts (Perbaiki kinerja), shown before the quoted facts in the script
export const FACTS_STYLE = [
  'Sampaikan faktanya dalam dua atau tiga kalimat, lalu langsung lanjut ke pertanyaan:',
  'Sampaikan faktanya dengan nada bersahabat, lalu jelaskan dampaknya bagi tim:',
  'Sampaikan faktanya dengan tenang dan tanpa nada menyalahkan, lalu beri ia waktu untuk menanggapi:',
  'Sampaikan faktanya lengkap dengan tanggal dan angka, karena ia akan menanyakan detailnya:',
];

// Added to the second Live Mode cue (facts or standard)
export const FACTS_CUE_STYLE = [
  'Bicarakan dengan singkat dan langsung ke intinya.',
  'Jaga nada tetap hangat, dan kaitkan dengan dampaknya bagi tim.',
  'Bicarakan dengan tenang, dan hindari kejutan.',
  'Siapkan tanggal, angka, dan standar tertulisnya.',
];

// Added to the second Live Mode cue (appreciation) in Kembangkan potensi
export const APPRECIATION_CUE_STYLE = [
  'Cukup satu atau dua kalimat, lalu lanjutkan.',
  'Sampaikan dengan antusias, dan kaitkan dengan dampaknya bagi tim.',
  'Sampaikan dengan tulus dan secara pribadi.',
  'Sebutkan contoh dan angka yang spesifik.',
];
