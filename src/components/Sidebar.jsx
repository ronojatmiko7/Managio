import { getTester } from '../beta.js';
import { Logo, Plus, TeamIcon, BookIcon, ChartIcon, Chat } from './Icons.jsx';

// Desktop/tablet navigation (hidden under 768px, where the bottom nav takes over)
const TEAM_SCREENS = ['team', 'profile', 'situation', 'picker', 'addMember', 'quiz', 'result', 'followup', 'done', 'escalate', 'spGuide', 'paywall'];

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
      <button className="btn" onClick={() => app.openSituation()}><Plus color="var(--on-primary)" />Mulai sesi</button>
      <nav className="side-nav">
        <Item id="team" label="Tim" icon={<TeamIcon />} active={TEAM_SCREENS.includes(app.screen)} />
        <Item id="learn" label="Belajar" icon={<BookIcon />} active={app.screen === 'learn'} soon />
        <Item id="progress" label="Progres" icon={<ChartIcon />} active={app.screen === 'progress'} soon />
        <Item id="feedback" label="Beri masukan" icon={<Chat />} active={app.screen === 'feedback'} />
      </nav>
      <div className="side-foot">
        <div className="soft caption" style={{ color: 'var(--text-2)', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="founder" style={{ alignSelf: 'flex-start' }}>Founding Member</span>
          <span>Semua fitur gratis selamanya. Tim Anda tersimpan di browser ini.</span>
        </div>
        <button className={`side-item${app.screen === 'account' ? ' active' : ''}`} onClick={() => app.go('account')}>
          <span className="avatar" style={{ width: 32, height: 32, fontSize: '.8125rem' }}>{(getTester()?.name ?? 'A').trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('')}</span>
          <span style={{ flex: 1 }}>Akun</span>
        </button>
        <a href="#/landing" className="side-item" style={{ textDecoration: 'none' }}>Lihat landing page ↗</a>
      </div>
    </aside>
  );
}
