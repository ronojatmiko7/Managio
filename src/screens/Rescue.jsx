import { useState } from 'react';
import { BackButton } from './Team.jsx';
import { Circle } from '../components/Icons.jsx';
import { SITUATIONS, RESCUE_QUESTIONS, EXTRA_QUESTIONS, nextExtra, MAX_EXTRA_ROUNDS, rescueSummary, skipsTaps } from '../rescue.js';
import { WA_NUMBER } from '../config.js';

const TOTAL = RESCUE_QUESTIONS.length + 1; // the situation question plus four taps

function Progress({ step }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <span className="caption strong muted">Pertanyaan {step} dari {TOTAL}</span>
      <div className="progress" role="progressbar" aria-valuemin={1} aria-valuemax={TOTAL} aria-valuenow={step}>
        <div style={{ width: `${(step / TOTAL) * 100}%` }} />
      </div>
    </div>
  );
}

const waLink = (text) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

// Question 1: the pain
export function Rescue({ app }) {
  const [other, setOther] = useState(false);
  const [text, setText] = useState('');
  const [sent, setSent] = useState(false);
  const send = () => { app.sendOther(text); setSent(true); };

  if (other) {
    return (
      <div className="screen" style={{ gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <BackButton onClick={() => { setOther(false); setSent(false); }} />
          <Progress step={1} />
        </div>
        {sent ? (
          <>
            <h1 className="h1">Terima kasih. Cerita Anda sudah kami terima.</h1>
            <p className="body muted" style={{ fontSize: '.9375rem' }}>Managio belum punya naskah khusus untuk situasi ini. Masukan Anda menentukan situasi apa yang kami tambahkan berikutnya. Sambil menunggu, pilih situasi yang paling dekat, atau bahas langsung dengan Rono.</p>
            <button className="btn" onClick={() => { setOther(false); setSent(false); setText(''); }}>Pilih situasi terdekat</button>
            <a className="btn outline" style={{ textDecoration: 'none' }} href={waLink(`Halo Pak Rono, saya pakai Managio. Situasi ini belum ada di daftar:\n\n${text.trim()}`)} target="_blank" rel="noreferrer">Bahas lewat WhatsApp</a>
          </>
        ) : (
          <>
            <h1 className="h1">Ceritakan singkat masalahnya.</h1>
            <label className="field" style={{ gap: 8 }}>
              <span className="caption strong muted">Satu atau dua kalimat. Anda tidak perlu menyebut nama siapa pun.</span>
              <textarea className="note" rows={4} autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="Contoh: ia sering mengerjakan tugas dengan caranya sendiri dan mengabaikan prosedur." />
            </label>
            <button className="btn" disabled={text.trim().length < 5} style={{ opacity: text.trim().length < 5 ? 0.5 : 1 }} onClick={send}>Kirim</button>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="screen" style={{ gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <BackButton onClick={() => app.go('team')} />
        <Progress step={1} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <h1 className="h1" style={{ marginTop: 8 }}>Apa masalah terbesar anggota tim Anda saat ini?</h1>
        <p className="body muted" style={{ fontSize: '.9375rem' }}>Pilih satu yang paling mengganggu Anda hari ini. Anda tidak perlu menyebut nama siapa pun.</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {SITUATIONS.map((s) => (
          <button key={s.id} className="answer" onClick={() => app.pickRescue(s.id)}>{s.label}<Circle /></button>
        ))}
        <button className="answer" onClick={() => setOther(true)}>Lainnya<Circle /></button>
      </div>
    </div>
  );
}

// Questions 2 to 5: one tap each, then straight to the script
export function RescueQuiz({ app }) {
  const { answers } = app.rescue;
  const step = Math.min(answers.length, RESCUE_QUESTIONS.length - 1);
  const cur = RESCUE_QUESTIONS[step];
  return (
    <div className="screen" style={{ gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <BackButton onClick={() => (answers.length === 0 ? app.go('rescue') : app.rescueBack())} />
        <Progress step={step + 2} />
      </div>
      <h1 key={step} className="h1 fade-in" style={{ marginTop: 8 }}>{cur.q}</h1>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {cur.o.map((label, i) => (
          <button key={label} className="answer" onClick={() => app.rescueAnswer(i)}>{label}<Circle /></button>
        ))}
      </div>
      <p className="caption muted" style={{ margin: 'auto 0 0', textAlign: 'center' }}>Pilih satu jawaban. Pertanyaan berikutnya muncul otomatis.</p>
    </div>
  );
}

// Guidance that the generic script does not cover (situation tip, extra answers)
export function RescueNotes({ notes, className = '' }) {
  if (!notes.length) return null;
  return (
    <section className={`card pad ${className}`} style={{ display: 'flex', flexDirection: 'column', gap: 14, boxShadow: 'none' }} aria-labelledby="notes-title">
      <h2 id="notes-title" className="h2">Catatan tambahan</h2>
      {notes.map((n) => (
        <div key={n.title} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="caption strong" style={{ color: 'var(--primary-pressed)' }}>{n.title}</span>
          {n.lines.map((l) => <span key={l} style={{ fontSize: '.9375rem', lineHeight: 1.5 }}>{l}</span>)}
        </div>
      ))}
    </section>
  );
}

// "Apakah Anda merasa ini solusi yang tepat?" with the loop for answers that do not fit
export function FitCheck({ app, className = '' }) {
  const m = app.member;
  const r = m.rescue;
  const [phase, setPhase] = useState(r.fit === 'yes' ? 'yes' : 'ask'); // ask | edit | extra | recheck | human | yes
  const [asking, setAsking] = useState(null);

  const settle = (result) => { app.trackFit(result); app.updateRescue({ fit: 'yes' }); setPhase('yes'); };
  const nextRound = () => {
    const k = nextExtra(r);
    if (k) { setAsking(k); setPhase('extra'); } else { app.trackFit('buntu'); setPhase('human'); }
  };
  const change = (patch) => { app.updateRescue(patch); };

  const card = (children) => (
    <section className={`card pad ${className}`} style={{ display: 'flex', flexDirection: 'column', gap: 14, boxShadow: 'none' }} aria-labelledby="fit-title">{children}</section>
  );

  if (phase === 'yes') {
    return card(
      <>
        <h2 id="fit-title" className="h2">Siap dijalankan.</h2>
        <p className="body" style={{ margin: 0, fontSize: '.9375rem', color: 'var(--text-2)' }}>Simpan rencananya, lalu buka Poin Kunci saat Anda bertemu dengannya.</p>
        <div className="row">
          <button className="btn" onClick={app.startLive}>Buka Poin Kunci</button>
          <button className="btn outline" onClick={app.saveCase}>Simpan rencana</button>
        </div>
      </>,
    );
  }

  if (phase === 'ask') {
    return card(
      <>
        <h2 id="fit-title" className="h2">Apakah Anda merasa ini solusi yang tepat?</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button className="answer" onClick={() => settle('ya')}>Ya, saya siap mencoba<Circle /></button>
          <button className="answer" onClick={() => { app.trackFit('hampir'); setPhase('edit'); }}>Hampir, ada yang kurang pas<Circle /></button>
          <button className="answer" onClick={() => { app.trackFit('belum'); setPhase('edit'); }}>Belum, situasinya berbeda<Circle /></button>
        </div>
      </>,
    );
  }

  if (phase === 'edit') {
    return card(
      <>
        <h2 id="fit-title" className="h2">Cek ulang jawaban Anda</h2>
        <p className="body" style={{ margin: 0, fontSize: '.9375rem', color: 'var(--text-2)' }}>Salah satu jawaban mungkin kurang tepat. Ubah yang perlu, dan naskah di atas langsung menyesuaikan.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="caption strong muted">Masalah utama</span>
          <div className="opt-chips">
            {SITUATIONS.map((s) => (
              <button key={s.id} className="opt-chip" aria-pressed={r.situation === s.id} onClick={() => change({ situation: s.id })}>{s.label}</button>
            ))}
          </div>
        </div>
        {!skipsTaps(r.situation) && RESCUE_QUESTIONS.map((q, qi) => (
          <div key={q.key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span className="caption strong muted">{q.q}</span>
            <div className="opt-chips">
              {q.o.map((label, i) => (
                <button key={label} className="opt-chip" aria-pressed={r.answers[qi] === i}
                  onClick={() => change({ answers: r.answers.map((a, j) => (j === qi ? i : a)) })}>{label}</button>
              ))}
            </div>
          </div>
        ))}
        <div className="row">
          <button className="btn" onClick={() => settle('ya_setelah_ubah')}>Naskahnya sudah pas</button>
          <button className="btn outline" onClick={nextRound}>Masih belum pas</button>
        </div>
      </>,
    );
  }

  if (phase === 'extra') {
    const x = EXTRA_QUESTIONS[asking];
    const round = Object.keys(r.extras ?? {}).length + 1;
    return card(
      <>
        <span className="caption strong" style={{ color: 'var(--primary-pressed)' }}>Pertanyaan tambahan {round} dari {MAX_EXTRA_ROUNDS}</span>
        <h2 id="fit-title" className="h2">{x.q}</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {x.o.map((label, i) => (
            <button key={label} className="answer" onClick={() => { app.updateRescue({ extras: { ...r.extras, [asking]: i } }); setPhase('recheck'); }}>{label}<Circle /></button>
          ))}
        </div>
      </>,
    );
  }

  if (phase === 'recheck') {
    return card(
      <>
        <h2 id="fit-title" className="h2">Naskah sudah diperbarui. Apakah sekarang lebih pas?</h2>
        <p className="body" style={{ margin: 0, fontSize: '.9375rem', color: 'var(--text-2)' }}>Jawaban tambahan Anda digunakan untuk menyesuaikan naskah dan catatan tambahan.</p>
        <div className="row">
          <button className="btn" onClick={() => settle('ya_setelah_tambahan')}>Ya, lebih pas</button>
          <button className="btn outline" onClick={() => { app.trackFit('belum_setelah_tambahan'); nextRound(); }}>Belum</button>
        </div>
      </>,
    );
  }

  // human fallback
  return card(
    <>
      <h2 id="fit-title" className="h2">Managio belum menemukan naskah yang cukup sesuai.</h2>
      <p className="body" style={{ margin: 0, fontSize: '.9375rem', color: 'var(--text-2)' }}>Kirim ringkasan kasus ini ke Rono lewat WhatsApp. Ringkasan berisi situasi dan jawaban Anda, tanpa nama siapa pun.</p>
      <a className="btn" style={{ textDecoration: 'none' }} href={waLink(`Halo Pak Rono, saya pakai Managio dan naskahnya belum cocok untuk situasi ini:\n\n${rescueSummary(r)}`)} target="_blank" rel="noreferrer" onClick={() => app.trackFit('minta_bantuan')}>Kirim ringkasan lewat WhatsApp</a>
      <button className="btn ghost" onClick={() => settle('ya_apa_adanya')}>Saya pakai naskah ini dulu</button>
    </>,
  );
}

// Optional name: it goes straight into the script ("[nama]" becomes the first name) and the team list
export function NameField({ app, member }) {
  const [val, setVal] = useState(member.rescue?.unnamed ? '' : member.name);
  const change = (v) => { setVal(v); app.renameRescue(v); };
  return (
    <label className="field" style={{ gap: 6 }}>
      <span className="caption strong muted">Nama anggota tim (opsional). Namanya langsung masuk ke naskah.</span>
      <input value={val} onChange={(e) => change(e.target.value)} placeholder="Contoh: Budi" autoComplete="off" />
    </label>
  );
}
