import { Fragment, useEffect, useState } from 'react';
import { useMedia, WIDE } from '../useMedia.js';
import { quizFor } from '../data.js';
import { buildCase } from '../engine.js';
import { track } from '../beta.js';
import { Close, CheckCircle, Chevron, ChevronDown, Plus, Play, Circle } from '../components/Icons.jsx';
import { BackButton, ActionCards } from './Team.jsx';
import Stepper from '../components/Stepper.jsx';
import StepDate, { AddToCalendar } from '../components/StepDate.jsx';
import RatingCard from '../components/Rating.jsx';
import { wasAsked } from '../beta.js';
import { firstName, rescueNotes } from '../rescue.js';
import { FitCheck, RescueNotes, NameField } from './Rescue.jsx';

export function Paywall({ app }) {
  const Plan = ({ id, title, sub, price, per, badge }) => (
    <button className={`option${app.plan === id ? ' selected' : ''}`} aria-pressed={app.plan === id}
      style={{ justifyContent: 'space-between', position: 'relative' }} onClick={() => app.setPlan(id)}>
      {badge && <span className="chip" style={{ position: 'absolute', top: -11, left: 18, background: 'var(--primary)', color: 'var(--on-primary)', fontSize: 11 }}>{badge}</span>}
      <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span className="strong">{title}</span>
        <span className="caption muted">{sub}</span>
      </span>
      <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
        <span style={{ fontSize: '1.125rem', fontWeight: 700 }}>{price}</span>
        <span className="caption muted">{per}</span>
      </span>
    </button>
  );
  return (
    <div className="screen" style={{ gap: 20 }}>
      <button className="icon-btn" style={{ alignSelf: 'flex-end' }} aria-label="Tutup" onClick={() => app.go('team')}><Close /></button>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h1 className="h1">Sesi pertama Anda sudah selesai. Lanjutkan untuk anggota tim berikutnya.</h1>
        <p className="body muted">Dengan satu langganan, Anda bisa membuat sesi untuk seluruh anggota tim dan menggunakan semua naskah.</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {['Sesi dan anggota tim tanpa batas', 'Naskah untuk yang kinerjanya turun dan yang kinerjanya bagus', 'Rencana aksi, pengingat, dan panduan SP', 'Materi pembelajaran, segera hadir'].map((t) => (
          <div key={t} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: '.9375rem' }}><CheckCircle />{t}</div>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Plan id="monthly" title="Bulanan" sub="Batalkan kapan saja" price="Rp49.000" per="per bulan" />
        <Plan id="lifetime" title="Sekali bayar" sub="Bayar satu kali, termasuk materi Belajar" price="Rp499.000" per="sekali" badge="Paling hemat" />
      </div>
      <button className="btn" onClick={() => app.go('picker')}>Lanjut ke pembayaran</button>
      <p className="caption muted" style={{ margin: 0, textAlign: 'center' }}>Pembayaran aman lewat Scalev: QRIS, e-wallet, atau virtual account.</p>
    </div>
  );
}

// "What's the situation?" — used from the sidebar and from a member's profile
export function Situation({ app }) {
  const m = app.presetMember ? [...app.myMembers, ...app.exampleMembers].find((x) => x.id === app.presetMember) : null;
  return (
    <div className="screen">
      <BackButton onClick={() => app.go(m ? 'profile' : 'team')} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <h1 className="h1">{m ? `Bagaimana kinerja ${firstName(m)} saat ini?` : 'Situasinya seperti apa?'}</h1>
        <p className="body muted" style={{ fontSize: '.9375rem' }}>Pilih situasi yang paling sesuai. Pertanyaan berikutnya akan menyesuaikan pilihan Anda.</p>
      </div>
      <ActionCards app={{ ...app, startSession: app.pickSituation }} />
    </div>
  );
}

// Picker shows ONLY the user's own team, never the example team
export function Picker({ app }) {
  const under = app.caseType === 'under';
  return (
    <div className="screen">
      <BackButton onClick={() => app.go('team')} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span className={`chip ${under ? 'problem' : 'good'}`} style={{ alignSelf: 'flex-start' }}>{under ? 'Kinerjanya menurun' : 'Kinerjanya bagus'}</span>
        <h1 className="h1">Untuk siapa sesi ini?</h1>
      </div>
      {app.myMembers.length === 0 && (
        <p className="body muted" style={{ fontSize: '.9375rem' }}>Belum ada anggota tim. Tambahkan anggota tim terlebih dahulu untuk memulai sesi.</p>
      )}
      {app.myMembers.map((m) => (
        <button key={m.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', boxShadow: 'none', width: '100%' }}
          onClick={() => app.pickMember(m.id)}>
          <span className="avatar" style={{ width: 40, height: 40, fontSize: '.875rem' }}>{m.initials}</span>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
            <span className="strong">{m.name}</span>
            <span className="caption muted">{m.role}</span>
          </span>
          <Chevron color="var(--text-secondary)" />
        </button>
      ))}
      <button className={app.myMembers.length === 0 ? 'btn' : 'btn dashed'} onClick={() => app.openAdd(true)}>
        <Plus color={app.myMembers.length === 0 ? 'var(--on-primary)' : 'var(--primary-pressed)'} />Tambah anggota baru
      </button>
    </div>
  );
}

export function Quiz({ app }) {
  const quiz = quizFor(app.caseType);
  const cur = quiz[app.q];
  const first = firstName(app.member);
  return (
    <div className="screen" style={{ gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <BackButton onClick={app.quizBack} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span className="caption strong muted">Pertanyaan {app.q + 1} dari 7 · tentang {first}</span>
          <div className="progress" role="progressbar" aria-valuemin={1} aria-valuemax={7} aria-valuenow={app.q + 1}>
            <div style={{ width: `${((app.q + 1) / 7) * 100}%` }} />
          </div>
        </div>
      </div>
      <h1 key={`${app.caseType}-${app.q}`} className="h1 fade-in" style={{ marginTop: 8 }}>{cur.q}</h1>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {cur.o.map((label, i) => (
          <button key={label} className="answer" onClick={() => app.answer(i)}>{label}<Circle /></button>
        ))}
      </div>
      <p className="caption muted" style={{ margin: 'auto 0 0', textAlign: 'center' }}>Pilih satu jawaban. Pertanyaan berikutnya akan muncul secara otomatis.</p>
    </div>
  );
}

// Brackets in a script are filled in where they stand; [nama] is set with the name field above the script
const BRACKET = /\[([^\[\]]{1,80})\]/g;
const fillKey = (title, label, n) => `${title}|${label}|${n}`;
export function filledText(part, fills = {}) {
  const seen = {};
  return part.text.replace(BRACKET, (whole, label) => {
    seen[label] = (seen[label] ?? 0) + 1;
    const v = fills[fillKey(part.title, label, seen[label])];
    return v?.trim() ? v.trim() : whole;
  });
}
function ScriptText({ part, fills, onFill }) {
  const seen = {};
  const out = [];
  let last = 0;
  part.text.replace(BRACKET, (whole, label, at) => {
    out.push(part.text.slice(last, at));
    last = at + whole.length;
    if (label === 'nama' || !onFill) { out.push(whole); return whole; }
    seen[label] = (seen[label] ?? 0) + 1;
    const key = fillKey(part.title, label, seen[label]);
    const value = fills?.[key] ?? '';
    out.push(
      <input key={key} className={`fill-blank${value ? ' filled' : ''}`} value={value} placeholder={label} aria-label={label}
        size={Math.max(6, Math.min(48, (value || label).length + 1))} onChange={(e) => onFill(key, e.target.value)} />,
    );
    return whole;
  });
  out.push(part.text.slice(last));
  return <span style={{ fontSize: '.9375rem', lineHeight: 1.9 }}>{out}</span>;
}

function Section({ title, open, onToggle, children, className = '' }) {
  return (
    <div className={`card section ${className}`} style={{ boxShadow: 'none' }}>
      <button className={`section-head${open ? ' open' : ''}`} aria-expanded={open} onClick={onToggle}>{title}<ChevronDown /></button>
      {open && <div className="section-body fade-in">{children}</div>}
    </div>
  );
}

export function Result({ app }) {
  const wide = useMedia(WIDE);
  const [open, setOpen] = useState({ script: true, plan: wide });
  const [why, setWhy] = useState(false);
  const [version, setVersion] = useState('mine'); // mine | book
  const [copied, setCopied] = useState(false);
  const toggle = (k) => setOpen((o) => ({ ...o, [k]: !o[k] }));
  const m = app.member;
  const c = buildCase(m, app.formal);
  const first = firstName(m);
  const fills = m.case.fills ?? {};
  const editable = !m.example;
  const copyScript = async () => {
    const text = c.script.map((s) => `${s.title}\n${filledText(s, fills)}`).join('\n\n');
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked */ }
  };
  const isUnder = c.type === 'under';
  const crossunit = c.key === 'crossunit'; // Bab 10: two units, no single person

  return (
    <div className="screen" style={{ gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <BackButton label="Kembali ke tim" onClick={() => app.go('team')} />
        <span className="small strong muted">{crossunit ? 'Hasil untuk kasus lintas unit' : `Hasil untuk ${first}`}</span>
        <span style={{ width: 44 }} />
      </div>
      <Stepper kase={m.case} screen="result" />

      <div className="result-grid">
        <div className="tint span-all" style={{ display: 'flex', flexDirection: 'column', gap: 10, borderRadius: 20, padding: 20, background: isUnder ? 'var(--primary-tint)' : 'var(--good-tint)' }}>
          <span className="chip on-tint wrap" style={{ alignSelf: 'flex-start', fontSize: '.8125rem', color: isUnder ? 'var(--primary-pressed)' : 'var(--good-text)' }}>{c.label}</span>
          <h1 className="h1" style={{ fontSize: '1.375rem', lineHeight: '1.8rem' }}>{c.title}</h1>
          <p className="body" style={{ color: 'var(--text-2)', fontSize: '.9375rem' }}>{c.meaning} Langkah Anda: siapkan percakapan di bawah, lalu buka Poin Kunci saat bertemu {crossunit ? 'kedua pimpinan tim' : first}.</p>
          {m.rescue && !crossunit && <div style={{ maxWidth: 440 }}><NameField app={app} member={m} /></div>}
          <div className="row" style={{ maxWidth: 440, marginTop: 4 }}>
            <button className="btn" onClick={app.startLive}><Play />Poin Kunci</button>
            <button className="btn outline" onClick={app.saveCase}>Simpan rencana</button>
          </div>
        </div>

        {!m.example && !m.rescue && !wasAsked(`diag-${m.id}-${m.case.createdAt}`) && (
          <RatingCard className="span-all" askKey={`diag-${m.id}-${m.case.createdAt}`} kind="diagnosis"
            question={`Seberapa sesuai gambaran situasi ini dengan kondisi ${first}?`}
            lowLabel="Tidak tepat" highLabel="Sangat tepat" meta={{ caseType: c.type, caseKey: c.key }} />
        )}

        <Section className="r-script" title="Naskah percakapan" open={open.script} onToggle={() => toggle('script')}>
          {c.bookScript && (
            <div className="seg" role="tablist" aria-label="Versi naskah">
              <button role="tab" aria-selected={version === 'mine'} className={version === 'mine' ? 'on' : ''} onClick={() => setVersion('mine')}>Untuk {first}</button>
              <button role="tab" aria-selected={version === 'book'} className={version === 'book' ? 'on' : ''} onClick={() => { setVersion('book'); track('book_version_viewed', { situation: m.rescue?.situation }); }}>Versi buku</button>
            </div>
          )}
          {version === 'book' && c.bookScript ? (
            <>
              <div className="soft small" style={{ color: 'var(--text-2)' }}>Naskah dari {c.bookScript.chapter} buku Panduan Lengkap Mengelola Karyawan Bermasalah. Versi ini sama untuk setiap orang. Naskah di tab “Untuk {first}” sudah disesuaikan dengan situasi, kemungkinan penyebab, dan gaya komunikasinya.</div>
              {c.bookScript.parts.map((s, i) => (
                <div key={s.title + i} style={{ display: 'flex', gap: 12 }}>
                  <span className="step-num">{i + 1}</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {s.title && <span className="caption strong" style={{ color: 'var(--primary-pressed)' }}>{s.title}</span>}
                    <span style={{ fontSize: '.9375rem', lineHeight: 1.5 }}>{s.text}</span>
                  </div>
                </div>
              ))}
            </>
          ) : (
            <>
              <div className="soft small" style={{ color: 'var(--text-2)' }}>{c.tailor ?? c.styleNote}</div>
              {editable && <p className="caption muted" style={{ margin: 0 }}>Ketuk bagian yang disorot untuk mengisinya dengan situasi yang sebenarnya.</p>}
              {c.script.map((s, i) => (
                <div key={s.title} style={{ display: 'flex', gap: 12 }}>
                  <span className="step-num">{i + 1}</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
                    <span className="caption strong" style={{ color: 'var(--primary-pressed)' }}>{s.title}</span>
                    <ScriptText part={s} fills={fills} onFill={editable ? app.setFill : null} />
                  </div>
                </div>
              ))}
              <div className="row" style={{ marginTop: 4, gap: 10, flexWrap: 'wrap' }}>
                <button className="btn" onClick={app.startLive}><Play />Buka Poin Kunci</button>
                <button className="btn outline" onClick={copyScript}>{copied ? 'Naskah tersalin' : 'Salin naskah'}</button>
              </div>
            </>
          )}
        </Section>

        <section className="card pad r-diag" style={{ display: 'flex', flexDirection: 'column', gap: 12, boxShadow: 'none' }} aria-labelledby="mean-title">
          <h2 id="mean-title" className="h2">Artinya</h2>
          <p className="body" style={{ fontSize: '.9375rem', lineHeight: 1.55 }}>{c.diagnosis}</p>
          <div className="chips">{c.chips.map((t) => <span key={t} className="chip neutral">{t}</span>)}</div>
          <button className="link-btn" aria-expanded={why} onClick={() => setWhy(!why)}>{why ? 'Sembunyikan dasar gambaran situasi' : 'Lihat dasar gambaran situasi'}</button>
          {why && (
            <div className="soft fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <dl className="snapshot">
                {c.evidence.map((e) => (<Fragment key={e.label}><dt>{e.label}</dt><dd style={{ fontWeight: 500 }}>{e.value}</dd></Fragment>))}
              </dl>
              <span className="small" style={{ color: 'var(--text-2)' }}>{c.why}</span>
            </div>
          )}
        </section>

        <section className="card pad r-avoid" style={{ display: 'flex', flexDirection: 'column', gap: 10, boxShadow: 'none', borderColor: 'var(--problem-tint)' }} aria-labelledby="avoid-title">
          <h2 id="avoid-title" className="h2">Yang perlu Anda hindari</h2>
          {c.avoid.map((a) => (
            <div key={a} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: '.9375rem', lineHeight: 1.45 }}>
              <span aria-hidden="true" style={{ width: 20, height: 20, borderRadius: 999, background: 'var(--problem-tint)', color: 'var(--problem-text)', fontWeight: 700, fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>✕</span>
              {a}
            </div>
          ))}
        </section>

        {m.rescue && <RescueNotes className="r-add" notes={rescueNotes(m.rescue)} />}
        {m.rescue && <FitCheck app={app} className="r-fit span-all" />}

        <Section className="r-plan" title="Rencana aksi" open={open.plan} onToggle={() => toggle('plan')}>
          {c.plan.map((p, i) => (
            <div key={p.text} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span style={{ width: 10, height: 10, marginTop: 6, borderRadius: 999, border: '2px solid var(--primary)', background: i === 3 ? 'var(--primary)' : 'none', flexShrink: 0 }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1, minWidth: 0 }}>
                <span className="caption strong muted">{['Percakapan', 'Langkah 2', 'Langkah 3', 'Tinjau hasil'][i]}</span>
                <span style={{ fontSize: '.9375rem', lineHeight: 1.45 }}>{p.text}</span>
                <StepDate value={p.iso} label={p.date ?? 'Tanggal'} onChange={(iso) => app.setStepDate(m.id, i, iso)} />
                <AddToCalendar iso={p.iso} title={`Managio · ${['Percakapan', 'Langkah 2', 'Langkah 3', 'Tinjau hasil'][i]}: ${m.name}`} details={p.text} />
              </div>
            </div>
          ))}
          <p className="caption muted" style={{ margin: '4px 0 0' }}>Pilih tanggal untuk setiap langkah sesuai jadwal Anda, lalu tambahkan ke kalender agar Anda mendapat pengingat. Langkah yang belum dijadwalkan akan muncul di halaman Tim sebagai pengingat.</p>
        </Section>
      </div>
    </div>
  );
}

const SIZES = [{ cue: '1.5rem', line: '2.1rem', label: 'Kecil' }, { cue: '1.75rem', line: '2.4rem', label: 'Sedang' }, { cue: '2.25rem', line: '3rem', label: 'Besar' }];

export function Live({ app }) {
  const c = buildCase(app.member, app.formal);
  const first = firstName(app.member);
  const cues = c.cues;
  const cue = cues[app.cue];
  const last = app.cue >= cues.length - 1;
  const [size, setSize] = useState(1);
  const [panel, setPanel] = useState(null); // null | 'script' | 'note'
  const [note, setNote] = useState('');

  const saveNote = () => { app.addTalkNote(note); setNote(''); };
  const next = () => (last ? (saveNote(), app.finishTalk()) : app.setCue(app.cue + 1));
  const prev = () => app.setCue(Math.max(0, app.cue - 1));
  const exit = () => {
    if (app.cue > 0 || note.trim()) {
      if (!window.confirm('Tutup Poin Kunci? Catatan yang sudah Anda tulis tetap tersimpan.')) return;
    }
    saveNote(); app.go('result');
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'Escape') exit();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const tool = (id, label) => (
    <button className={`live-tool${panel === id ? ' on' : ''}`} aria-pressed={panel === id} onClick={() => setPanel(panel === id ? null : id)}>{label}</button>
  );

  return (
    <div className="live">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span className="small strong" style={{ color: 'var(--live-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}><span className="hide-sm">Poin Kunci · </span>{first}</span>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}>
          <button className="live-tool" aria-label={`Ukuran teks: ${SIZES[size].label}. Ketuk untuk mengubah.`} onClick={() => setSize((size + 1) % SIZES.length)}>Aa</button>
          {tool('script', 'Naskah')}
          {tool('note', 'Catat')}
          <button className="icon-btn" aria-label="Tutup Poin Kunci" style={{ color: 'var(--live-text)' }} onClick={exit}><Close /></button>
        </div>
      </div>

      <ol className="live-stages" aria-label="Tahap percakapan">
        {cues.map((x, i) => (
          <li key={x.label + i} className={i < app.cue ? 'done' : i === app.cue ? 'current' : ''}>
            <span className="bar" /><span className="lbl">{x.label}</span>
          </li>
        ))}
      </ol>

      {panel === 'script' ? (
        <div className="live-panel fade-in">
          {c.script.map((s, i) => (
            <div key={s.title} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span className="caption strong" style={{ color: 'var(--live-accent)' }}>{i + 1}. {s.title}</span>
              <span style={{ fontSize: '1rem', lineHeight: 1.55 }}>{filledText(s, app.member.case.fills)}</span>
            </div>
          ))}
        </div>
      ) : (
        <div key={app.cue} className="fade-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14, minHeight: 0 }}>
          <span style={{ fontSize: '.9375rem', fontWeight: 700, color: 'var(--live-accent)' }}>{cue.label}</span>
          <p className="live-cue" aria-live="polite" style={{ fontSize: SIZES[size].cue, lineHeight: SIZES[size].line }}>{cue.text}</p>
          <span className="small" style={{ color: 'var(--live-muted)' }}>{last ? 'Poin terakhir.' : `${cues.length - app.cue - 1} poin lagi.`}</span>
        </div>
      )}

      {panel === 'note' && (
        <label className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="caption strong" style={{ color: 'var(--live-muted)' }}>Catatan cepat · tersimpan di profil {first}</span>
          <textarea className="live-note" rows={3} autoFocus value={note} onChange={(e) => setNote(e.target.value)}
            placeholder="Contoh: ia menyebut target area baru terlalu tinggi." />
        </label>
      )}

      <div className="row">
        <button className="btn live-prev" onClick={prev} disabled={app.cue === 0}>Sebelumnya</button>
        <button className="btn live-next" onClick={next}>{last ? 'Selesai bicara' : 'Berikutnya'}</button>
      </div>
      <p className="caption desktop-only" style={{ margin: 0, textAlign: 'center', color: 'var(--live-muted)' }}>Tombol panah untuk pindah poin, Esc untuk keluar</p>
    </div>
  );
}
