import { useEffect, useRef, useState } from 'react';
import { EXAMPLE_MEMBERS } from './data.js';
import { diagnose, INVESTIGATION, CROSSUNIT } from './engine.js';
import { PAYWALL_ENABLED } from './config.js';
import Sidebar from './components/Sidebar.jsx';
import { Login, Culture, AuthLayout } from './screens/Onboarding.jsx';
import { Team, Soon, Profile, Account, AddMember, BottomNav } from './screens/Team.jsx';
import { Situation, Picker, Quiz, Result, Live } from './screens/Case.jsx';
import { Paywall, Paid } from './screens/Paywall.jsx';
import { getCachedAccess, fetchAccess } from './access.js';
import { Followup, Done, Escalate, SpGuide } from './screens/Followup.jsx';
import Landing from './screens/Landing.jsx';
import Feedback from './screens/Feedback.jsx';
import { Rescue, RescueQuiz } from './screens/Rescue.jsx';
import { RESCUE_QUESTIONS, UNNAMED, newRescueMember, updateRescue as applyRescue, captureDeepLink, takePendingSituation, skipsTaps } from './rescue.js';
import { getTester, saveTester, clearTester, flushQueue, track, firstTime } from './beta.js';
import { supabase, completeEmailLinkFromUrl, sendSignInLink, pullUserData, pushUserData, signOut, getLocalUpdatedAt, setLocalUpdatedAt } from './sync.js';

const NAV_SCREENS = ['team', 'learn', 'progress'];
const NO_SIDEBAR = ['login', 'culture', 'live', 'paid'];
const CONTENT_W = {
  team: '1080px', result: '1080px', profile: '1000px',
  learn: '600px', progress: '600px', paywall: '560px', situation: '640px', picker: '600px', quiz: '600px',
  rescue: '640px', rescueQuiz: '600px', addMember: '560px', feedback: '600px', followup: '680px', done: '520px', escalate: '680px', spGuide: '720px', account: '640px',
};
const STORAGE_KEY = 'managio.myTeam.v1';
// A link from the ebook (?kasus=…&src=ebook) is read before the first render
captureDeepLink();
// Scalev's post-payment redirect: /?bayar=berhasil (it only shows a message; the webhook grants access)
const PAID_RETURN = (() => {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.get('bayar') !== 'berhasil') return false;
    url.searchParams.delete('bayar');
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
    return true;
  } catch { return false; }
})();
const REGISTER_KEY = 'managio.register.v1';

// The team is cached in this browser and, once the manager signs in, synced to their Managio account.
const loadRegister = () => { try { return localStorage.getItem(REGISTER_KEY) || 'formal'; } catch { return 'formal'; } };
const loadTeam = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? []; } catch { return []; } };
const RESOLVED_UNDER = 'Kemampuan dan kemauannya sudah terlihat kembali';
const RESOLVED_INVESTIGATION = 'Proses klarifikasi sudah selesai';
const RESOLVED_CROSSUNIT = 'Kedua tim sudah bekerja sama';
const resolvedLabel = (m) => (m.case.answers?.[0] === INVESTIGATION ? RESOLVED_INVESTIGATION : m.case.answers?.[0] === CROSSUNIT ? RESOLVED_CROSSUNIT : RESOLVED_UNDER);
// Labels are recomputed from the saved answers, so wording changes reach existing sessions too
const refreshLabels = (list) => (Array.isArray(list) ? list : []).map((m) => {
  if (!m.case?.answers?.length) return m;
  const label = m.case.closed && m.case.type === 'under' ? resolvedLabel(m) : diagnose(m.case.type, m.case.answers).label;
  return label === m.label ? m : { ...m, label };
});
const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');

