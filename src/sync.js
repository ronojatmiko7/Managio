// Account sync: the manager's own team, profile and settings live in Supabase so they can open Managio on any device.
// Sign-in is a one-tap email link. Row level security lets each signed-in user read and write only their own row.
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_KEY } from './beta.js';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  // Implicit flow so a link requested on a laptop can still be opened on a phone
  auth: { flowType: 'implicit', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'managio.auth.v1' },
});

const TABLE = 'managio_user_data';
const LOCAL_TS = 'managio.teamUpdatedAt.v1';

export const getLocalUpdatedAt = () => { try { return localStorage.getItem(LOCAL_TS); } catch { return null; } };
export const setLocalUpdatedAt = (iso = new Date().toISOString()) => { try { localStorage.setItem(LOCAL_TS, iso); } catch { /* storage optional */ } };

export async function sendSignInLink(email) {
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim().toLowerCase(),
    options: { emailRedirectTo: `${window.location.origin}/` },
  });
  if (error) throw error;
  try { localStorage.setItem('managio.linkSentAt.v1', new Date().toISOString()); } catch { /* storage optional */ }
}

export const linkWasSent = () => { try { return Boolean(localStorage.getItem('managio.linkSentAt.v1')); } catch { return false; } };

// Sign-in links from our own email template point at the app itself (…/?token_hash=…&type=email),
// so the address in the email is Managio's own domain. Verify the token here, then clean the URL.
export async function completeEmailLinkFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const tokenHash = params.get('token_hash');
  if (!tokenHash) return false;
  const type = params.get('type') || 'email';
  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
  window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.hash}`);
  return !error;
}

export async function pullUserData() {
  const { data, error } = await supabase.from(TABLE).select('team, profile, settings, updated_at').maybeSingle();
  if (error) throw error;
  return data; // null when this account has never synced
}

export async function pushUserData(userId, { team, profile, settings }) {
  const updated_at = getLocalUpdatedAt() ?? new Date().toISOString();
  const { error } = await supabase.from(TABLE).upsert({ user_id: userId, team, profile, settings, updated_at });
  if (error) throw error;
}

export async function signOut() {
  await supabase.auth.signOut();
}
