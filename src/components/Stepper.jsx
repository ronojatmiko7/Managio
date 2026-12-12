// Session progress: where am I, what's done, what's next.
import { Check } from './Icons.jsx';
import { talked, doneCount, ACTION_STEPS } from '../engine.js';

const STEPS = ['Gambaran situasi', 'Persiapan', 'Bicara', 'Tindak lanjut', 'Hasil'];

export function stageOf(kase, screen) {
  if (kase.closed) return 5;
  if (doneCount(kase) >= ACTION_STEPS) return 4;
  if (talked(kase)) return 3;
  if (screen === 'live') return 2;
  return 1;
}

export default function Stepper({ kase, screen, dark = false }) {
  const done = stageOf(kase, screen); // number of completed steps
  const current = Math.min(done, STEPS.length - 1);
  return (
    <ol className={`stepper${dark ? ' dark' : ''}`} aria-label="Tahapan sesi">
      {STEPS.map((label, i) => {
        const state = i < done ? 'done' : i === current ? 'current' : 'todo';
        return (
          <li key={label} className={state} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="stepper-dot">{state === 'done' ? <Check size={12} /> : i + 1}</span>
            <span className="stepper-label">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
