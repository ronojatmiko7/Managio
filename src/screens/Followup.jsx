import { buildCase, talked, doneCount, ACTION_STEPS } from '../engine.js';
import StepDate, { AddToCalendar } from '../components/StepDate.jsx';
import { Check, Doc, Warning, Chat } from '../components/Icons.jsx';
import Stepper from '../components/Stepper.jsx';
import { BackButton } from './Team.jsx';
import { useState } from 'react';
import RatingCard from '../components/Rating.jsx';
import PricingCard from '../components/PricingCard.jsx';
import { wasAsked } from '../beta.js';
import { firstName } from '../rescue.js';

function OutcomeRating({ m, c, outcome }) {
  const key = `outcome-${m.id}-${m.case.createdAt}`;
  const [answered, setAnswered] = useState(false);
  if (m.example || (wasAsked(key) && !answered)) return null;
  const first = firstName(m);
  return (
    <>
    <RatingCard askKey={key} kind="outcome" meta={{ caseType: c.type, caseKey: c.key, outcome }} onDone={() => setAnswered(true)}
      question={outcome === 'improved' ? `Seberapa besar peran Managio dalam perubahan ${first}?` : `Seberapa membantu Managio dalam menangani ${first} sejauh ini?`}
      lowLabel="Tidak berperan" highLabel="Sangat berperan" />
    {answered && <div style={{ marginTop: 12 }}><PricingCard /></div>}
    </>
  );
}

// Coach contact during testing: WhatsApp with a pre-filled message
const COACH_WA = 'https://wa.me/6287770781950?text=' + encodeURIComponent('Halo, saya pengguna Managio dan ingin konsultasi soal anggota tim saya.');

// Short, subtle completion sound (spec: UI sound when a plan item is ticked)
function chime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(880, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.12);
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.32);
  } catch {
    /* sound is optional */
  }
}

