import { useEffect, useRef, useState } from 'react';
import { registerTester } from '../beta.js';
import { sendSignInLink } from '../sync.js';
import { track } from '../beta.js';
import { LP_SITUATION_KEY } from '../rescue.js';
import { validWa } from '../access.js';
import { PRICE_LABEL, SCALEV_CHECKOUT_URL } from '../config.js';
import { Logo, Lifebuoy, CheckCircle, Doc, Chat, Calendar, Warning, Play } from '../components/Icons.jsx';

// All copy on this page comes from "Managio_naskah_landing_page_revisi.md", word for word.
// Order matches SITUATIONS in rescue.js (late, below, argue, drop, morale, conflict), so the chosen index maps to the app's situation id.
const SITUATION_IDS = ['late', 'below', 'argue', 'drop', 'morale', 'conflict'];
const PICKS = [
  ['Sering terlambat atau kurang disiplin', '“[nama], saya ingin meluangkan sekitar 15 menit untuk membahas kedisiplinan, terutama terkait jam kerja dan kehadiran. Saya ingin memahami apa yang sedang terjadi dan menyepakati langkah perbaikan yang perlu dilakukan.”'],
  ['Hasil kerjanya di bawah standar', '“[nama], saya ingin meluangkan sekitar 15 menit untuk membahas kualitas hasil kerja. Saya ingin memahami apa yang menyebabkan hasilnya belum sesuai harapan dan menyepakati langkah perbaikannya.”'],
  ['Menyanggah atau menyampaikan ketidaksetujuan di depan anggota tim lain', '“[nama], saya ingin meluangkan sekitar 15 menit untuk membahas cara menyampaikan ketidaksetujuan di dalam tim. Saya ingin mendengar sudut pandang Anda dan menyepakati cara berkomunikasi yang lebih efektif.”'],
  ['Kinerjanya turun drastis', '“[nama], saya ingin meluangkan sekitar 15 menit untuk membahas pencapaian hasil kerja. Saya ingin memahami perubahan yang terjadi dan mencari langkah yang dapat membantu memperbaiki hasilnya.”'],
  ['Terlihat kehilangan semangat atau menunjukkan keinginan untuk resign', '“[nama], saya ingin meluangkan sekitar 15 menit untuk membahas motivasi dan keterlibatan Anda dalam pekerjaan. Saya ingin mendengar bagaimana kondisi Anda belakangan ini dan memahami apa yang memengaruhi semangat kerja Anda.”'],
  ['Mengalami konflik dengan rekan satu tim', '“[nama], saya ingin meluangkan sekitar 15 menit untuk membahas hubungan kerja dengan rekan satu tim. Saya ingin memahami situasi yang terjadi dan mencari cara agar kerja sama tim dapat berjalan lebih baik.”'],
];

const STEPS = [
  ['Pilih situasinya.', 'Pilih masalah yang sedang Anda hadapi dengan anggota tim. Anda tidak perlu memasukkan nama siapa pun.'],
  ['Jawab beberapa pertanyaan singkat.', 'Berikan gambaran tentang pemahaman anggota tim terhadap standar, kemampuan, kemauan kerja, dan gaya komunikasinya. Setiap pertanyaan dapat dijawab dengan satu pilihan.'],
  ['Gunakan panduan percakapannya.', 'Managio menyajikan gambaran situasi, hal yang perlu dihindari, panduan percakapan bertahap, serta rencana tindak lanjut dengan tanggal yang dapat Anda tentukan.'],
];

const FEATURES = [
  [<Doc key="i" />, 'Gambaran situasi.', 'Ringkasan kondisi anggota tim dan kemungkinan faktor yang memengaruhi kinerjanya. Ini membantu Anda memahami situasi sebelum menentukan tindakan.'],
  [<Warning key="i" />, 'Hal yang perlu Anda hindari.', 'Tiga respons yang berisiko memperburuk situasi dan sebaiknya dihindari saat berbicara dengan anggota tim.'],
  [<Chat key="i" />, 'Panduan percakapan bertahap.', 'Panduan dari pembuka hingga penutup. Gaya komunikasi anggota tim (tegas dan langsung, ramah dan ekspresif, tenang dan stabil, atau teliti dan terstruktur) digunakan untuk menyesuaikan cara penyampaian pada bagian-bagian naskah yang relevan.'],
  [<Calendar key="i" />, 'Rencana tindak lanjut.', 'Langkah-langkah setelah percakapan, dengan tanggal yang dapat Anda tentukan sesuai kondisi pekerjaan.'],
  [<Play key="i" />, 'Poin Kunci.', 'Ringkasan singkat berisi hal-hal penting yang dapat Anda buka sebagai pengingat saat melakukan percakapan.'],
];