export default function App() {
  const [view, setView] = useState(() => (window.location.hash === '#/landing' ? 'landing' : 'app'));
  // Returning beta testers skip signup and land on their team
  const [screen, setScreen] = useState(() => (PAID_RETURN ? 'paid' : getTester() ? 'team' : 'login'));
  const [access, setAccess] = useState(getCachedAccess);
  const [register, setRegister] = useState(loadRegister);
  const [plan, setPlan] = useState('monthly');
  const [mode, setMode] = useState('mine'); // 'mine' | 'example'
  const [myMembers, setMyMembers] = useState(() => refreshLabels(loadTeam()));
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
  const [rescue, setRescue] = useState({ situation: null, answers: [], extras: {} });
  const [session, setSession] = useState(null);
  const [syncState, setSyncState] = useState('off'); // off | syncing | on | error
  const [profileRev, setProfileRev] = useState(0);
  const [installEvent, setInstallEvent] = useState(null);
  const [installDismissed, setInstallDismissed] = useState(() => { try { return Boolean(localStorage.getItem('managio.installDismissed.v1')); } catch { return false; } });
  const nav = useRef(null);
  if (nav.current === null) nav.current = [screen];
  const firstSave = useRef(true);
  const fromRemote = useRef(null); // updated_at of a team just pulled from the account
  const latest = useRef({ myMembers: [], register: 'formal' });
  latest.current = { myMembers, register };

  // A situation chosen on the landing page or in an ebook link skips the first question.
  // New visitors keep it until they sign up (startAfterSignup).
  useEffect(() => {
    if (!getTester() || window.location.hash === '#/landing') return;
    const id = takePendingSituation();
    if (id) app.pickRescue(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const onHash = () => setView(window.location.hash === '#/landing' ? 'landing' : 'app');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(myMembers)); } catch { /* storage optional */ }
    if (firstSave.current) { firstSave.current = false; return; }
    if (fromRemote.current) { setLocalUpdatedAt(fromRemote.current); fromRemote.current = null; return; }
    setLocalUpdatedAt();
  }, [myMembers]);
  useEffect(() => { try { localStorage.setItem(REGISTER_KEY, register); } catch { /* storage optional */ } }, [register]);

  // Account session (email link sign-in)
  useEffect(() => {
    completeEmailLinkFromUrl().finally(() => supabase.auth.getSession().then(({ data }) => setSession(data.session)));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  // On sign-in: take the newer of the account copy and this browser's copy
  const userId = session?.user?.id ?? null;

  // Access beyond the first free case: Founding Members by tester id, buyers by signed-in email
  const refreshAccess = () => fetchAccess(getTester()?.id).then(setAccess).catch(() => {});
  useEffect(() => { refreshAccess(); }, [userId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (access.access && screen === 'paywall') navigate('team', true);
  }, [access.access]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!userId) { setSyncState('off'); return undefined; }
    let cancelled = false;
    (async () => {
      setSyncState('syncing');
      try {
        const row = await pullUserData();
        if (cancelled) return;
        const local = latest.current.myMembers;
        const localTs = getLocalUpdatedAt();
        const remoteWins = row && Array.isArray(row.team) && row.team.length > 0
          && (local.length === 0 || !localTs || new Date(row.updated_at) >= new Date(localTs));
        if (remoteWins) {
          fromRemote.current = row.updated_at;
          setMyMembers(refreshLabels(row.team));
          if (row.settings?.register) setRegister(row.settings.register);
        }
        if (!getTester()) {
          saveTester(row?.profile ?? { id: userId, name: session.user.email?.split('@')[0] ?? '', email: session.user.email ?? '', joinedAt: new Date().toISOString() });
          if (nav.current[nav.current.length - 1] === 'login') navigate('team', true);
        }
        if (!remoteWins) await pushUserData(userId, { team: local, profile: getTester(), settings: { register: latest.current.register } });
        if (!cancelled) setSyncState('on');
      } catch {
        if (!cancelled) setSyncState('error');
      }
    })();
    return () => { cancelled = true; };
  }, [userId]); // eslint-disable-line react-hooks/exhaustive-deps

  // After that, every change is saved to the account a moment later
  useEffect(() => {
    if (!userId || syncState !== 'on') return undefined;
    const t = setTimeout(() => {
      pushUserData(userId, { team: myMembers, profile: getTester(), settings: { register } }).catch(() => setSyncState('error'));
    }, 1200);
    return () => clearTimeout(t);
  }, [myMembers, register, userId, syncState, profileRev]);
  useEffect(() => { flushQueue(); }, []);
  // Android Chrome offers installation through this event; other platforms simply never show the button
  useEffect(() => {
    const isAndroid = /Android/i.test(navigator.userAgent);
    const onPrompt = (e) => { if (!isAndroid) return; e.preventDefault(); setInstallEvent(e); };
    const onInstalled = () => setInstallEvent(null);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => { window.removeEventListener('beforeinstallprompt', onPrompt); window.removeEventListener('appinstalled', onInstalled); };
  }, []);
  useEffect(() => {
    window.history.replaceState({ managio: true, screen: nav.current[0], idx: 0 }, '');
    const onPop = (e) => {
      const st = e.state;
      const idx = st?.managio ? st.idx : 0;
      const target = st?.managio ? st.screen : nav.current[0];
      nav.current = nav.current.slice(0, idx + 1);
      nav.current[idx] = target;
      if (target !== 'team') setSaved(false);
      setScreen(target);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []); // resend any feedback saved while offline

  const all = [...myMembers, ...exampleMembers];
  const member = all.find((m) => m.id === memberId) ?? null;
  const updateMember = (id, patch) => {
    const apply = (list) => list.map((m) => (m.id === id ? { ...m, ...(typeof patch === 'function' ? patch(m) : patch) } : m));
    if (id.startsWith('ex-')) setExampleMembers(apply); else setMyMembers(apply);
  };

  // Phone/browser back button walks back through screens instead of leaving the app.
  // Moving to the screen right before the current one is treated as "back", so in-app back buttons and the phone's back stay in step.
  const navigate = (next, replace = false) => {
    const st = nav.current;
    if (!replace && st.length >= 2 && st[st.length - 2] === next) { window.history.back(); return; }
    // Team is the home screen: returning to it rewinds history instead of stacking another copy
    const home = next === 'team' && !replace ? st.lastIndexOf('team') : -1;
    if (home !== -1 && home < st.length - 1) { window.history.go(home - (st.length - 1)); return; }
    if (replace) st[st.length - 1] = next; else st.push(next);
    const entry = { managio: true, screen: next, idx: st.length - 1 };
    if (replace) window.history.replaceState(entry, ''); else window.history.pushState(entry, '');
    setScreen(next);
  };
  const go = (next) => {
    if (next !== 'team') setSaved(false);
    const cur = nav.current[nav.current.length - 1];
    // Signup and a finished quiz are not places to go back to
    navigate(next, cur === 'login' || cur === 'culture' || ((cur === 'quiz' || cur === 'rescueQuiz') && next === 'result'));
  };
  // The last tap (or an investigation) creates the case and opens the result
  const finishRescue = (full) => {
    const id = `m${Date.now()}`;
    setRescue(full);
    setMyMembers((ms) => [...ms, newRescueMember(id, full, diagnose)]);
    setMode('mine'); setMemberId(id); setCaseType('under'); setQ(0);
    const props = { situation: full.situation, answers: full.answers };
    track('script_generated', props);
    if (firstTime('first-script')) track('first_script_generated', props);
    go('result');
  };
  // The first case is free; a second case needs access
  const locked = () => PAYWALL_ENABLED && !access.access && latest.current.myMembers.some((m) => m.case);
  const toPaywall = (from) => { track('paywall_shown', { from }); go('paywall'); };
  const beginQuiz = (id, type) => { setMemberId(id); setCaseType(type); setQ(0); setAnswers([]); go('quiz'); };

  const app = {
    screen, go, register, setRegister, plan, setPlan, formal: register === 'formal',
    session, syncState, access, refreshAccess,
    canInstall: Boolean(installEvent),
    showInstallCard: Boolean(installEvent) && !installDismissed,
    install: async () => {
      if (!installEvent) return;
      installEvent.prompt();
      try { await installEvent.userChoice; } catch { /* dialog closed */ }
      setInstallEvent(null);
    },
    dismissInstall: () => { setInstallDismissed(true); try { localStorage.setItem('managio.installDismissed.v1', '1'); } catch { /* storage optional */ } },
    sendLink: (email) => sendSignInLink(email ?? getTester()?.email ?? ''),
    signOutEverywhere: async () => {
      await signOut();
      try { localStorage.removeItem(STORAGE_KEY); localStorage.removeItem('managio.teamUpdatedAt.v1'); } catch { /* storage optional */ }
      clearTester();
      window.location.hash = '#/';
      window.location.reload();
    },
    mode, setMode, myMembers, exampleMembers, member, caseType, presetMember,
    members: mode === 'mine' ? myMembers : exampleMembers,

    // Session entry points
    startSession: (type) => { if (locked()) { toPaywall('session'); return; } setPresetMember(null); setCaseType(type); go('picker'); },
    openSituation: (id = null) => { if (locked()) { toPaywall('situation'); return; } setPresetMember(id); go('situation'); },
    pickSituation: (type) => (presetMember ? beginQuiz(presetMember, type) : app.startSession(type)),
    pickMember: (id) => beginQuiz(id, caseType),

    // Painkiller flow: one situation question, four taps, then the script
    rescue,
    startRescue: () => { if (locked()) { toPaywall('rescue'); return; } setRescue({ situation: null, answers: [], extras: {} }); track('rescue_started'); go('rescue'); },
    pickRescue: (id) => {
      if (locked()) { toPaywall('pick'); return; }
      track('situation_selected', { situation: id });
      // Suspected dishonesty (Bab 7) and silos between units (Bab 10) skip the four taps about one person
      if (skipsTaps(id)) { finishRescue({ situation: id, answers: [0, 0, 0, 0], extras: {} }); return; }
      setRescue({ situation: id, answers: [], extras: {} }); go('rescueQuiz');
    },
    startAfterSignup: () => { const id = takePendingSituation(); if (id) app.pickRescue(id); else app.startRescue(); },
    sendOther: (text) => track('situation_other', { text: text.trim().slice(0, 500) }),
    rescueBack: () => setRescue((r) => ({ ...r, answers: r.answers.slice(0, -1) })),
    rescueAnswer: (i) => {
      const answers = [...rescue.answers, i];
      if (answers.length < RESCUE_QUESTIONS.length) { setRescue({ ...rescue, answers }); return; }
      finishRescue({ ...rescue, answers });
    },
    updateRescue: (patch) => updateMember(memberId, (m) => applyRescue(m, patch, diagnose)),
    renameRescue: (name) => {
      if (!name.trim()) { updateMember(memberId, (m) => ({ name: UNNAMED, initials: '?', rescue: { ...m.rescue, unnamed: true } })); return; }
      updateMember(memberId, (m) => ({ name: name.trim(), initials: initials(name), rescue: { ...m.rescue, unnamed: false } }));
    },
    trackFit: (result) => {
      const r = member?.rescue;
      if (r) track('fit_check', { result, situation: r.situation, answers: r.answers, extras: r.extras ?? {} });
    },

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
    // What the manager typed into a [bracket] of the script, kept per case
    setFill: (key, value) => updateMember(memberId, (m) => ({ case: { ...m.case, fills: { ...(m.case.fills ?? {}), [key]: value } } })),
    resetMyTeam: () => { setMyMembers([]); go('team'); },

    // Plan and follow-up
    openFollowup: (id) => { setMemberId(id); go('followup'); },
    setStepDate: (id, i, iso) => updateMember(id, (m) => {
      const dates = [...(m.case.dates ?? [])];
      dates[i] = iso || '';
      return { case: { ...m.case, dates } };
    }),
    profileSaved: () => setProfileRev((r) => r + 1),
    toggleTick: (id, i) => updateMember(id, (m) => ({ case: { ...m.case, ticks: m.case.ticks.map((v, j) => (j === i ? !v : v)) } })),
    markResolved: (id) => {
      updateMember(id, (m) => ({
        status: 'good',
        label: m.case.type === 'under' ? resolvedLabel(m) : m.label,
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
      if (member && !member.example) setTalkRateFor(memberId); setCue(0); updateMember(memberId, (m) => ({ case: { ...m.case, ticks: [true, ...m.case.ticks.slice(1)] } })); setSaved(true); navigate('team'); },
    saveCase: () => { setSaved(true); setMode(member?.example ? 'example' : 'mine'); navigate('team'); },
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
    paid: <Paid app={app} />,
    situation: <Situation app={app} />,
    rescue: <Rescue app={app} />,
    rescueQuiz: <RescueQuiz app={app} />,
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
  const current = needsMember.includes(screen) && !member ? 'team' : screen === 'rescueQuiz' && !rescue.situation ? 'rescue' : screen;
  const isAuth = current === 'login' || current === 'culture' || current === 'paid';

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