export function Followup({ app }) {
  const m = app.member;
  if (!m.case) return null;
  const c = buildCase(m, app.formal);
  const first = firstName(m);
  const items = c.plan.slice(0, ACTION_STEPS);
  const canJudge = talked(m.case);
  const done = doneCount(m.case);

  return (
    <div className="screen">
      <BackButton onClick={() => app.go('team')} />
      <Stepper kase={m.case} screen="followup" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span className="chip brand wrap" style={{ alignSelf: 'flex-start' }}>{c.label}</span>
        <h1 className="h1">Rencana untuk {first}</h1>
        <p className="body muted" style={{ fontSize: '.9375rem' }}>{done} dari {ACTION_STEPS} langkah selesai. Centang langkah yang sudah Anda lakukan.</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {items.map((p, i) => {
          const on = m.case.ticks[i];
          return (
            <div key={p.text} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <button className={`check${on ? ' done' : ''}`} aria-pressed={on}
                onClick={() => { if (!on) chime(); app.toggleTick(m.id, i); }}>
                <span className="check-box">{on && <Check />}</span>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span className="caption strong muted">{['Percakapan', 'Langkah 2', 'Langkah 3'][i]}{p.date ? ` · ${p.date}` : ''}</span>
                  <span className="check-text" style={{ fontSize: '.9375rem', lineHeight: 1.4 }}>{p.text}</span>
                </span>
              </button>
              {!on && (
                <div style={{ paddingLeft: 56, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <StepDate value={p.iso} label={p.date ?? 'Tanggal'} onChange={(iso) => app.setStepDate(m.id, i, iso)} />
                  <AddToCalendar iso={p.iso} title={`Managio · ${['Percakapan', 'Langkah 2', 'Langkah 3'][i]}: ${m.name}`} details={p.text} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="tint" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span className="caption strong" style={{ color: 'var(--primary-pressed)' }}>Tinjau hasil{c.plan[3].date ? ` · ${c.plan[3].date}` : ''}</span>
        <StepDate value={c.plan[3].iso} label={c.plan[3].date ?? 'Tanggal tinjauan'} onChange={(iso) => app.setStepDate(m.id, 3, iso)} />
        <AddToCalendar iso={c.plan[3].iso} title={`Managio · Tinjau hasil: ${m.name}`} details={`${c.followQ} ${c.followHint}`} />
        <span style={{ fontSize: '1.0625rem', fontWeight: 700 }}>{c.followQ}</span>
        <span className="small" style={{ color: 'var(--text-2)' }}>
          {canJudge
            ? `${c.followHint} Langkah yang selesai belum tentu berarti kinerjanya membaik, jadi nilailah dari hasilnya.`
            : `Centang langkah percakapan lebih dulu. Hasilnya baru bisa dinilai setelah Anda bicara dengan ${first}.`}
        </span>
        <div className="row">
          <button className="btn" disabled={!canJudge} onClick={() => { chime(); app.markResolved(m.id); }}>Ya, sudah</button>
          <button className="btn outline" disabled={!canJudge} onClick={() => app.go('escalate')}>Belum</button>
        </div>
      </div>
      <button className="btn ghost" onClick={() => app.go('result')}>Lihat naskahnya lagi</button>
    </div>
  );
}

export function Done({ app }) {
  const m = app.member;
  const c = buildCase(m, app.formal);
  return (
    <div className="screen center" style={{ gap: 18, padding: 32 }}>
      <span className="chip good">Sesi selesai</span>
      <h1 className="h1">{c.doneTitle}</h1>
      <p className="body muted" style={{ fontSize: '.9375rem' }}>{c.doneBody}</p>
      <div className="soft small" style={{ textAlign: 'left', width: '100%', color: 'var(--text-2)' }}>
        <span className="strong">Hasil sesi ini:</span> {c.label} · {doneCount(m.case)} dari {ACTION_STEPS} langkah dikerjakan · dinilai berhasil oleh Anda.
      </div>
      <div style={{ width: '100%', textAlign: 'left' }}><OutcomeRating m={m} c={c} outcome="improved" /></div>
      <button className="btn" style={{ width: '100%', marginTop: 8 }} onClick={() => app.go('team')}>Kembali ke tim</button>
      <button className="btn ghost" onClick={() => app.openSituation(m.id)}>Jadwalkan sesi berikutnya</button>
    </div>
  );
}

function OptionCard({ icon, iconBg, title, text, primary, onClick }) {
  return (
    <button className="card" onClick={onClick}
      style={{ display: 'flex', gap: 14, alignItems: 'flex-start', padding: 18, width: '100%', boxShadow: 'none', border: primary ? '2px solid var(--primary)' : undefined }}>
      <span className="option-icon" style={{ background: iconBg }}>{icon}</span>
      <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span className="strong">{title}</span>
        <span className="small muted">{text}</span>
      </span>
    </button>
  );
}

export function Escalate({ app }) {
  const m = app.member;
  const first = firstName(m);
  const isUnder = m.case?.type !== 'perform';
  const c = buildCase(m, app.formal);
  const coach = (
    <OptionCard icon={<Chat />} iconBg="var(--good-tint)" title="Konsultasi dengan coach"
      text="Ceritakan situasinya lewat WhatsApp. Coach akan membalas dan mengatur jadwal sesi."
      onClick={() => window.open(COACH_WA, '_blank', 'noopener')} />
  );
  return (
    <div className="screen">
      <BackButton onClick={() => app.go('followup')} />
      {isUnder ? (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <h1 className="h1">{first} belum membaik. Pilih langkah berikutnya.</h1>
            <p className="body muted" style={{ fontSize: '.9375rem' }}>Mulailah dengan percakapan yang jelas dan tegas. Pertimbangkan jalur SP hanya setelah Anda memahami situasinya, menyampaikan harapan dengan jelas, dan memberi kesempatan untuk memperbaiki keadaan.</p>
          </div>
          <OptionCard primary icon={<Doc />} iconBg="var(--primary-tint)" title="Perbarui gambaran situasi"
            text="Jawab kembali tujuh pertanyaan berdasarkan kondisi terbaru. Panduan percakapan akan disesuaikan dengan jawaban Anda." onClick={() => app.openSituation(m.id)} />
          <OptionCard icon={<Warning />} iconBg="var(--problem-tint)" title="Panduan jalur SP"
            text="Langkah SP1 sampai SP3, kalimat penyampaiannya, dan kapan melibatkan HRD." onClick={() => app.go('spGuide')} />
          {coach}
          <OutcomeRating m={m} c={c} outcome="not_yet" />
        </>
      ) : (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <h1 className="h1">Semangat {first} belum kembali. Pilih langkah berikutnya.</h1>
            <p className="body muted" style={{ fontSize: '.9375rem' }}>Ajak ia berbicara lebih terbuka sebelum mengambil keputusan. Jangan menunggu sampai ia menyampaikan keinginannya untuk pergi.</p>
          </div>
          <OptionCard primary icon={<Doc />} iconBg="var(--primary-tint)" title="Percakapan lanjutan"
            text="Jawab kembali tujuh pertanyaan berdasarkan kondisi terbaru, lalu gunakan panduan percakapan yang diperbarui." onClick={() => app.openSituation(m.id)} />
          {coach}
          <OutcomeRating m={m} c={c} outcome="not_yet" />
        </>
      )}
    </div>
  );
}

export function SpGuide({ app }) {
  const first = firstName(app.member);
  const you = app.formal ? 'Anda' : 'kamu';
  const steps = [
    ['Sebelum SP', 'Kumpulkan catatan fakta, tanggal, dan percakapan sebelumnya, termasuk kesepakatan yang tidak dijalankan. Bahas rencana ini dengan HRD sebelum surat dibuat.'],
    ['SP1', 'Peringatan tertulis pertama. Sampaikan langsung dalam pertemuan empat mata, sebut standar yang tidak terpenuhi, perbaikan yang Anda harapkan, dan batas waktunya.'],
    ['SP2', 'Diterbitkan bila tidak ada perbaikan selama SP1 berlaku. Ulangi faktanya, tunjukkan bahwa kesempatan sudah diberikan, dan tawarkan dukungan yang realistis.'],
    ['SP3', 'Peringatan terakhir. Jelaskan dengan tenang konsekuensinya bila tidak ada perbaikan, sesuai aturan perusahaan.'],
  ];
  return (
    <div className="screen">
      <BackButton onClick={() => app.go('escalate')} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <h1 className="h1">Panduan jalur SP</h1>
        <p className="body muted" style={{ fontSize: '.9375rem' }}>Libatkan HRD sejak awal. Aturan SP di perusahaan Anda mengikuti perjanjian kerja, peraturan perusahaan, atau PKB.</p>
      </div>
      <div className="card pad" style={{ display: 'flex', flexDirection: 'column', gap: 14, boxShadow: 'none' }}>
        {steps.map(([t, d], i) => (
          <div key={t} style={{ display: 'flex', gap: 12 }}>
            <span className="step-num">{i + 1}</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span className="caption strong" style={{ color: 'var(--primary-pressed)' }}>{t}</span>
              <span style={{ fontSize: '.9375rem', lineHeight: 1.5 }}>{d}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="tint" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span className="caption strong" style={{ color: 'var(--primary-pressed)' }}>Kalimat penyampaian SP1</span>
        <span style={{ fontSize: '.9375rem', lineHeight: 1.5 }}>“{first}, kita sudah membahas hal ini pada [tanggal]. Karena belum ada perubahan, hari ini saya menyerahkan surat peringatan pertama. Saya tetap ingin {you} berhasil, dan inilah yang perlu berubah sebelum [tanggal].”</span>
      </div>
      <p className="caption muted" style={{ margin: 0 }}>Umumnya setiap SP berlaku paling lama enam bulan, kecuali perjanjian kerja, peraturan perusahaan, atau PKB mengatur lain. Panduan ini bersifat umum dan tidak menggantikan saran HRD atau ahli hukum ketenagakerjaan.</p>
    </div>
  );
}
