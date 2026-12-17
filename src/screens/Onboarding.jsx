import { useState } from 'react';
import { registerTester, track } from '../beta.js';
import { validWa } from '../access.js';
import { PRICE_LABEL } from '../config.js';
import { Logo, Building, Chat } from '../components/Icons.jsx';

export function Login({ app }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [busy, setBusy] = useState(false);
  const valid = name.trim() && jobTitle.trim() && validWa(whatsapp) && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());
  const submit = async (e) => {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    await registerTester({ name, email, jobTitle, whatsapp });
    track('signup');
    app.sendLink(email).catch(() => {}); // sign-in link for syncing; the app works right away without it
    app.startAfterSignup(); // straight to the first question (or the case from an ebook link); the style choice lives in Akun
  };
  return (
    <form className="screen" style={{ paddingTop: 56, gap: 24 }} onSubmit={submit}>
      <div className="auth-hide" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Logo size={36} />
        <span style={{ fontSize: '1.25rem', fontWeight: 700 }}>Managio</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className="founder" style={{ alignSelf: 'flex-start' }}>Kasus pertama gratis</span>
        <h1 className="display">Buat akun Managio</h1>
        <p className="body muted">Selesaikan satu masalah tim Anda hari ini tanpa biaya. Setelah itu, akses selamanya cukup {PRICE_LABEL} sekali bayar.</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <label className="field">Nama<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama Anda" autoComplete="name" required /></label>
        <label className="field">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" autoComplete="email" required /></label>
        <label className="field">Jabatan<input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Contoh: Area Manager" autoComplete="organization-title" required /></label>
<label className="field">Nomor WhatsApp<input type="tel" inputMode="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="Contoh: 0812 3456 7890" autoComplete="tel" required /></label>
      </div>
      <button type="submit" className="btn" disabled={!valid || busy}>{busy ? 'Menyimpan…' : 'Mulai kasus pertama'}</button>
      <div className="tint auth-hide" style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '14px 16px', borderRadius: 16 }}>
        <Chat />
        <span className="caption" style={{ color: 'var(--text-2)' }}>Nomor WhatsApp kami pakai untuk membantu Anda jika naskahnya belum pas. Data tim Anda tersimpan di akun Managio supaya bisa dibuka di perangkat mana pun. Kami tidak akan menjual, membagikan, atau menyalahgunakan data tersebut.</span>
      </div>
      <SignInWithEmail app={app} />
    </form>
  );
}

// Returning users on a new device: one email link brings their team back
function SignInWithEmail({ app }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [state, setState] = useState('idle'); // idle | sending | sent | error
  const valid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());
  const send = async () => {
    if (!valid) return;
    setState('sending');
    try { await app.sendLink(email); setState('sent'); } catch { setState('error'); }
  };
  if (!open) {
    return <button type="button" className="link-btn" onClick={() => setOpen(true)}>Sudah punya akun atau sudah membeli? Masuk dengan email</button>;
  }
  return (
    <div className="soft" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <span className="strong">Masuk dengan email</span>
      {state === 'sent' ? (
        <span className="small" style={{ color: 'var(--text-2)' }}>Tautan masuk sudah kami kirim ke {email.trim()}. Buka email tersebut di perangkat ini, lalu klik tautannya. Tim Anda akan langsung muncul.</span>
      ) : (
        <>
          <label className="field">Email yang Anda pakai saat mendaftar<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" autoComplete="email" /></label>
          <button type="button" className="btn outline" disabled={!valid || state === 'sending'} onClick={send}>{state === 'sending' ? 'Mengirim…' : 'Kirim tautan masuk'}</button>
          {state === 'error' && <span className="small" style={{ color: 'var(--problem-text)' }}>Tautan belum bisa dikirim. Coba lagi beberapa saat lagi.</span>}
        </>
      )}
    </div>
  );
}

export function Culture({ app }) {
  const Option = ({ value, icon, title, sub }) => (
    <button
      className={`option${app.register === value ? ' selected' : ''}`}
      aria-pressed={app.register === value}
      onClick={() => app.setRegister(value)}
    >
      <span className="option-icon">{icon}</span>
      <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span className="strong">{title}</span>
        <span className="small muted">{sub}</span>
      </span>
    </button>
  );
  return (
    <div className="screen" style={{ paddingTop: 48, gap: 24 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h1 className="h1">Bagaimana Anda biasa bicara dengan tim?</h1>
        <p className="body muted">Pilihan ini menentukan sapaan dalam naskah percakapan. Anda bisa mengubahnya kapan saja melalui menu Akun.</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Option value="formal" icon={<Building />} title="Formal" sub="Menggunakan sapaan “Anda” sepanjang naskah." />
        <Option value="semi" icon={<Chat />} title="Semi-formal" sub="Menggunakan nama depan dan sapaan “kamu” sepanjang naskah." />
      </div>
      <button className="btn" style={{ marginTop: 8 }} onClick={() => app.go('team')}>Lanjut</button>
    </div>
  );
}

// Desktop: brand panel on the left, form on the right. Mobile: form only.
export function AuthLayout({ children }) {
  return (
    <div className="auth">
      <aside className="auth-brand">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Logo size={40} />
          <span style={{ fontSize: '1.375rem', fontWeight: 700 }}>Managio</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 520 }}>
          <h1 style={{ margin: 0, fontSize: '2.75rem', lineHeight: '3.2rem', fontWeight: 700, letterSpacing: -0.6 }}>Tingkatkan kinerja tim Anda dengan metode yang tepat</h1>
          <p className="body" style={{ fontSize: '1.125rem', lineHeight: 1.6, color: 'var(--text-2)' }}>
            Untuk anggota tim yang kinerjanya menurun maupun yang ingin terus perform, Managio membantu Anda memahami situasi, menyiapkan percakapan, dan menentukan langkah berikutnya dalam waktu singkat.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 24 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', maxWidth: 380 }}>
            <Chat />
            <span className="caption" style={{ color: 'var(--text-2)' }}>Sebagai gantinya, kami sesekali meminta penilaian singkat di dalam aplikasi. Data tim Anda tersimpan di akun Managio supaya bisa dibuka di perangkat mana pun. Kami tidak akan menjual, membagikan, atau menyalahgunakan data tersebut.</span>
          </div>
        </div>
      </aside>
      <div className="auth-main">{children}</div>
    </div>
  );
}
