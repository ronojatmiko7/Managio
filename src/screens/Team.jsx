import { useState } from 'react';
import { STATUS } from '../data.js';
import { buildCase, fmtShort, todayLong, doneCount, ACTION_STEPS } from '../engine.js';
import { TESTING_MODE } from '../config.js';
import { getTester, saveTester, wasAsked, npsDue, outcomeRated, PRICING_KEY } from '../beta.js';
import PricingCard from '../components/PricingCard.jsx';
import RatingCard from '../components/Rating.jsx';
import { linkWasSent } from '../sync.js';
import { firstName, displayName, isUnnamed } from '../rescue.js';
import { NameField } from './Rescue.jsx';
import { Chat, CheckCircle, Plus, Back, TeamIcon, BookIcon, ChartIcon, TrendDown, Star, Close, Lifebuoy } from '../components/Icons.jsx';

export function StatusChip({ status }) {
  return <span className={`chip ${status}`}><span className={`dot ${status}`} />{STATUS[status]}</span>;
}

export function BackButton({ onClick, label = 'Kembali' }) {
  return <button className="icon-btn" aria-label={label} onClick={onClick}><Back /></button>;
}

const initialsOf = (name = '') => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('') || 'A';

// One line under each member card
function memberMeta(m) {
  if (!m.case) return 'Belum ada sesi';
  if (m.case.closed) return `Sesi selesai · ${fmtShort(m.case.closedAt ?? m.case.createdAt)}`;
  return `${doneCount(m.case)} dari ${ACTION_STEPS} langkah · sejak ${fmtShort(m.case.createdAt)}`;
}

const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime(); };

// What the manager should do next, across the team, soonest first
function nextActions(list, formal) {
  return list
    .filter((m) => m.case && !m.case.closed)
    .map((m) => {
      const c = buildCase(m, formal);
      const step = c.next ?? { date: c.plan[3].date, due: c.plan[3].due, text: `Nilai hasilnya: ${c.followQ.toLowerCase()}` };
      // A step without a date sits right after overdue ones, so the manager schedules it
      const diff = step.due ? Math.round((startOfDay(step.due) - startOfDay(Date.now())) / 864e5) : -0.5;
      const when = !step.due ? { tag: 'Atur jadwal', cls: 'watch' } : diff < 0 ? { tag: 'Terlambat', cls: 'problem' } : diff === 0 ? { tag: 'Hari ini', cls: 'watch' } : diff <= 7 ? { tag: 'Minggu ini', cls: 'brand' } : { tag: step.date, cls: 'neutral' };
      return { m, c, step, diff, when };
    })
    .sort((a, b) => a.diff - b.diff);
}

export function ActionCards({ app }) {
  return (
    <div className="action-row">
      <button className="action-card under" onClick={() => app.startSession('under')}>
        <span className="action-icon"><TrendDown /></span>
        <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span className="strong">Perbaiki kinerja</span>
          <span className="caption muted">Untuk anggota tim yang memiliki masalah dengan kinerja</span>
        </span>
      </button>
      <button className="action-card perform" onClick={() => app.startSession('perform')}>
        <span className="action-icon"><Star /></span>
        <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span className="strong">Kembangkan potensi</span>
          <span className="caption muted">Untuk anggota tim yang kinerjanya sudah baik dan ingin dikembangkan lebih lanjut</span>
        </span>
      </button>
    </div>
  );
}

