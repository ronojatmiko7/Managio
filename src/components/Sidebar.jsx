import { getTester } from '../beta.js';
import { PRICE_LABEL } from '../config.js';
import { Logo, Lifebuoy, TeamIcon, BookIcon, ChartIcon, Chat } from './Icons.jsx';

// Desktop/tablet navigation (hidden under 768px, where the bottom nav takes over)
const TEAM_SCREENS = ['team', 'rescue', 'rescueQuiz', 'profile', 'situation', 'picker', 'addMember', 'quiz', 'result', 'followup', 'done', 'escalate', 'spGuide', 'paywall'];

// Founding Member, lifetime buyer, or the free first case with a way to buy
export function AccessNote({ app }) {
  const kind = app.access?.access ? app.access.kind : null;
  return (
    <div className="soft caption" style={{ color: 'var(--text-2)', display: 'flex', flexDirection: 'column', gap: 6 }}>
      {kind === 'founding' && (<><span className="founder" style={{ alignSelf: 'flex-start' }}>Founding Member</span><span>Semua fitur gratis selamanya.</span></>)}
      {(kind === 'paid' || kind === 'owner') && (<><span className="founder" style={{ alignSelf: 'flex-start' }}>Akses selamanya</span><span>Semua fitur, termasuk fitur baru.</span></>)}
      {!kind && (<><span>Kasus pertama gratis. Akses selamanya {PRICE_LABEL} sekali bayar.</span>
        <button className="link-btn" style={{ alignSelf: 'flex-start' }} onClick={() => app.go('paywall')}>Lihat penawaran</button></>)}
    </div>
  );
}

export default function Sidebar({ app }) {
  const Item = ({ id, label, icon, active, soon }) => (
    <button className={`side-item${active ? ' active' : ''}`} aria-current={active ? 'page' : undefined} onClick={() => app.go(id)}>
      {icon}
      <span style={{ flex: 1 }}>{label}</span>
      {soon && <span className="chip neutral" style={{ fontSize: 10, padding: '2px 8px' }}>Segera</span>}
    </button>
  );
  return (
    <aside className="sidebar" aria-label="Navigasi">
      <div className="side-brand">
        <Logo size={32} />
        <span style={{ fontSize: '1.125rem', fontWeight: 700 }}>Managio</span>
      </div>
      <button className="btn sos" onClick={() => app.startRescue()}><Lifebuoy size={20} />Butuh naskah sekarang</button>
      <nav className="side-nav">
        <Item id="team" label="Tim" icon={<TeamIcon />} active={TEAM_SCREENS.includes(app.screen)} />
        <Item id="learn" label="Belajar" icon={<BookIcon />} active={app.screen === 'learn'} soon />
        <Item id="progress" label="Progres" icon={<ChartIcon />} active={app.screen === 'progress'} soon />
        <Item id="feedback" label="Beri masukan" icon={<Chat />} active={app.screen === 'feedback'} />
      </nav>
      <div className="side-foot">
        <AccessNote app={app} />
        <button className={`side-item${app.screen === 'account' ? ' active' : ''}`} onClick={() => app.go('account')}>
          <span className="avatar" style={{ width: 32, height: 32, fontSize: '.8125rem' }}>{(getTester()?.name ?? 'A').trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('')}</span>
          <span style={{ flex: 1 }}>Akun</span>
        </button>
        <a href="#/landing" className="side-item" style={{ textDecoration: 'none' }}>Lihat landing page ↗</a>
      </div>
    </aside>
  );
}
