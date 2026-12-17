// Who may use Managio beyond the first free case: the owner, the beta's Founding Members, and Scalev buyers.
// The answer comes from managio_access_status() in Supabase: a Founding Member is recognised by this browser's
// tester id, a buyer by the email they are signed in with. The last answer is cached so the app works offline.
import { supabase } from './sync.js';

const KEY = 'managio.access.v1';
const NONE = { access: false, kind: null };

export const getCachedAccess = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? NONE; } catch { return NONE; } };

export async function fetchAccess(testerId) {
  const { data, error } = await supabase.rpc('managio_access_status', { p_tester_id: testerId ?? null });
  if (error || !data) return getCachedAccess();
  const result = { access: Boolean(data.access), kind: data.kind ?? null };
  try { localStorage.setItem(KEY, JSON.stringify(result)); } catch { /* storage optional */ }
  return result;
}

export const clearAccess = () => { try { localStorage.removeItem(KEY); } catch { /* storage optional */ } };

// WhatsApp numbers are stored as 62xxxxxxxxxx
export function normalizeWa(input) {
  let d = String(input ?? '').replace(/\D/g, '');
  if (d.startsWith('0')) d = `62${d.slice(1)}`;
  else if (d.startsWith('8')) d = `62${d}`;
  return d;
}
export const validWa = (input) => /^62\d{8,13}$/.test(normalizeWa(input));
