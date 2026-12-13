import { useState } from 'react';
import { registerTester } from '../beta.js';
import { sendSignInLink } from '../sync.js';
import { CHALLENGE_QUIZ, CHALLENGES, scoreChallenge } from '../landingQuiz.js';
import { Logo, CheckCircle } from '../components/Icons.jsx';

const HEADLINE = 'Tingkatkan kinerja tim Anda dengan metode yang tepat';
const stepNum = { width: 36, height: 36, borderRadius: 8, background: 'var(--primary-tint)', color: 'var(--primary-pressed)', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 };

export default function Landing() {
  const [q, setQ] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const cur = CHALLENGE_QUIZ[q];

  const pick = (i) => {
    const next = [...answers.slice(0, q), i];
    if (q >= CHALLENGE_QUIZ.length - 1) { setResult(scoreChallenge(next)); setAnswers(next); setQ(0); return; }
    setAnswers(next); setQ(q + 1);
  };
  const restart = () => { setResult(null); setAnswers([]); setQ(0); };
  const toQuiz = (e) => { e.preventDefault(); document.getElementById('kuis')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  const main = result && CHALLENGES[result.main];

  return (
    <div className="lp">
      <div className="lp-wrap">
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Logo size={30} /><span style={{ fontSize: '1.125rem', fontWeight: 700 }}>Managio</span>
          </div>
          <a href="#/" className="strong" style={{ textDecoration: 'none', padding: '10px 4px' }}>Masuk</a>
        </header>

        <div className="lp-hero">
          <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <span className="founder" style={{ alignSelf: 'flex-start' }}>Program beta · gratis selamanya untuk beta tester</span>
            <h1 className="lp-title">{HEADLINE}</h1>
            <p style={{ margin: 0, fontSize: '1.0625rem', lineHeight: 1.55, color: 'var(--text-2)' }}>
              Managio membantu Anda mendampingi anggota tim yang kinerjanya menurun dan mempertahankan anggota tim yang perform. Dalam setiap sesi, Anda mendapat gambaran situasi, panduan percakapan, dan rencana tindak lanjut.
            </p>
            <a href="#kuis" className="btn fab" style={{ textDecoration: 'none', fontSize: '1.0625rem' }} onClick={toQuiz}>Cek tantangan Anda</a>
            <span className="caption muted lp-note" style={{ textAlign: 'center' }}>7 pertanyaan · tanpa daftar · hasil langsung tampil</span>
          </section>

          <section aria-label="Contoh hasil di aplikasi" style={{ display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: 280, borderRadius: 40, background: '#1F1E2E', padding: 10, boxShadow: '0 24px 60px rgba(31,30,46,.22)' }}>
              <div style={{ borderRadius: 32, background: 'var(--bg)', padding: '22px 16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <span className="caption strong muted" style={{ textAlign: 'center' }}>Hasil untuk Dimas</span>
                <div className="tint" style={{ padding: 14, borderRadius: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <span className="chip on-tint wrap" style={{ alignSelf: 'flex-start', fontSize: 11 }}>Mampu bekerja, tetapi motivasinya perlu dibangun</span>
                  <span style={{ fontSize: 15, lineHeight: '20px', fontWeight: 700 }}>Dimas punya kemampuan. Mari gali apa yang sedang memengaruhi semangatnya.</span>
                </div>
                <div className="card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10, boxShadow: 'none', borderRadius: 16 }}>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>Naskah percakapan</span>
                  {['“Dimas, saya minta waktu 15 menit. Saya tahu Anda mampu.”', '“Dua bulan terakhir pencapaian Anda 62% dan 58%.”', '“Apa yang berubah belakangan ini?”'].map((t, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8 }}>
                      <span className="step-num" style={{ width: 20, height: 20, fontSize: 11 }}>{i + 1}</span>
                      <span style={{ fontSize: 12, lineHeight: '17px' }}>{t}</span>
                    </div>
                  ))}
                </div>
                <span className="btn" style={{ minHeight: 40, fontSize: 13 }}>Poin Kunci</span>
              </div>
            </div>
          </section>
        </div>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h2 className="h1">Cara kerjanya</h2>
          <div className="lp-steps">
            {[
              ['Pilih anggota tim dan situasinya', 'Kinerjanya sedang menurun, atau ia perform dan perlu terus didukung. Setiap situasi membutuhkan pendekatan yang sesuai.'],
              ['Jawab 7 pertanyaan singkat', 'Pilih jawaban yang paling sesuai. Managio membantu Anda melihat kemampuan, motivasi, dan kemungkinan hambatan yang perlu dibahas.'],
              ['Bicara, lalu ikuti rencananya', 'Panduan percakapan membantu Anda memulai pembahasan, sementara rencana bertanggal membantu Anda menindaklanjutinya.'],
            ].map(([t, d], i) => (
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

        <section id="kuis" className="card lp-quiz" style={{ padding: 20, borderRadius: 20, display: 'flex', flexDirection: 'column', gap: 16, scrollMarginTop: 16 }}>
          {!result ? (
            <>
              <span className="caption strong" style={{ color: 'var(--primary-pressed)' }}>Apa tantangan terbesar Anda sebagai pemimpin?</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span className="caption strong muted">Pertanyaan {q + 1} dari {CHALLENGE_QUIZ.length}</span>
                <div className="progress"><div style={{ width: `${((q + 1) / CHALLENGE_QUIZ.length) * 100}%` }} /></div>
              </div>
              <h2 key={q} className="fade-in" style={{ margin: 0, fontSize: '1.3125rem', lineHeight: 1.35, fontWeight: 700 }}>{cur.q}</h2>
              {cur.o.map(([label], i) => (
                <button key={label} className="answer" style={{ background: 'var(--bg)', minHeight: 56 }} onClick={() => pick(i)}>{label}</button>
              ))}
              {q > 0 && <button className="btn ghost" onClick={() => setQ(q - 1)}>Kembali</button>}
            </>
          ) : (
            <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <span className="caption strong" style={{ color: 'var(--primary-pressed)' }}>Tantangan utama Anda</span>
              <h2 className="h1" style={{ fontSize: '1.5rem' }}>{main.title}</h2>
              <p className="body" style={{ fontSize: '.9375rem', color: 'var(--text-2)' }}>{main.body}</p>
              {result.second && (
                <span className="chip neutral" style={{ alignSelf: 'flex-start' }}>Tantangan kedua: {CHALLENGES[result.second].title.toLowerCase()}</span>
              )}
              <div className="soft" style={{ display: 'flex', flexDirection: 'column', gap: 10, background: 'var(--bg)' }}>
                <span className="small strong">Cara Managio membantu Anda</span>
                {main.help.map((h) => (
                  <span key={h} className="small" style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}><CheckCircle />{h}</span>
                ))}
              </div>
              <p className="small muted" style={{ margin: 0 }}>
                Anda memimpin {result.teamSize}.{' '}
                {result.shortOnTime
                  ? 'Waktu Anda untuk urusan tim kurang dari 15 menit per minggu, dan Managio dirancang untuk itu: satu sesi selesai dalam satu menit.'
                  : 'Satu sesi Managio selesai dalam satu menit, sehingga waktu Anda bisa dipakai untuk percakapannya.'}
              </p>
              <BetaSignup />
              <button type="button" className="btn ghost" onClick={restart}>Ulangi kuis</button>
            </div>
          )}
        </section>

        <section className="tint" style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 24, borderRadius: 20 }}>
          <span className="founder" style={{ alignSelf: 'flex-start' }}>Founding Member</span>
          <h2 className="h1">Gratis selamanya untuk beta tester</h2>
          <p className="body" style={{ color: 'var(--text-2)' }}>Selama program beta, setiap beta tester mendapat semua fitur Managio, termasuk fitur yang akan datang, tanpa biaya dan tanpa batas waktu. Sebagai gantinya, kami sesekali meminta penilaian singkat di dalam aplikasi.</p>
          <div className="chips">
            {['Sesi dan anggota tim tanpa batas', 'Naskah untuk kinerja turun dan kinerja bagus', 'Fitur Belajar saat hadir'].map((t) => <span key={t} className="chip on-tint">{t}</span>)}
          </div>
          <a href="#kuis" className="btn" style={{ textDecoration: 'none', alignSelf: 'flex-start', padding: '0 28px' }} onClick={toQuiz}>Cek tantangan Anda, lalu gabung</a>
        </section>

        <div className="lp-trust">
          <section className="card" style={{ padding: 20, borderRadius: 16, display: 'flex', flexDirection: 'column', gap: 14, boxShadow: 'none' }}>
            <h2 className="h2" style={{ fontSize: '1.25rem' }}>Siapa di balik Managio</h2>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <div style={{ width: 132, height: 160, borderRadius: 16, background: 'var(--primary-tint)', overflow: 'hidden', flexShrink: 0 }}>
                <img src="/rono-half.webp" alt="Rono Jatmiko" width={132} height={160} style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
              </div>
              <span style={{ fontSize: '.9375rem', lineHeight: 1.45 }}>Rono Jatmiko, lulusan Psikologi UI, 16+ tahun sebagai konsultan manajemen dan trainer leadership, mantan Head of L&amp;D EY Indonesia.</span>
            </div>
            <span className="small muted">Panduan di aplikasi merujuk pada Skill/Will Matrix (Max Landsberg), model DISC (William Moulton Marston), dan Behavior Engineering Model (Thomas Gilbert). Hasilnya merupakan panduan awal untuk memahami situasi, sehingga tetap perlu Anda pastikan melalui percakapan langsung.</span>
          </section>

        </div>

        <a href="#kuis" className="btn fab lp-cta" style={{ textDecoration: 'none', fontSize: '1.0625rem' }} onClick={toQuiz}>Cek tantangan Anda</a>
        <footer className="caption muted" style={{ textAlign: 'center' }}>© 2027 Managio · Kebijakan privasi · Syarat layanan</footer>
      </div>
    </div>
  );
}

// Signup on the landing page: same beta registration as inside the app
function BetaSignup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const valid = name.trim() && jobTitle.trim() && company.trim() && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());
  const submit = async (e) => {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    await registerTester({ name, email, jobTitle, company });
    await sendSignInLink(email).catch(() => {});
    window.location.hash = '#/';
    window.location.reload();
  };
  return (
    <form style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 6, borderTop: '1px solid var(--divider)' }} onSubmit={submit}>
      <span className="strong">Gabung sebagai beta tester, gratis selamanya</span>
      <label className="field">Nama<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama Anda" required /></label>
      <label className="field">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" required /></label>
      <label className="field">Jabatan<input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Contoh: Area Manager" autoComplete="organization-title" required /></label>
      <label className="field">Perusahaan<input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Nama perusahaan Anda" autoComplete="organization" required /></label>
      <button type="submit" className="btn" disabled={!valid || busy}>{busy ? 'Menyimpan…' : 'Gabung dan buka aplikasi'}</button>
      <span className="caption muted">Data tim Anda tersimpan di akun Managio supaya bisa dibuka di perangkat mana pun. Kami tidak akan menjual, membagikan, atau menyalahgunakan data tersebut.</span>
    </form>
  );
}