export function Team({ app }) {
  const mine = app.mode === 'mine';
  const list = app.members;
  const actions = nextActions(list, app.formal);
  const attention = list.filter((m) => m.status === 'problem' || m.status === 'watch').length;
  const thisWeek = actions.filter((a) => a.diff <= 7).length;
  const onTrack = list.filter((m) => m.status === 'good').length;
  const talkMember = app.talkRateFor ? app.myMembers.find((m) => m.id === app.talkRateFor && m.case) : null;
  const talkCase = talkMember ? buildCase(talkMember, app.formal) : null;
  const talkKey = talkMember ? `talk-${talkMember.id}-${talkMember.case.createdAt}` : '';

  return (
    <div className="screen with-nav" style={{ paddingTop: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span className="small muted" style={{ display: 'flex', alignItems: 'center', gap: 8, textTransform: 'capitalize' }}>
            {todayLong()}{TESTING_MODE && <span className="chip watch" style={{ fontSize: 11, textTransform: 'none' }}>Mode uji coba</span>}
          </span>
          <h1 className="h1">Tim Anda</h1>
        </div>
        <div className="mobile-only" style={{ display: 'flex', gap: 8 }}>
          <button className="icon-btn" aria-label="Beri masukan" onClick={() => app.go('feedback')}><Chat /></button>
          <button className="icon-btn strong" style={{ color: 'var(--primary-pressed)' }} aria-label="Akun" onClick={() => app.go('account')}>{initialsOf(getTester()?.name)}</button>
        </div>
      </div>

      <section className="sos-panel" aria-labelledby="sos-title">
        <div className="sos-head">
          <span className="sos-ico"><Lifebuoy size={24} /></span>
          <h2 id="sos-title" className="h2" style={{ color: '#fff' }}>Ada anggota tim yang sedang bermasalah?</h2>
        </div>
        <p>{list.length === 0 ? 'Jawab lima pertanyaan singkat dan Anda mendapat naskah percakapan yang siap dipakai. Anda tidak perlu mengisi data siapa pun lebih dulu.' : 'Jawab lima pertanyaan singkat dan dapatkan naskah percakapan yang siap dipakai.'}</p>
        <button className="btn sos pulse" onClick={app.startRescue}><Lifebuoy size={20} />Butuh naskah sekarang</button>
      </section>
      <button className="sos-link" onClick={() => app.startSession('perform')}>Kembangkan potensi anggota tim yang kinerjanya sudah baik</button>

      {mine && !app.session && getTester()?.email && <SyncBanner app={app} />}
      {mine && outcomeRated() && !wasAsked(PRICING_KEY) && <PricingCard />}
      {app.showInstallCard && (
        <div className="banner" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 12 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <img src="/icon-192.png" width={40} height={40} alt="" style={{ borderRadius: 10, flexShrink: 0 }} />
            <span style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1, minWidth: 0 }}>
              <span className="small strong">Pasang Managio di ponsel</span>
              <span className="caption" style={{ color: 'var(--text-2)' }}>Buka Managio langsung dari layar utama, seperti aplikasi lainnya.</span>
            </span>
            <button className="rating-skip" aria-label="Tutup" onClick={app.dismissInstall}><Close /></button>
          </div>
          <button className="btn" style={{ minHeight: 44 }} onClick={app.install}>Pasang</button>
        </div>
      )}

      {app.saved && !talkMember && (
        <div className="toast" role="status">
          <CheckCircle fill="var(--good)" stroke="#FFFFFF" />
          Rencana tersimpan. Pantau langkah berikutnya dari halaman ini.
        </div>
      )}

      {talkMember && !wasAsked(talkKey) && (
        <RatingCard askKey={talkKey} kind="talk" question={`Seberapa membantu naskah saat Anda bicara dengan ${firstName(talkMember)}?`}
          meta={{ caseType: talkMember.case.type, caseKey: talkCase.key }} />
      )}

      {!talkMember && npsDue(app.myMembers.some((m) => m.case)) && (
        <RatingCard askKey="nps-card" kind="nps" scale={10}
          question="Seberapa besar kemungkinan Anda merekomendasikan Managio ke sesama manajer?"
          hint="Pertanyaan mingguan untuk beta tester." />
      )}

      <div className="segmented" role="tablist" aria-label="Pilih tim">
        <button role="tab" aria-selected={mine} className={mine ? 'on' : ''} onClick={() => app.setMode('mine')}>
          Tim saya{app.myMembers.length > 0 && ` (${app.myMembers.length})`}
        </button>
        <button role="tab" aria-selected={!mine} className={!mine ? 'on' : ''} onClick={() => app.setMode('example')}>Contoh</button>
      </div>

      {!mine && (
        <div className="soft caption" style={{ color: 'var(--text-2)' }}>
          <span className="strong">Tim contoh.</span> Nama, angka, dan riwayat di sini fiktif. Gunakan untuk melihat cara kerja aplikasi. Tim contoh tidak pernah muncul saat Anda memulai sesi.
        </div>
      )}

      {list.length > 0 && (
        <div className="stats" aria-label="Ringkasan tim">
          <div className="stat"><span className="stat-num" style={{ color: attention ? 'var(--problem-text)' : undefined }}>{attention}</span><span className="caption muted">Perlu perhatian</span></div>
          <div className="stat"><span className="stat-num">{thisWeek}</span><span className="caption muted">Langkah minggu ini</span></div>
          <div className="stat"><span className="stat-num" style={{ color: 'var(--good-text)' }}>{onTrack}</span><span className="caption muted">Sesuai harapan</span></div>
        </div>
      )}

      {actions.length > 0 && (
        <section className="card" style={{ boxShadow: 'none' }} aria-labelledby="next-title">
          <div style={{ padding: '16px 18px 8px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <h2 id="next-title" className="h2">Langkah berikutnya</h2>
            <span className="caption muted">Paling mendesak di atas</span>
          </div>
          {actions.slice(0, 4).map(({ m, step, when }) => (
            <button key={m.id} className="next-row" onClick={() => app.openFollowup(m.id)}>
              <span className="avatar" style={{ width: 36, height: 36, fontSize: '.8125rem' }}>{m.initials}</span>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1, minWidth: 0 }}>
                <span className="small strong">{displayName(m)}</span>
                <span className="caption" style={{ color: 'var(--text-2)' }}>{step.text}</span>
              </span>
              <span className={`chip ${when.cls}`}>{when.tag}</span>
            </button>
          ))}
        </section>
      )}

      {list.length === 0 ? (
        <div className="card pad" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 14, padding: 28, boxShadow: 'none' }}>
          <button className="btn ghost" onClick={() => app.openAdd(false)}><Plus color="var(--primary-pressed)" />Tambah anggota tim dulu</button>
          <button className="btn ghost" onClick={() => app.setMode('example')}>Lihat tim contoh dulu</button>
        </div>
      ) : (
        <>
          <h2 className="h2" style={{ marginTop: 4 }}>Semua anggota</h2>
          <div className="card member-list" style={{ boxShadow: 'none' }}>
            {list.map((m) => (
              <button key={m.id} className="member" onClick={() => app.openMember(m.id)}>
                <span className="member-top">
                  <span className="avatar" style={{ width: 44, height: 44, fontSize: '.9375rem' }}>{m.initials}</span>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1, minWidth: 0 }}>
                    <span className="strong">{displayName(m)}</span>
                    <span className="caption muted">{isUnnamed(m) ? 'Belum diberi nama' : m.role ? `Anggota tim · ${m.role}` : 'Anggota tim'}</span>
                  </span>
                  <StatusChip status={m.status} />
                </span>
                <span className="member-bottom caption muted">
                  <span className="strong" style={{ color: 'var(--text-2)' }}>{m.label}</span>
                  <span>{memberMeta(m)}</span>
                </span>
              </button>
            ))}
          </div>
          {mine && (
            <button className="btn dashed" style={{ minHeight: 64 }} onClick={() => app.openAdd(false)}>
              <Plus color="var(--primary-pressed)" />Tambah anggota tim
            </button>
          )}
        </>
      )}
    </div>
  );
}

