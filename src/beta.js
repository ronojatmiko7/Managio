// Beta program: founding-member registration + ratings/feedback → Supabase (insert-only).
// The publishable key is safe in the browser: row level security allows INSERT only, never SELECT.

export const APP_VERSION = 'beta-0.1';
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? 'https://bervlosjswfmqhxisikn.supabase.co';
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_KEY ?? 'sb_publishable_sBZ0HOHgnNFMzG7LU4A0rg_ns6Oumq9';

const K = { tester: 'managio.tester.v1', queue: 'managio.feedbackQueue.v1', asked: 'managio.asked.v1' };
const read = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage optional */ } };

// 62xxxxxxxxxx form (same rule as normalizeWa in access.js, kept here to avoid an import cycle)
const normalizeWa = (v) => { let d = String(v ?? '').replace(/\D/g, ''); if (d.startsWith('0')) d = `62${d.slice(1)}`; else if (d.startsWith('8')) d = `62${d}`; return d; };

// Where this browser first came from (e.g. 'ebook'), set by captureDeepLink in rescue.js
const readSrc = () => { try { return localStorage.getItem('managio.src.v1') || null; } catch { return null; } };

const randomId = () => (crypto.randomUUID ? crypto.randomUUID() : `t${Date.now()}${Math.random().toString(36).slice(2, 10)}`);

async function insert(table, row) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(row),
  });
  // 409 = already registered (same tester_id): treat as success
  if (!res.ok && res.status !== 409) throw new Error(`${table} ${res.status}`);
}

// ── Tester ───────────────────────────────────────────────
export const getTester = () => read(K.tester, null);
// Restores the profile on a new device after sign-in
export const saveTester = (t) => write(K.tester, t);
export const clearTester = () => { try { localStorage.removeItem(K.tester); } catch { /* storage optional */ } };

export async function registerTester({ name, email, jobTitle = '', whatsapp = '' }) {
  const tester = { id: randomId(), name: name.trim(), email: email.trim().toLowerCase(), jobTitle: jobTitle.trim(), whatsapp: normalizeWa(whatsapp), joinedAt: new Date().toISOString(), src: readSrc() };
  write(K.tester, tester);
  try {
    await insert('managio_beta_testers', { tester_id: tester.id, name: tester.name, email: tester.email, job_title: tester.jobTitle || null, whatsapp: tester.whatsapp || null, user_agent: navigator.userAgent.slice(0, 400) });
  } catch {
    queue({ table: 'managio_beta_testers', row: { tester_id: tester.id, name: tester.name, email: tester.email, job_title: tester.jobTitle || null, whatsapp: tester.whatsapp || null } });
  }
  return tester;
}

// ── Feedback (with an offline queue so nothing is lost) ──
function queue(item) { write(K.queue, [...read(K.queue, []), item].slice(-200)); }

export async function flushQueue() {
  const items = read(K.queue, []);
  if (!items.length) return;
  const left = [];
  for (const it of items) {
    try { await insert(it.table, it.row); } catch { left.push(it); }
  }
  write(K.queue, left);
}

export async function sendFeedback({ kind, rating, comment = '', topic, caseType, caseKey, outcome, testimonialConsent = false }) {
  const t = getTester();
  const row = {
    tester_id: t?.id ?? 'anonymous',
    tester_email: t?.email ?? null,
    kind, rating,
    comment: comment.trim().slice(0, 2000) || null,
    topic: topic ?? null,
    case_type: caseType ?? null,
    case_key: caseKey ?? null,
    outcome: outcome ?? null,
    testimonial_consent: Boolean(testimonialConsent),
    app_version: APP_VERSION,
    screen_width: window.innerWidth,
  };
  if (kind === 'nps') markNps();
  try { await insert('managio_feedback', row); } catch { queue({ table: 'managio_feedback', row }); }
}

// ── When to ask (each prompt at most once per case; NPS once a week) ──
export const wasAsked = (key) => Boolean(read(K.asked, {})[key]);
export const markAsked = (key) => write(K.asked, { ...read(K.asked, {}), [key]: new Date().toISOString() });
function markNps() { markAsked('nps-last'); }

export function npsDue(hasCase) {
  const t = getTester();
  if (!t || !hasCase) return false;
  const joined = Date.now() - new Date(t.joinedAt).getTime();
  if (joined < 864e5) return false; // not on day one
  const last = read(K.asked, {})['nps-last'];
  return !last || Date.now() - new Date(last).getTime() > 7 * 864e5;
}

// ── Pricing survey (once per tester, after the first outcome rating) ──
export const PRICING_KEY = 'pricing-survey';
export const outcomeRated = () => Object.keys(read(K.asked, {})).some((k) => k.startsWith('outcome-'));
export async function sendPricing({ payer, priceOption }) {
  const t = getTester();
  const row = {
    tester_id: t?.id ?? 'anonymous',
    tester_email: t?.email ?? null,
    payer,
    price_option: priceOption ?? null,
    app_version: APP_VERSION,
  };
  markAsked(PRICING_KEY);
  try { await insert('managio_pricing_survey', row); } catch { queue({ table: 'managio_pricing_survey', row }); }
}

// ── Events (activation funnel) ───────────────────────────
// Insert-only into managio_events; if offline or the table is missing the event waits in the queue (capped).
export function track(event, props = {}) {
  const t = getTester();
  const src = readSrc();
  const row = { tester_id: t?.id ?? 'anonymous', event, props: src ? { ...props, src } : props, app_version: APP_VERSION, screen_width: window.innerWidth };
  insert('managio_events', row).catch(() => queue({ table: 'managio_events', row }));
}
// True only the first time it is asked on this device
export function firstTime(key) {
  if (wasAsked(key)) return false;
  markAsked(key);
  return true;
}
