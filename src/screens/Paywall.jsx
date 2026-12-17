import { useState } from 'react';
import { Close, CheckCircle } from '../components/Icons.jsx';
import { SCALEV_CHECKOUT_URL, PRICE_LABEL } from '../config.js';
import { getTester, track } from '../beta.js';

const INCLUDED = [
  'Kasus dan anggota tim tanpa batas',
  'Naskah untuk berbagai situasi kerja, termasuk kasus-kasus dari buku Mengelola Karyawan Bermasalah',
  'Rencana aksi, Poin Kunci, dan panduan SP bersama HRD',
  'Semua fitur baru tanpa biaya tambahan',
];

// "Sudah membeli?": a buyer signs in with the email they paid with, and access follows from the purchase
export function SignInForPurchase({ app, intro }) {
  const signedIn = app.session?.user?.email;
  const [email, setEmail] = useState(getTester()?.email ?? '');
  const [state, setState] = useState('idle'); // idle | sending | sent | error
  const valid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());
  const send = async () => {
    if (!valid) return;
    setState('sending');
    try { await app.sendLink(email); setState('sent'); } catch { setState('error'); }
  };
  if (signedIn) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className="small" style={{ color: 'var(--text-2)' }}>Anda masuk sebagai {signedIn}. Pembayaran untuk email ini belum tercatat. Jika Anda membayar dengan email lain, keluar lalu masuk dengan email tersebut. Pembayaran yang baru selesai biasanya tercatat dalam beberapa menit.</span>
        <button className="btn outline" onClick={app.refreshAccess}>Periksa lagi</button>
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {intro && <span className="small" style={{ color: 'var(--text-2)' }}>{intro}</span>}
      <label className="field">Email yang Anda pakai saat membayar
        <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setState('idle'); }} placeholder="nama@email.com" autoComplete="email" />
      </label>
      <button className="btn outline" disabled={!valid || state === 'sending'} onClick={send}>{state === 'sending' ? 'Mengirim…' : 'Kirim tautan masuk'}</button>
      {state === 'sent' && <span className="small" style={{ color: 'var(--good-text)' }}>Tautan masuk sudah dikirim ke {email.trim()}. Buka email tersebut di perangkat ini, lalu klik tautannya. Periksa juga folder Spam atau Promosi.</span>}
      {state === 'error' && <span className="small" style={{ color: 'var(--problem-text)' }}>Tautan belum bisa dikirim. Coba lagi beberapa saat lagi.</span>}
    </div>
  );
}

export function Paywall({ app }) {
  const ready = Boolean(SCALEV_CHECKOUT_URL);
  return (
    <div className="screen" style={{ gap: 20 }}>
      <button className="icon-btn" style={{ alignSelf: 'flex-end' }} aria-label="Tutup" onClick={() => app.go('team')}><Close /></button>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h1 className="h1">Kasus pertama Anda sudah selesai. Lanjutkan untuk anggota tim berikutnya.</h1>
        <p className="body muted">Dengan sekali bayar, Anda bisa memakai Managio untuk seluruh anggota tim, kapan pun masalah berikutnya muncul.</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {INCLUDED.map((t) => (
          <div key={t} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: '.9375rem' }}><CheckCircle />{t}</div>
        ))}
      </div>
      <div className="tint" style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: 20, borderRadius: 16 }}>
        <span style={{ fontSize: '1.75rem', fontWeight: 700 }}>{PRICE_LABEL}</span>
        <span className="small" style={{ color: 'var(--text-2)' }}>Sekali bayar, akses selamanya. Tidak ada biaya bulanan.</span>
      </div>
      {ready ? (
        <a className="btn" style={{ textDecoration: 'none' }} href={SCALEV_CHECKOUT_URL} target="_blank" rel="noreferrer" onClick={() => track('checkout_clicked', { from: 'paywall' })}>Beli akses selamanya</a>
      ) : (
        <button className="btn" disabled>Halaman pembayaran sedang disiapkan</button>
      )}
      <p className="caption muted" style={{ margin: 0, textAlign: 'center' }}>Pembayaran aman lewat Scalev: QRIS, e-wallet, atau virtual account. Pakai email yang sama dengan akun Managio Anda agar akses langsung aktif.</p>
      <section className="card pad" style={{ display: 'flex', flexDirection: 'column', gap: 12, boxShadow: 'none' }}>
        <span className="strong">Sudah membeli?</span>
        <SignInForPurchase app={app} />
      </section>
    </div>
  );
}

// Scalev's post-payment redirect lands here (/?bayar=berhasil). The webhook, never this page, grants access.
export function Paid({ app }) {
  return (
    <div className="screen" style={{ gap: 18 }}>
      <h1 className="h1">Pembayaran diterima. Terima kasih.</h1>
      <p className="body" style={{ color: 'var(--text-2)' }}>Kami sedang mengaktifkan akses Anda. Buka email yang Anda pakai saat membayar, lalu klik tautan masuk dari Managio. Email biasanya tiba dalam beberapa menit, jadi periksa juga folder Spam atau Promosi.</p>
      {app.access.access ? (
        <button className="btn" onClick={() => app.go('team')}>Buka Managio</button>
      ) : (
        <section className="card pad" style={{ display: 'flex', flexDirection: 'column', gap: 12, boxShadow: 'none' }}>
          <span className="strong">Belum menerima email?</span>
          <SignInForPurchase app={app} />
        </section>
      )}
    </div>
  );
}
