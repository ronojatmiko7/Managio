# Managio — local prototype

React + Vite version of Managio (formerly LeaderLens v2). Beta signups, ratings and each manager's synced team live in Supabase; Scalev and push notifications come later.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:5173 (it opens automatically).

- `http://localhost:5173/#/` — the app (Masuk → Gaya komunikasi → Tim → …)
- `http://localhost:5173/#/landing` — the landing page: pick a situation, see an example opening line, then sign up. The chosen situation is kept in `managio.lpSituation.v1`, so after signup the app opens on question 2 of 5

On a laptop, the buttons at the bottom right switch between the two. The app follows your system light/dark setting.

To test on your phone over the same Wi-Fi: `npm run dev -- --host`, then open the Network URL it prints.

## Where things live

| File | What it holds |
| --- | --- |
| `src/styles.css` | Design tokens (colors, type, radius) for light and dark |
| `src/data.js` | Mock team, the 7-tap quiz, script and plan templates |
| `src/App.jsx` | Screen state and navigation |
| `src/screens/` | Onboarding, Team, Case (paywall → quiz → result → live), Follow-up, Landing |
| `src/components/Icons.jsx` | Duotone icon set |
| `src/components/FocusRail.jsx` | Indigo Focus Rail, the signature element for one meaningful message per screen |

## Painkiller flow (Dec 2026)

New managers land on one question, "Apa masalah terbesar anggota tim Anda saat ini?", then four taps (standar, keahlian, sikap, karakter) and go straight to the script. No team member has to be created first, and the communication-style screen no longer sits between signup and the first script (it stays in Akun).

- `src/rescue.js` holds the six situations, the four questions, the extra questions and the translation of the answers into the 7-answer shape that `engine.js` already understands. Scripts, plan and Poin Kunci are unchanged.
- When the standard was never discussed (answer "Belum paham"), `engine.js` uses the `unclear` template: explain the standard first, then judge willingness or skill.
- `src/screens/Rescue.jsx` has the screens and the fit check ("Apakah Anda merasa ini solusi yang tepat?"). "Hampir" or "Belum" lets the manager correct an answer, then up to two extra questions (one at a time), then a WhatsApp summary to Rono. The summary never contains a team member's name.
- Situation tips and extra-answer notes in `rescue.js` are drafts for Rono to review.
- Events go to `managio_events` (`docs/sql/managio_events.sql`, run once). `first_script_generated` is the activation metric. Every fit check answer is logged, so the share of "belum" shows whether the script library is failing.

## Ebook integration (Dec 2026)

Managio is the app version of the book *Buku Panduan Lengkap Mengelola Karyawan Bermasalah*. Every case chapter in the book links straight to its case here, so the reader skips the "find the chapter, then find the script" lookups.

- **Deep links:** `/?kasus=<key>&src=ebook`. `captureDeepLink()` in `src/rescue.js` runs before the first render: it stores the situation (same key as the landing page, `managio.lpSituation.v1`) and the first-touch source (`managio.src.v1`), logs `deep_link_opened`, then removes both parameters from the address bar. A signed-in tester lands on question 2; a new visitor signs up first and then lands on question 2 (`startAfterSignup`). An unknown key shows the normal first question.
- **Keys:** `gen-z-aturan` (Bab 3), `senior-menolak-perubahan` (Bab 4), `toxic-star` (Bab 5), `tidak-disiplin` (Bab 6), `tidak-jujur` (Bab 7), `kinerja-rendah` (Bab 8), `konflik-dua-orang` (Bab 9), `sering-mengeluh` (Bab 11), `muka-dua` (Bab 12). The raw situation ids also work.
- **Six new situations** in `SITUATIONS`: `genz`, `senior`, `toxic`, `complain`, `mismatch`, `dishonest`. Existing ones gained their chapter: `late` (Bab 6), `below` and `drop` (Bab 8), `conflict` (Bab 9).
- **Result screen:** under Catatan tambahan, a "Dari buku" note shows that chapter's Lampiran script word for word plus the chapter reference, and situations with `hrd: true` add the HRD notice. The generated script stays as it was.
- **Suspected dishonesty (Bab 7)** is an investigation: no four taps, no DISC styling, the `investigate` template in `engine.js` (book script, always "Anda"), no extra questions in the fit check (a script that does not fit goes to Rono on WhatsApp).
- **Source tracking:** every event carries `props.src` once a browser arrived through a tagged link, and the tester profile keeps `src`. Ebook activation in the SQL editor:

```sql
select count(distinct tester_id) filter (where event = 'deep_link_opened') opened,
       count(distinct tester_id) filter (where event = 'signup') signed_up,
       count(distinct tester_id) filter (where event = 'first_script_generated') first_script
from managio_events where props->>'src' = 'ebook';
```

Note: `deep_link_opened` fires before signup, so it is logged with `tester_id = 'anonymous'`; count signups and first scripts per tester.

## Product principles

**The one rule:** a feature earns its place only if it makes the manager's next action easier. Never add a step to the manager's problem. Replace a step that already exists, or better, remove one.