// Name, jabatan and perusahaan can be changed; email stays because it is the sign-in address
function ProfileForm({ t, onDone }) {
  const [name, setName] = useState(t?.name ?? '');
  const [jobTitle, setJobTitle] = useState(t?.jobTitle ?? '');
  const [company, setCompany] = useState(t?.company ?? '');
  const valid = name.trim() && jobTitle.trim() && company.trim();
  const save = (e) => {
    e.preventDefault();
    if (!valid) return;
    saveTester({ ...t, name: name.trim(), jobTitle: jobTitle.trim(), company: company.trim() });
    onDone(true);
  };
  return (
    <form className="card pad" onSubmit={save} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <span className="strong">Ubah data diri</span>
      <label className="field">Nama<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required /></label>
      <label className="field">Jabatan<input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} autoComplete="organization-title" required /></label>
      <label className="field">Perusahaan<input value={company} onChange={(e) => setCompany(e.target.value)} autoComplete="organization" required /></label>
      <span className="caption muted">Email {t?.email} dipakai untuk masuk ke akun, sehingga tidak bisa diubah dari halaman ini.</span>
      <div className="row" style={{ gap: 10 }}>
        <button type="submit" className="btn" disabled={!valid}>Simpan</button>
        <button type="button" className="btn ghost" onClick={() => onDone(false)}>Batal</button>
      </div>
    </form>
  );
}