const stepNum = { width: 36, height: 36, borderRadius: 8, background: 'var(--primary-tint)', color: 'var(--primary-pressed)', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 };
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Landing() {
  const [sel, setSel] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const formRef = useRef(null);
  const pickRef = useRef(null);

  useEffect(() => {
    const prev = document.title;
    document.title = 'Managio — Panduan Percakapan untuk Mengatasi Masalah Kinerja Tim';
    return () => { document.title = prev; };
  }, []);
  useEffect(() => { if (showForm) formRef.current?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' }); }, [showForm]);

  const pick = (i) => {
    setSel(i); setShowForm(false);
    try { localStorage.setItem(LP_SITUATION_KEY, SITUATION_IDS[i]); } catch { /* storage optional */ }
    track('landing_situation_selected', { situation: SITUATION_IDS[i] });
  };
  const toPick = (e) => { e.preventDefault(); pickRef.current?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); };

  return (
    <div className="lp">
      <div className="lp-band">
        <div className="lp-inner">
          <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Logo size={30} /><span style={{ fontSize: '1.125rem', fontWeight: 700 }}>Managio</span>
            </div>
            <a href="#/" className="strong" style={{ textDecoration: 'none', padding: '10px 4px', color: '#fff' }}>Masuk</a>
          </header>

          <div className="lp-hero">
            <section className="lp-hero-main">
              <span className="lp-kicker"><span className="ico"><Lifebuoy size={14} /></span>Panduan praktis untuk manajer</span>
              <h1 className="lp-title">Bingung harus bicara apa saat anggota tim bermasalah? Managio membantu Anda menemukan kata-kata yang tepat.</h1>
              <p className="lp-sub">Pilih situasi yang sedang Anda hadapi, jawab beberapa pertanyaan singkat tentang anggota tim, lalu dapatkan panduan percakapan yang sesuai dengan kondisinya. Gunakan sebagai bekal untuk memulai pembicaraan hari ini.</p>
              <span className="lp-badge">Kasus pertama gratis · akses selamanya {PRICE_LABEL}</span>

              <div className="lp-pick" id="pilih" ref={pickRef} style={{ scrollMarginTop: 16 }}>
                <h2>Situasi apa yang sedang Anda hadapi dengan anggota tim?</h2>
                <span className="small muted">Pilih situasi yang paling menggambarkan masalah saat ini. Anda tidak perlu memasukkan nama anggota tim.</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {PICKS.map(([label], i) => (
                    <button key={label} type="button" className="lp-opt" aria-pressed={sel === i} onClick={() => pick(i)}>
                      <span className="dot-r" aria-hidden="true" />{label}
                    </button>
                  ))}
                </div>

                {sel !== null && (
                  <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div className="lp-preview" aria-live="polite">
                      <span className="caption strong" style={{ color: 'var(--primary-pressed)' }}>Contoh kalimat untuk memulai percakapan</span>
                      <p className="lp-quote">{PICKS[sel][1]}</p>
                    </div>
                    <span className="small muted">Ini adalah contoh kalimat pembuka. Setelah menjawab pertanyaan singkat, Anda akan mendapatkan panduan percakapan bertahap yang disesuaikan dengan situasi serta gaya komunikasi anggota tim.</span>
                    {!showForm && (
                      <>
                        <button type="button" className="btn sos pulse" onClick={() => setShowForm(true)}><Lifebuoy size={20} />Lihat panduan percakapan gratis</button>
                        <span className="caption muted" style={{ textAlign: 'center' }}>Lanjutkan dengan menjawab beberapa pertanyaan singkat. Anda tidak perlu memasukkan nama anggota tim.</span>
                      </>
                    )}
                  </div>
                )}

                {showForm && <div ref={formRef}><Signup /></div>}
              </div>
            </section>

            <section className="lp-phone-col" aria-label="Contoh hasil di aplikasi" style={{ display: 'flex', justifyContent: 'center' }}>
              <div className="lp-phone">
                <div className="lp-phone-in">
                  <span className="caption strong muted" style={{ textAlign: 'center' }}>Contoh hasil analisis</span>
                  <div className="tint" style={{ padding: 14, borderRadius: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <span className="chip on-tint wrap" style={{ alignSelf: 'flex-start', fontSize: 11 }}>Memiliki kemampuan, tetapi motivasi kerjanya perlu digali</span>
                    <span style={{ fontSize: 15, lineHeight: '20px', fontWeight: 700 }}>Anggota tim ini memiliki kemampuan. Cari tahu apa yang sedang memengaruhi semangat kerjanya.</span>
                  </div>
                  <div className="card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10, boxShadow: 'none', borderRadius: 16 }}>
                    <span style={{ fontSize: 13, fontWeight: 700 }}>Naskah percakapan</span>
                    {[
                      '“[nama], saya ingin meluangkan sekitar 15 menit untuk membahas kedisiplinan, terutama terkait jam kerja dan kehadiran. Saya ingin memahami apa yang sedang terjadi dan menyepakati langkah perbaikan yang perlu dilakukan.”',
                      '“Menurut Anda, apa yang berubah belakangan ini sehingga kedisiplinan kerja mulai terganggu?”',
                      '“Apa satu langkah yang bisa Anda lakukan minggu ini untuk memperbaiki kedisiplinan? Mari kita sepakati kapan kita akan meninjau perkembangannya.”',
                    ].map((t, i) => (
                      <div key={i} style={{ display: 'flex', gap: 8 }}>
                        <span className="step-num" style={{ width: 20, height: 20, fontSize: 11 }}>{i + 1}</span>
                        <span style={{ fontSize: 12, lineHeight: '17px' }}>{t}</span>
                      </div>
                    ))}
                  </div>
                  <span className="btn" style={{ minHeight: 40, fontSize: 13 }}>Lihat Poin Kunci</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      <div className="lp-wrap">
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h2 className="h1">Cara kerjanya</h2>
          <div className="lp-steps">
            {STEPS.map(([t, d], i) => (
              <div key={t} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <span style={stepNum}>{i + 1}</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span className="strong">{t}</span>
                  <span className="muted" style={{ fontSize: '.9375rem', lineHeight: 1.45 }}>{d}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h2 className="h1">Panduan yang Anda dapatkan</h2>
          <div className="lp-features">
            {FEATURES.map(([icon, t, d]) => (
              <div key={t} className="lp-feat">
                <span className="ico">{icon}</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span className="strong">{t}</span>
                  <span className="muted" style={{ fontSize: '.9375rem', lineHeight: 1.45 }}>{d}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="small muted" style={{ margin: 0 }}>Jika jawaban awal belum cukup untuk menentukan pendekatan yang sesuai, Managio akan mengajukan hingga dua pertanyaan tambahan. Jika Anda masih membutuhkan bantuan, tim Managio dapat membantu melalui WhatsApp. Ringkasan kasus yang dikirim tidak mencantumkan nama anggota tim.</p>
        </section>

        <section className="tint" style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 24, borderRadius: 20 }}>
          <span className="founder" style={{ alignSelf: 'flex-start' }}>Harga</span>
          <h2 className="h1">{PRICE_LABEL} sekali bayar, untuk selamanya</h2>
          <p className="body" style={{ color: 'var(--text-2)' }}>Coba kasus pertama Anda tanpa biaya. Jika naskahnya membantu, bayar satu kali dan pakai Managio untuk seluruh anggota tim, kapan pun masalah berikutnya muncul. Tidak ada biaya bulanan, dan semua fitur baru ikut Anda dapatkan.</p>
          <div className="chips">
            {['Kasus dan anggota tim tanpa batas', 'Naskah untuk berbagai situasi kerja, termasuk kasus-kasus dari buku Mengelola Karyawan Bermasalah', 'Semua fitur baru tanpa biaya tambahan'].map((t) => <span key={t} className="chip on-tint wrap">{t}</span>)}
          </div>
          <div className="row" style={{ gap: 12, flexWrap: 'wrap' }}>
            <a href="#pilih" className="btn" style={{ textDecoration: 'none', padding: '0 28px' }} onClick={toPick}>Coba kasus pertama gratis</a>
            {SCALEV_CHECKOUT_URL && <a href={SCALEV_CHECKOUT_URL} className="btn outline" style={{ textDecoration: 'none', padding: '0 28px' }} target="_blank" rel="noreferrer" onClick={() => track('checkout_clicked', { from: 'landing' })}>Langsung beli akses selamanya</a>}
          </div>
          <span className="caption muted">Pembayaran lewat Scalev: QRIS, e-wallet, atau virtual account. Pakai email yang sama dengan akun Managio Anda agar akses langsung aktif.</span>
        </section>

        <div className="lp-trust">
          <section className="card" style={{ padding: 20, borderRadius: 16, display: 'flex', flexDirection: 'column', gap: 14, boxShadow: 'none' }}>
            <h2 className="h2" style={{ fontSize: '1.25rem' }}>Siapa di balik Managio</h2>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <div style={{ width: 132, height: 160, borderRadius: 16, background: 'var(--primary-tint)', overflow: 'hidden', flexShrink: 0 }}>
                <img src="/rono-half.webp" alt="Rono Jatmiko" width={132} height={160} style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
              </div>
              <span style={{ fontSize: '.9375rem', lineHeight: 1.45 }}>Managio dikembangkan oleh Rono Jatmiko, lulusan Psikologi Universitas Indonesia, dengan pengalaman lebih dari 16 tahun di bidang konsultasi manajemen dan pengembangan kepemimpinan. Ia pernah menjabat sebagai Head of Learning &amp; Development di EY Indonesia.</span>
            </div>
            <span className="small muted">Panduan Managio mengacu pada Skill/Will Matrix dari Max Landsberg dan Behavior Engineering Model dari Thomas Gilbert. Empat pilihan gaya komunikasinya terinspirasi dari pengelompokan perilaku dalam model DISC, dan Managio tidak melakukan asesmen DISC. Hasil yang diberikan merupakan panduan awal. Gunakan percakapan langsung untuk memeriksa kondisi sebenarnya dan memahami kebutuhan anggota tim.</span>
          </section>
        </div>

        <div className="lp-final">
          <a href="#pilih" className="btn sos" style={{ textDecoration: 'none' }} onClick={toPick}><Lifebuoy size={20} />Mulai dengan memilih situasi Anda</a>
        </div>
        <footer className="caption muted" style={{ textAlign: 'center' }}>© 2027 Managio · Kebijakan Privasi · Syarat dan Ketentuan</footer>
      </div>
    </div>
  );
}

// Signup on the landing page: same registration as inside the app
function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const valid = name.trim() && jobTitle.trim() && validWa(whatsapp) && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());
  const submit = async (e) => {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    await registerTester({ name, email, jobTitle, whatsapp });
    track('signup');
    await sendSignInLink(email).catch(() => {});
    window.location.hash = '#/';
    window.location.reload();
  };
  return (
    <form className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 14, borderTop: '1px solid var(--divider)' }} onSubmit={submit}>
      <span className="strong">Buat akun dan selesaikan kasus pertama Anda tanpa biaya</span>
      <label className="field">Nama<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama lengkap Anda" autoComplete="name" required /></label>
      <label className="field">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" autoComplete="email" required /></label>
      <label className="field">Jabatan<input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Contoh: Area Manager" autoComplete="organization-title" required /></label>
      <label className="field">Nomor WhatsApp<input type="tel" inputMode="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="Contoh: 0812 3456 7890" autoComplete="tel" required /></label>
      <button type="submit" className="btn sos" disabled={!valid || busy}>{busy ? 'Menyimpan…' : 'Daftar dan buka Managio'}</button>
      <span className="caption muted">Informasi yang Anda masukkan digunakan untuk membuat akun dan menyediakan layanan Managio. Data anggota tim yang Anda simpan akan terhubung dengan akun Anda sehingga dapat diakses dari perangkat lain. Kami tidak menjual atau menggunakan data tersebut untuk tujuan di luar penyediaan layanan tanpa persetujuan Anda.</span>
    </form>
  );
}
