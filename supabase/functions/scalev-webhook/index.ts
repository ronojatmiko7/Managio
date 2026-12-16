// Scalev → Managio: grants lifetime access when a Managio order is paid.
// Scalev docs: "Sell one-time software with Scalev" (dev.scalev.com).
//  - Every request is signed: Base64 HMAC-SHA256 of the raw body in X-Scalev-Hmac-Sha256.
//  - order.created carries the buyer email (data.customer.email) and data.orderlines[].variant_unique_id.
//  - payment.received fires when data.payment_status becomes "paid" (and again at "settled"); it has no orderlines.
//  - Events can arrive twice or out of order, so both are stored and access is granted once both facts are known.
// Secrets (Supabase → Edge Functions → Secrets):
//  SCALEV_WEBHOOK_SECRET   the signing secret Scalev shows for this webhook
//  MANAGIO_VARIANT_IDS     comma-separated variant_unique_id values of the Managio product (other products are ignored)
//  MANAGIO_APP_URL         optional, defaults to https://managio-eight.vercel.app
import { createClient } from 'jsr:@supabase/supabase-js@2';

const SECRET = Deno.env.get('SCALEV_WEBHOOK_SECRET') ?? '';
const VARIANTS = (Deno.env.get('MANAGIO_VARIANT_IDS') ?? '').split(',').map((s) => s.trim()).filter(Boolean);
const APP_URL = (Deno.env.get('MANAGIO_APP_URL') ?? 'https://managio-eight.vercel.app').replace(/\/$/, '');
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const auth = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { auth: { persistSession: false } });

async function validSignature(raw: Uint8Array, received: string | null) {
  if (!SECRET || !received) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const expected = new Uint8Array(await crypto.subtle.sign('HMAC', key, raw));
  let got: Uint8Array;
  try { got = Uint8Array.from(atob(received.trim()), (c) => c.charCodeAt(0)); } catch { return false; }
  if (got.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < got.length; i++) diff |= got[i] ^ expected[i];
  return diff === 0;
}

const emailOf = (d: any) => {
  const e = d?.customer?.email ?? d?.destination_address?.email ?? d?.email ?? null;
  return typeof e === 'string' && e.includes('@') ? e.trim().toLowerCase() : null;
};

async function upsertOrder(orderId: string, patch: Record<string, unknown>) {
  const { data: existing } = await db.from('managio_scalev_orders').select('*').eq('scalev_order_id', orderId).maybeSingle();
  const row = { ...(existing ?? { scalev_order_id: orderId }), ...patch, updated_at: new Date().toISOString() };
  // never lose what an earlier event already told us
  if (existing?.email && !patch.email) row.email = existing.email;
  if (existing?.paid_at) row.paid_at = existing.paid_at;
  if (existing?.variant_ids?.length && !(patch.variant_ids as string[] | undefined)?.length) row.variant_ids = existing.variant_ids;
  const { error } = await db.from('managio_scalev_orders').upsert(row);
  if (error) throw error;
  return row;
}

// Grants access once the order is paid, has an email, and is for the Managio product
async function maybeGrant(order: any) {
  if (!order.paid_at || !order.email || order.access_granted_at) return 'waiting';
  if (!VARIANTS.length) return 'skipped: MANAGIO_VARIANT_IDS not set';
  if (!(order.variant_ids ?? []).some((v: string) => VARIANTS.includes(v))) return 'skipped: not a Managio product';
  const { error: e1 } = await db.from('managio_access')
    .upsert({ email: order.email, kind: 'paid', scalev_order_id: order.scalev_order_id, note: 'Scalev' }, { onConflict: 'email', ignoreDuplicates: true });
  if (e1) throw e1;
  const { error: e2 } = await db.from('managio_scalev_orders').update({ access_granted_at: new Date().toISOString() }).eq('scalev_order_id', order.scalev_order_id);
  if (e2) throw e2;
  // Sign-in link to the purchase email; failure here must not undo the access
  const { error: e3 } = await auth.auth.signInWithOtp({ email: order.email, options: { emailRedirectTo: `${APP_URL}/`, shouldCreateUser: true } });
  return e3 ? `granted; sign-in email failed: ${e3.message}` : 'granted';
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('ok', { status: 200 });
  const raw = new Uint8Array(await req.arrayBuffer());
  if (!(await validSignature(raw, req.headers.get('X-Scalev-Hmac-Sha256')))) return new Response('invalid signature', { status: 401 });

  let event: any;
  try { event = JSON.parse(new TextDecoder().decode(raw)); } catch { return new Response('bad json', { status: 400 }); }
  const orderId = event?.data?.id != null ? String(event.data.id) : null;
  if (!event?.unique_id || !event?.event) return new Response('missing fields', { status: 400 });

  const { error: inboxError } = await db.from('managio_scalev_events')
    .insert({ event_unique_id: String(event.unique_id), event_name: event.event, scalev_order_id: orderId, payload: event });
  if (inboxError) {
    if (inboxError.code === '23505') return new Response(null, { status: 204 }); // already received
    return new Response('storage error', { status: 503 });
  }

  try {
    let result = 'ignored';
    if (orderId && event.event === 'order.created') {
      const variants = (event.data.orderlines ?? []).map((l: any) => l?.variant_unique_id).filter(Boolean);
      const order = await upsertOrder(orderId, { email: emailOf(event.data), variant_ids: variants });
      result = await maybeGrant(order);
    } else if (orderId && event.event === 'payment.received') {
      const status = String(event.data.payment_status ?? '');
      const paid = status === 'paid' || status === 'settled';
      const order = await upsertOrder(orderId, { email: emailOf(event.data), payment_status: status, ...(paid ? { paid_at: new Date().toISOString() } : {}) });
      result = paid ? await maybeGrant(order) : `payment status ${status}`;
    }
    await db.from('managio_scalev_events').update({ processed_at: new Date().toISOString(), error: result.startsWith('granted') || result === 'waiting' || result === 'ignored' ? (result.includes('failed') ? result : null) : result })
      .eq('event_unique_id', String(event.unique_id));
    return new Response(null, { status: 204 });
  } catch (err) {
    // Let Scalev retry: remove the inbox row so the retry is processed again
    await db.from('managio_scalev_events').delete().eq('event_unique_id', String(event.unique_id));
    return new Response(`processing error: ${(err as Error).message}`, { status: 503 });
  }
});
