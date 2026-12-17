import { useState } from 'react';
import { sendFeedback, markAsked } from '../beta.js';
import { CheckCircle, Close } from './Icons.jsx';

// One optional, skippable rating card. Scale 1–5 (stars) or 0–10 (NPS).
export default function RatingCard({ askKey, kind, question, hint, scale = 5, meta = {}, lowLabel, highLabel, className = '', onDone }) {
  const [rating, setRating] = useState(null);
  const [comment, setComment] = useState('');
  const [state, setState] = useState('open'); // open | sent | hidden
  const nps = scale === 10;
  const values = nps ? [...Array(11).keys()] : [1, 2, 3, 4, 5];

  const skip = () => { markAsked(askKey); setState('hidden'); onDone?.(); };
  const send = () => { markAsked(askKey); sendFeedback({ kind, rating, comment, ...meta }); setState('sent'); onDone?.(); };

  if (state === 'hidden') return null;
  if (state === 'sent') {
    return (
      <div className={`toast ${className}`} role="status"><CheckCircle fill="var(--good)" stroke="#FFFFFF" />Terima kasih. Masukan Anda langsung sampai ke tim Managio.</div>
    );
  }
  return (
    <section className={`rating-card ${className}`} aria-label="Beri penilaian">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span className="caption strong" style={{ color: 'var(--primary-pressed)' }}>Masukan singkat</span>
          <span className="strong" style={{ fontSize: '.9375rem' }}>{question}</span>
          {hint && <span className="caption muted">{hint}</span>}
        </div>
        <button className="rating-skip" aria-label="Lewati" onClick={skip}><Close /></button>
      </div>
      <div className={`rating-scale${nps ? ' nps' : ''}`} role="radiogroup" aria-label={question}>
        {values.map((v) => (
          <button key={v} role="radio" aria-checked={rating === v} className={rating === v ? 'on' : rating !== null && !nps && v < rating ? 'fill' : ''} onClick={() => setRating(v)}>
            {nps ? v : '★'}
            {!nps && <span className="sr-only">{v} dari 5</span>}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span className="caption muted">{lowLabel ?? (nps ? 'Tidak mungkin' : 'Tidak membantu')}</span>
        <span className="caption muted">{highLabel ?? (nps ? 'Sangat mungkin' : 'Sangat membantu')}</span>
      </div>
      {rating !== null && (
        <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <textarea className="note" rows={2} value={comment} onChange={(e) => setComment(e.target.value)}
            placeholder={nps ? 'Apa alasan utamanya? (opsional)' : 'Apa yang paling membantu atau perlu diperbaiki? (opsional)'} />
          <span className="caption muted">Hindari menyebut nama anggota tim Anda.</span>
          <button className="btn" onClick={send}>Kirim</button>
        </div>
      )}
    </section>
  );
}