1. **Easy to start.** Useful guidance in under three minutes.
2. **Easy to apply.** Every output answers three questions: what should I understand, what should I say, what should I do next.
3. **Easy to continue.** The manager always knows when and how to follow up. The manager picks every date in the plan; the app never schedules on their behalf. Steps without a date show up on the team page as "Atur jadwal".

The app can weigh several causes behind the scenes. The manager sees one likely situation, one script and one plan of three steps.

**Safeguards that stay, however simple the product gets:**
- The app describes the situation, never the person: the section is called "Gambaran situasi", labels read like "Mampu bekerja, tetapi motivasinya perlu dibangun", and status chips describe performance ("Kinerja turun").
- Indonesian copy is written the way Indonesian managers talk: complete sentences joined with connectors. Everyday office English stays (feedback, perform, resign, e-wallet); niche jargon is translated.
- No disciplinary step from a single quick diagnosis. The SP guide appears only after a firm conversation has not worked, and always routes through HRD.
- A completed conversation does not count as a solved problem. Follow-up asks whether the person actually improved.

## Design system 2.0 (Quiet Confidence)

Tokens live in `:root` in `src/styles.css`, with a matching dark-mode block that follows the phone's setting.

- **Color:** indigo `#5B5BD6` is the brand. Green, amber and red only ever mean status.
- **Type:** 36 / 28 / 20 / 15 / 13 / 12 (display, h1, h2, body, small, label), in rem so it follows the phone's text size. Inputs stay at 16px so iOS does not zoom.
- **Radius:** 999px for chips, status, avatars and round icon buttons. 12px buttons and inputs, 16px cards, 20px hero panels, 8px small icon tiles.
- **Spacing:** 4px base. Card padding 20px.
- **Rules:** one H1 per screen, no cards inside cards, lists of people sit in one grouped container, the Focus Rail appears only for a meaningful message, Live Mode stays dark.

## Beta offer (fixed decision)

Beta testers are Founding Members: every Managio feature, including future ones, **gratis selamanya**. Keep this wording consistent on the landing page, onboarding, sidebar and account screen. Copy rewrites must not change it to "selama program beta".

## Account sync (team data across devices)

- Signup goes straight into the app. In the background Managio emails a sign-in link (Supabase Auth, implicit flow, so a link requested on a laptop also works on a phone).
- Until the link is clicked, the team lives in this browser only and the dashboard shows a "Simpan tim Anda ke akun" banner.
- After sign-in, `src/sync.js` keeps the team, profile and communication style in `managio_user_data` (one row per user). On sign-in the newer copy wins (account vs this browser); after that every change is saved about a second later.
- Row level security: a signed-in user can only read and write their own row; anonymous visitors have no access. Verified with a rollback test on 12 Dec 2026.
- Returning users on a new device use "Sudah pernah daftar? Masuk dengan email" on the sign-in screen.

**Supabase settings needed before testers can sign in (dashboard, one-time):**
1. Authentication → SMTP Settings: connect your own email sender (e.g. Resend, Brevo). The built-in sender only delivers to your own Supabase team and 2 emails per hour.
2. Authentication → URL Configuration: set Site URL to the live app URL and add it (plus `http://localhost:5173`) to Redirect URLs.
3. Authentication → Email Templates → Magic Link: optional Indonesian wording.

## Sign-in email template

`docs/email/magic-link.html` is pasted into Supabase → Authentication → Email Templates → Magic Link (subject: "Tautan masuk ke akun Anda").
The Supabase project is shared with LeaderLens, so the template has two branches: requests from Managio (matched on the redirect address) get the Managio email, everything else gets a neutral LeaderLens email.
The Managio link points at the app itself (`/?token_hash=…&type=email`), and `completeEmailLinkFromUrl()` in `src/sync.js` verifies it. When the app moves to managio.performa.co.id, the address is already in the template's list.

## Testimonials

The feedback form has an opt-in checkbox (unchecked by default): the tester agrees that their name, jabatan and perusahaan can appear with their review on the landing page. It is stored as `managio_feedback.testimonial_consent`. To list usable testimonials in the Supabase SQL editor:

```sql
select f.created_at, t.name, t.job_title, t.company, f.rating, f.comment
from managio_feedback f
join managio_beta_testers t on t.tester_id = f.tester_id
where f.testimonial_consent and f.comment is not null
order by f.rating desc, f.created_at desc;
## Pricing survey

Founding Members see a one-time card right after their first outcome rating (testers who rated an outcome before this feature see it once on the dashboard). Two taps: who would pay (self / company / none) and which option feels reasonable (Rp29k, 49k or 99k per month; one-time Rp299k or 499k). Answers go to `managio_pricing_survey` (insert-only). Summary in the SQL editor:

```sql
select payer, price_option, count(*) from managio_pricing_survey group by 1, 2 order by 1, 3 desc;
```

## Install on Android

Managio is an installable web app on Android (Chrome): `public/manifest.webmanifest`, icons (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`) and a small service worker (`public/sw.js`, network first with an offline fallback, registered in production builds only). When Chrome offers installation, the dashboard shows a dismissible "Pasang Managio di ponsel" card and Akun shows "Pasang di ponsel". Other platforms never see the button.
