# Managio — local prototype

React + Vite version of the Managio prototype (formerly LeaderLens v2). All data is mock data; Supabase, Scalev and push notifications come in the real build.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:5173 (it opens automatically).

- `http://localhost:5173/#/` — the app (Masuk → Gaya komunikasi → Tim → …)
- `http://localhost:5173/#/landing` — the landing page with the free quiz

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
