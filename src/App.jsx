import { useEffect, useState } from 'react';
import { EXAMPLE_MEMBERS } from './data.js';
import { diagnose } from './engine.js';
import { PAYWALL_ENABLED } from './config.js';
import Sidebar from './components/Sidebar.jsx';
import { Login, Culture, AuthLayout } from './screens/Onboarding.jsx';
import { Team, Soon, Profile, Account, AddMember, BottomNav } from './screens/Team.jsx';
import { Paywall, Situation, Picker, Quiz, Result, Live } from './screens/Case.jsx';
import { Followup, Done, Escalate, SpGuide } from './screens/Followup.jsx';
import Landing from './screens/Landing.jsx';
import Feedback from './screens/Feedback.jsx';
import { getTester, flushQueue } from './beta.js';

const NAV_SCREENS = ['team', 'learn', 'progress'];
const NO_SIDEBAR = ['login', 'culture', 'live'];
const CONTENT_W = {
  team: '1080px', result: '1080px', profile: '1000px',
  learn: '600px', progress: '600px', paywall: '560px', situation: '640px', picker: '600px', quiz: '600px',
  addMember: '560px', feedback: '600px', followup: '680px', done: '520px', escalate: '680px', spGuide: '720px', account: '640px',
};
const STORAGE_KEY = 'managio.myTeam.v1';

// Testing phase: the user's own team is kept in this browser only.
const loadTeam = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? []; } catch { return []; } };
const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');

