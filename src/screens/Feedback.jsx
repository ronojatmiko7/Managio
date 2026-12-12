import { useState } from 'react';
import { sendFeedback } from '../beta.js';
import { CheckCircle } from '../components/Icons.jsx';
import { BackButton } from './Team.jsx';

const TOPICS = ['Gambaran situasi', 'Naskah percakapan', 'Tampilan', 'Ada error', 'Ide fitur', 'Lainnya'];

// "Beri masukan": always available from the sidebar, the team header and Akun
export default function Feedback({ app }) {
  const [topic, setTopic] = useState(null);
  const [rating, setRating] = useState(null);
  const [comment, setComment] = useState('');
  const [sent, setSent] = useState(false);
  const [consent, setConsent] = useState(false);
  const ready = topic && rating && comment.trim().length >= 3;

  const submit = (e) => {
    e.preventDefault();
    if (!ready) return;
    sendFeedback({ kind: 'general', rating, comment, topic, testimonialConsent: consent });
    setSent(true);
  };

  if (sent) {
    return (
      <div className="screen center" style={{ gap: 16, padding: 32 }}>
        <CheckCircle fill="var(--good)" stroke="#FFFFFF" />
        <h1 className="h1">Terima kasih, masukan Anda sudah terkirim.</h1>
        <p className="body muted" style={{ fontSize: '.9375rem' }}>Setiap masukan dibaca langsung oleh tim Managio dan menentukan apa yang kami perbaiki berikutnya.</p>
        <button className="btn" style={{ width: '100%' }} onClick={() => app.go('team')}>Kembali ke tim</button>
        <button className="btn ghost" onClick={() => { setSent(false); setTopic(null); setRating(null); setComment(''); setConsent(false); }}>Kirim masukan lain</button>
      </div>
    );
  }

  return (
    <form className="screen" onSubmit={submit}>
      <BackButton onClick={() => app.go('team')} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span className="founder" style={{ alignSelf: 'flex-start' }}>Founding Member</span>
        <h1 className="h1">Beri masukan</h1>
        <p className="body muted" style={{ fontSize: '.9375rem' }}>Ceritakan apa yang membantu, apa yang membingungkan, atau apa yang Anda harapkan ada di Managio.</p>
      </div>

      <fieldset style={{ border: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <legend className="small strong" style={{ marginBottom: 10 }}>Tentang apa?</legend>
        <div className="chips">
          {TOPICS.map((t) => (
            <button type="button" key={t} className={`chip ${topic === t ? 'brand' : 'neutral'}`} aria-pressed={topic === t}
              style={{ minHeight: 40, padding: '0 14px', fontSize: '.875rem', border: topic === t ? '1.5px solid var(--primary)' : '1.5px solid transparent' }}
              onClick={() => setTopic(t)}>{t}</button>
          ))}
        </div>
      </fieldset>

      <fieldset style={{ border: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <legend className="small strong" style={{ marginBottom: 10 }}>Secara keseluruhan, seberapa membantu Managio sejauh ini?</legend>
        <div className="rating-scale" role="radiogroup" aria-label="Penilaian keseluruhan">
          {[1, 2, 3, 4, 5].map((v) => (
            <button type="button" key={v} role="radio" aria-checked={rating === v} className={rating === v ? 'on' : rating && v < rating ? 'fill' : ''} onClick={() => setRating(v)}>
              ★<span className="sr-only">{v} dari 5</span>
            </button>
          ))}
        </div>
      </fieldset>

      <label className="field">
        Review jujur Anda
        <textarea className="note" rows={5} value={comment} onChange={(e) => setComment(e.target.value)}
          placeholder="Contoh: panduan percakapan untuk anggota tim yang tidak sependapat terasa terlalu panjang saat digunakan." />
      </label>
      <span className="caption muted">Hindari menyebut nama anggota tim Anda.</span>
      <label className="consent">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span className="small" style={{ color: 'var(--text-2)' }}>Saya bersedia nama, jabatan, dan perusahaan saya ditampilkan bersama review ini sebagai testimoni di landing page Managio.</span>
      </label>
      <button type="submit" className="btn" disabled={!ready}>Kirim masukan</button>
    </form>
  );
}