// Shown until the manager clicks the sign-in link, so the team is saved to their account
function SyncBanner({ app }) {
  const [state, setState] = useState('idle');
  const email = getTester()?.email;
  const sentBefore = linkWasSent();
  const resend = async () => {
    setState('sending');
    try { await app.sendLink(email); setState('sent'); } catch { setState('error'); }
  };
  return (
    <div className="banner" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 8 }}>
      <span className="small strong">Simpan tim Anda ke akun</span>
      <span className="small" style={{ color: 'var(--text-2)' }}>
        {state === 'sent'
          ? `Tautan masuk sudah kami kirim ke ${email}. Buka email tersebut dan klik tautannya.`
          : sentBefore
            ? `Kami sudah mengirim tautan masuk ke ${email}. Klik tautan itu agar tim Anda tersimpan di akun dan bisa dibuka di perangkat lain.`
            : `Kirim tautan masuk ke ${email}, lalu klik tautannya agar tim Anda tersimpan di akun dan bisa dibuka di perangkat lain.`}
        {state === 'error' && ' Tautan belum bisa dikirim, coba lagi beberapa saat lagi.'}
      </span>
      {state !== 'sent' && <button className="link-btn" disabled={state === 'sending'} onClick={resend}>{state === 'sending' ? 'Mengirim…' : sentBefore ? 'Kirim ulang tautan' : 'Kirim tautan masuk'}</button>}
    </div>
  );
}

export function BottomNav({ app }) {
  const Tab = ({ id, label, icon }) => (
    <button className={`tab${app.screen === id ? ' active' : ''}`} aria-current={app.screen === id ? 'page' : undefined} onClick={() => app.go(id)}>
      {icon}{label}
    </button>
  );
  return (
    <nav className="nav" aria-label="Navigasi utama">
      <Tab id="team" label="Tim" icon={<TeamIcon />} />
      <Tab id="learn" label="Belajar" icon={<BookIcon />} />
      <Tab id="progress" label="Progres" icon={<ChartIcon />} />
    </nav>
  );
}

export function Soon({ kind }) {
  const learn = kind === 'learn';
  return (
    <div className="screen center with-nav" style={{ gap: 18, padding: '32px 32px 120px' }}>
      <span className="chip brand">Segera hadir</span>
      <h1 className="h1">{learn ? 'Belajar segera hadir' : 'Progres segera hadir'}</h1>
      <p className="body muted">
        {learn
          ? 'Video dan materi pembelajaran singkat baru setiap minggu. Kami akan memberi tahu Anda saat fitur ini tersedia.'
          : 'Catatan konsistensi mingguan dan riwayat sesi yang selesai. Kami akan memberi tahu Anda saat fitur ini tersedia.'}
      </p>
    </div>
  );
}

export function AddMember({ app }) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const submit = (e) => { e.preventDefault(); if (name.trim()) app.addMember({ name, role }, app.addStart); };
  return (
    <form className="screen" onSubmit={submit}>
      <BackButton onClick={() => app.go(app.addStart ? 'picker' : 'team')} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <h1 className="h1">Tambah anggota tim</h1>
        <p className="body muted" style={{ fontSize: '.9375rem' }}>Nama dan jabatan saja. Data ini hanya tersimpan di perangkat Anda selama uji coba.</p>
      </div>
      <label className="field">Nama<input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Budi Santoso" required /></label>
      <label className="field">Jabatan<input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Contoh: Staf Operasional" /></label>
      <button type="submit" className="btn" disabled={!name.trim()} style={{ opacity: name.trim() ? 1 : 0.5 }}>
        {app.addStart ? 'Simpan dan mulai sesi' : 'Simpan'}
      </button>
    </form>
  );
}

