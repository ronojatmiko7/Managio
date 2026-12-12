import { useState } from 'react';
import { sendPricing, markAsked, wasAsked, PRICING_KEY } from '../beta.js';
import { Close, CheckCircle } from './Icons.jsx';

const PAYERS = [['self', 'Saya sendiri'], ['company', 'Kantor saya'], ['none', 'Saya tidak akan membayar']];
const PRICES = [['m29', 'Rp29 ribu/bulan'], ['m49', 'Rp49 ribu/bulan'], ['m99', 'Rp99 ribu/bulan'], ['l299', 'Sekali bayar Rp299 ribu'], ['l499', 'Sekali bayar Rp499 ribu']];

// One-time question for Founding Members: who would pay, and which price feels reasonable
export default function PricingCard({ className = '' }) {
  const [payer, setPayer] = useState(null);
  const [price, setPrice] = useState(null);
  const [state, setState] = useState(() => (wasAsked(PRICING_KEY) ? 'hidden' : 'open'));
  if (state === 'hidden') return null;
  if (state === 'sent') {
    return <div className={`toast ${className}`} role="status"><CheckCircle fill="var(--good)" stroke="#FFFFFF" />Terima kasih. Jawaban Anda membantu kami menentukan harga yang adil.</div>;
  }
  const needsPrice = payer && payer !== 'none';
  const ready = payer && (!needsPrice || price);
  const chip = (on) => ({ minHeight: 40, padding: '0 14px', fontSize: '.875rem', border: on ? '1.5px solid var(--primary)' : '1.5px solid transparent' });
  return (
    <section className={`rating-card ${className}`} aria-label="Pertanyaan harga">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span className="caption strong" style={{ color: 'var(--primary-pressed)' }}>Masukan beta</span>
          <span className="strong" style={{ fontSize: '.9375rem' }}>Bantu kami menentukan harga untuk pengguna berikutnya.</span>
          <span className="caption muted">Sebagai Founding Member, Anda tetap gratis selamanya.</span>
        </div>
        <button className="rating-skip" aria-label="Lewati" onClick={() => { markAsked(PRICING_KEY); setState('hidden'); }}><Close /></button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span className="small strong">Jika Managio berbayar, siapa yang paling mungkin membayarnya?</span>
        <div className="chips">
          {PAYERS.map(([id, label]) => (
            <button key={id} type="button" className={`chip ${payer === id ? 'brand' : 'neutral'}`} aria-pressed={payer === id} style={chip(payer === id)} onClick={() => setPayer(id)}>{label}</button>
          ))}
        </div>
      </div>
      {needsPrice && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span className="small strong">Pilihan mana yang paling masuk akal menurut Anda?</span>
          <div className="chips">
            {PRICES.map(([id, label]) => (
              <button key={id} type="button" className={`chip ${price === id ? 'brand' : 'neutral'}`} aria-pressed={price === id} style={chip(price === id)} onClick={() => setPrice(id)}>{label}</button>
            ))}
          </div>
        </div>
      )}
      <button className="btn" disabled={!ready} onClick={() => { sendPricing({ payer, priceOption: needsPrice ? price : null }); setState('sent'); }}>Kirim</button>
    </section>
  );
}