export default function App() {
  const [view, setView] = useState(() => (window.location.hash === '#/landing' ? 'landing' : 'app'));
  // Returning beta testers skip signup and land on their team
  const [screen, setScreen] = useState(() => (getTester() ? 'team' : 'login'));
  const [register, setRegister] = useState('formal');
  const [plan, setPlan] = useState('monthly');
  const [mode, setMode] = useState('mine'); // 'mine' | 'example'
  const [myMembers, setMyMembers] = useState(loadTeam);
  const [exampleMembers, setExampleMembers] = useState(EXAMPLE_MEMBERS);
  const [memberId, setMemberId] = useState(null);
  const [presetMember, setPresetMember] = useState(null);
  const [caseType, setCaseType] = useState('under');
  const [q, setQ] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [cue, setCue] = useState(0);
  const [saved, setSaved] = useState(false);
  const [addStart, setAddStart] = useState(false);
  const [talkRateFor, setTalkRateFor] = useState(null);

  useEffect(() => {
    const onHash = () => setView(window.location.hash === '#/landing' ? 'landing' : 'app');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(myMembers)); } catch { /* storage optional */ } }, [myMembers]);
  useEffect(() => { flushQueue(); }, []); // resend any feedback saved while offline

  const all = [...myMembers, ...exampleMembers];
  const member = all.find((m) => m.id === memberId) ?? null;
  const updateMember = (id, patch) => {
    const apply = (list) => list.map((m) => (m.id === id ? { ...m, ...(typeof patch === 'function' ? patch(m) : patch) } : m));
    if (id.startsWith('ex-')) setExampleMembers(apply); else setMyMembers(apply);
  };

  const go = (next) => { if (next !== 'team') setSaved(false); setScreen(next); };
  const beginQuiz = (id, type) => { setMemberId(id); setCaseType(type); setQ(0); setAnswers([]); go('quiz'); };

  const app = {
    screen, go, register, setRegister, plan, setPlan, formal: register === 'formal',
    mode, setMode, myMembers, exampleMembers, member, caseType, presetMember,
    members: mode === 'mine' ? myMembers : exampleMembers,

    // Session entry points
    startSession: (type) => { setPresetMember(null); setCaseType(type); go(PAYWALL_ENABLED ? 'paywall' : 'picker'); },
    openSituation: (id = null) => { setPresetMember(id); go('situation'); },
    pickSituation: (type) => (presetMember ? beginQuiz(presetMember, type) : app.startSession(type)),
    pickMember: (id) => beginQuiz(id, caseType),

    // Quiz
    q, answers,
    answer: (i) => {
      const next = [...answers.slice(0, q), i];
      if (q < 6) { setAnswers(next); setQ(q + 1); return; }
      const d = diagnose(caseType, next);
      updateMember(memberId, {
        status: d.status, label: d.label,
        case: { type: caseType, answers: next, createdAt: new Date().toISOString(), ticks: [false, false, false, false], closed: false },
      });
      setQ(0); go('result');
    },
    quizBack: () => (q === 0 ? go(presetMember ? 'situation' : 'picker') : setQ(q - 1)),

    // Members
    addStart, openAdd: (startAfter) => { setAddStart(startAfter); go('addMember'); },
    openMember: (id) => { setMemberId(id); go('profile'); },
    addMember: ({ name, role }, startAfter) => {
      const id = `m${Date.now()}`;
      setMyMembers((ms) => [...ms, { id, name: name.trim(), initials: initials(name), role: role.trim() || 'Anggota tim', status: 'new', label: 'Belum ada sesi', note: '' }]);
      setMode('mine');
      if (startAfter) beginQuiz(id, caseType); else go('team');
    },
    deleteMember: (id) => { setMyMembers((ms) => ms.filter((m) => m.id !== id)); go('team'); },
    saveNote: (id, note) => updateMember(id, { note }),
    resetMyTeam: () => { setMyMembers([]); go('team'); },

    // Plan and follow-up
    openFollowup: (id) => { setMemberId(id); go('followup'); },
    toggleTick: (id, i) => updateMember(id, (m) => ({ case: { ...m.case, ticks: m.case.ticks.map((v, j) => (j === i ? !v : v)) } })),
    markResolved: (id) => {
      updateMember(id, (m) => ({
        status: 'good',
        label: m.case.type === 'under' ? 'Kemampuan dan kemauannya sudah terlihat kembali' : m.label,
        case: { ...m.case, closed: true, outcome: 'improved', closedAt: new Date().toISOString() },
      }));
      go('done');
    },

    // Talk mode
    cue, setCue, startLive: () => { setCue(0); go('live'); },
    // Quick notes taken in talk mode are appended to the member's private note
    addTalkNote: (text) => {
      if (!text.trim()) return;
      const stamp = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
      updateMember(memberId, (m) => ({ note: `${m.note ? `${m.note}\n\n` : ''}${stamp} · Catatan percakapan: ${text.trim()}` }));
    },
    talkRateFor, clearTalkRate: () => setTalkRateFor(null),
    finishTalk: () => {
      if (member && !member.example) setTalkRateFor(memberId); setCue(0); updateMember(memberId, (m) => ({ case: { ...m.case, ticks: [true, ...m.case.ticks.slice(1)] } })); setSaved(true); setScreen('team'); },
    saveCase: () => { setSaved(true); setMode(member?.example ? 'example' : 'mine'); setScreen('team'); },
    saved,
  };

  if (view === 'landing') {
    return (<><Landing /><DemoSwitch view={view} /></>);
  }

  const screens = {
    login: <Login app={app} />,
    culture: <Culture app={app} />,
    team: <Team app={app} />,
    learn: <Soon kind="learn" />,
    progress: <Soon kind="progress" />,
    paywall: <Paywall app={app} />,
    situation: <Situation app={app} />,
    picker: <Picker app={app} />,
    addMember: <AddMember app={app} />,
    quiz: <Quiz app={app} />,
    result: <Result app={app} />,
    live: <Live app={app} />,
    profile: <Profile app={app} />,
    followup: <Followup app={app} />,
    done: <Done app={app} />,
    escalate: <Escalate app={app} />,
    spGuide: <SpGuide app={app} />,
    account: <Account app={app} />,
    feedback: <Feedback app={app} />,
  };
  // Guard: screens that need a member fall back to the team list
  const needsMember = ['quiz', 'result', 'live', 'profile', 'followup', 'done', 'escalate', 'spGuide'];
  const current = needsMember.includes(screen) && !member ? 'team' : screen;
  const isAuth = current === 'login' || current === 'culture';

  return (
    <div className="shell">
      {!NO_SIDEBAR.includes(current) && <Sidebar app={app} />}
      <main className="main" style={CONTENT_W[current] ? { '--content-w': CONTENT_W[current] } : undefined}>
        {isAuth ? (
          <AuthLayout><div key={current} className="fade-in screen-host">{screens[current]}</div></AuthLayout>
        ) : (
          <div key={current} className="fade-in screen-host">{screens[current]}</div>
        )}
        {NAV_SCREENS.includes(current) && <BottomNav app={app} />}
      </main>
    </div>
  );
}

function DemoSwitch({ view }) {
  return (
    <div className="demo-switch" aria-label="Pindah tampilan demo">
      <button onClick={() => { window.location.hash = '#/'; }} aria-pressed={view === 'app'}>Aplikasi</button>
      <button onClick={() => { window.location.hash = '#/landing'; }} aria-pressed={view === 'landing'}>Landing page</button>
    </div>
  );
}