export function Profile({ app }) {
  const m = app.member;
  const first = firstName(m);
  const c = m.case ? buildCase(m, app.formal) : null;
  const [note, setNote] = useState(m.note ?? '');

  const history = c ? [
    ...(m.case.closed ? [[fmtShort(m.case.closedAt ?? m.case.createdAt), `Hasil: dinilai berhasil`]] : []),
    ...c.plan.slice(0, ACTION_STEPS).filter((_, i) => m.case.ticks[i]).map((p) => [p.date ?? 'Tanpa tanggal', `Selesai: ${p.text}`]).reverse(),
    [fmtShort(m.case.createdAt), `Gambaran situasi: ${c.label}`],
    [fmtShort(m.case.createdAt), c.sessionLabel],
  ] : [];

  return (
    <div className="screen">
      <BackButton onClick={() => app.go('team')} />
      <div className="profile-grid">
        <div className="profile-col">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span className="avatar" style={{ width: 60, height: 60, fontSize: '1.25rem' }}>{m.initials}</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <h1 className="h1">{displayName(m)}</h1>
              <span className="small muted">{isUnnamed(m) ? 'Belum diberi nama' : m.role}</span>
            </div>
          </div>
          {m.rescue && <NameField app={app} member={m} />}
          <div className="chips">
            <StatusChip status={m.status} />
            {m.case && <span className="chip brand wrap">{m.label}</span>}
            {m.example && <span className="chip neutral">Data contoh</span>}
          </div>

          {c && (
            <div className="card pad" style={{ display: 'flex', flexDirection: 'column', gap: 10, boxShadow: 'none' }}>
              <span className="strong">Ringkasan perkembangan</span>
              <dl className="snapshot">
                <dt>Gambaran situasi terakhir</dt><dd>{c.label}</dd>
                <dt>Percakapan</dt><dd>{m.case.ticks[0] ? 'Sudah dilakukan' : (c.plan[0].date ? `Belum · rencana ${c.plan[0].date}` : 'Belum dijadwalkan')}</dd>
                <dt>Langkah</dt><dd>{doneCount(m.case)} dari {ACTION_STEPS} selesai</dd>
                <dt>{m.case.closed ? 'Hasil' : 'Langkah berikutnya'}</dt>
                <dd>{m.case.closed ? 'Dinilai berhasil' : (c.next ? c.next.text : 'Nilai hasilnya')}</dd>
                {!m.case.closed && (<><dt>Tinjauan hasil</dt><dd style={{ textTransform: c.plan[3].date ? 'capitalize' : 'none' }}>{c.plan[3].date ?? 'Belum dijadwalkan'}</dd></>)}
              </dl>
              {!m.case.closed && <button className="btn ghost" style={{ alignSelf: 'flex-start', padding: 0, minHeight: 36 }} onClick={() => app.openFollowup(m.id)}>Buka rencana</button>}
            </div>
          )}
          {c && (
            <button className="btn outline" onClick={() => app.go('result')}>Lihat panduan percakapan dan gambaran situasi</button>
          )}

          <label className="field" style={{ gap: 8 }}>
            <span className="caption strong muted">Catatan pribadi · hanya untuk Anda</span>
            <textarea className="note" rows={3} value={note} readOnly={m.example}
              placeholder="Tulis hal yang perlu Anda ingat tentang anggota tim ini."
              onChange={(e) => setNote(e.target.value)} onBlur={() => !m.example && app.saveNote(m.id, note)} />
          </label>

          <button className="btn" onClick={() => app.openSituation(m.id)}>Mulai sesi baru</button>
          {!m.example && (
            <button className="btn danger" onClick={() => { if (window.confirm(`Hapus ${first} dan seluruh riwayatnya? Tindakan ini tidak bisa dibatalkan.`)) app.deleteMember(m.id); }}>
              Hapus {first} dan seluruh riwayatnya
            </button>
          )}
        </div>

        <div className="card pad" style={{ display: 'flex', flexDirection: 'column', gap: 12, boxShadow: 'none' }}>
          <span className="strong">Riwayat</span>
          {history.length === 0 && <span className="small muted">Belum ada sesi untuk {first}.</span>}
          {history.map(([d, t], i) => (
            <div key={i} style={{ display: 'flex', gap: 12 }}>
              <span className="timeline-dot" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span className="caption strong muted">{d}</span>
                <span style={{ fontSize: '.9375rem' }}>{t}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Account({ app }) {
  const t = getTester();
  const [editing, setEditing] = useState(false);
  return (
    <div className="screen">
      <BackButton onClick={() => app.go('team')} />
      <h1 className="h1">Akun</h1>
      <div className="tint" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span className="founder" style={{ alignSelf: 'flex-start' }}>Founding Member</span>
        <span className="strong">{t?.name ?? 'Beta tester'}</span>
        {(t?.jobTitle || t?.company) && <span className="small" style={{ color: 'var(--text-2)' }}>{[t.jobTitle, t.company].filter(Boolean).join(' · ')}</span>}
        <span className="small muted">{t?.email}</span>
        <span className="small" style={{ color: 'var(--text-2)' }}>Sebagai beta tester, Anda mendapat semua fitur Managio, termasuk fitur yang akan datang, gratis selamanya.</span>
        {!editing && <button className="link-btn" style={{ alignSelf: 'flex-start' }} onClick={() => setEditing(true)}>Ubah data diri</button>}
      </div>
      {editing && <ProfileForm t={t} onDone={(saved) => { if (saved) app.profileSaved(); setEditing(false); }} />}
      <div className="card">
        <button className="list-row" style={{ width: '100%', border: 'none', borderBottom: '1px solid var(--divider)', background: 'none' }}
          onClick={() => app.setRegister(app.formal ? 'semi' : 'formal')}>
          <span style={{ fontWeight: 500 }}>Gaya komunikasi</span>
          <span className="small muted">{app.formal ? 'Formal' : 'Semi-formal'} · ubah</span>
        </button>
        <button className="list-row" style={{ width: '100%', border: 'none', borderBottom: '1px solid var(--divider)', background: 'none' }} onClick={() => app.go('feedback')}>
          <span style={{ fontWeight: 500 }}>Beri masukan</span>
          <span className="small muted">Kirim ke tim Managio</span>
        </button>
        {app.canInstall && (
          <button className="list-row" style={{ width: '100%', border: 'none', borderBottom: '1px solid var(--divider)', background: 'none' }} onClick={app.install}>
            <span style={{ fontWeight: 500 }}>Pasang di ponsel</span>
            <span className="small muted">Tambahkan ke layar utama</span>
          </button>
        )}
        <div className="list-row"><span style={{ fontWeight: 500 }}>Sinkronisasi antar perangkat</span><span className="small muted">{app.session ? (app.syncState === 'error' ? 'Gagal menyimpan, akan dicoba lagi' : 'Aktif') : 'Belum aktif · klik tautan di email'}</span></div>
        <div className="list-row"><span style={{ fontWeight: 500 }}>Pengingat notifikasi dan email</span><span className="small muted">Segera hadir</span></div>
      </div>
      <div className="soft small" style={{ color: 'var(--text-2)' }}>Data tim Anda tersimpan di akun Managio supaya bisa dibuka di perangkat mana pun. Kami tidak akan menjual, membagikan, atau menyalahgunakan data tersebut.</div>
      {app.myMembers.length > 0 && (
        <button className="btn danger" onClick={() => { if (window.confirm('Hapus semua anggota tim dan sesinya dari akun Anda?')) app.resetMyTeam(); }}>Hapus semua data tim saya</button>
      )}
      {app.session && (
        <button className="btn ghost" onClick={() => { if (window.confirm('Keluar dari akun di perangkat ini? Tim Anda tetap tersimpan di akun dan muncul lagi saat Anda masuk.')) app.signOutEverywhere(); }}>Keluar dari akun</button>
      )}
    </div>
  );
}
