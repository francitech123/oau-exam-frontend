# Xacador frontend (static, deploy on Vercel)
Before deploying, set in `assets/app.js` (or define before it loads):
- `XAC.API` = your Render API URL ending in `/api`
- `window.XAC_GOOGLE_CLIENT_ID` = your Google OAuth client ID (the Google button is hidden if empty). Add your Vercel domain under "Authorised JavaScript origins" in Google Cloud Console.

Student pages: `index` (landing), `auth` (email/password + Google, captures `?ref=`), `onboarding` (name, institution, level, faculty, department), `app` (level + course search, duplicate-code pop-up), `course` (topics, modes, rating, report), `practice`, `result`, `history`, `weak`, `leaderboard`, `support`, `settings` (password, invite link, delete account), `forgot`, `privacy`, `terms`.
Admin: `admin.html` (reports, support, question check, team, announcements).
Shared code: `assets/app.js`, `assets/render.js` (KaTeX + chemistry), `assets/nox.js` (Nox explain/chat), `assets/store.js` (30-day local history).
PWA: `manifest.webmanifest`, `sw.js`, `icons/`. Logo: `assets/logo.svg`, `assets/logo-mark.svg`.
Placeholders to replace: [CONTACT EMAIL] and [ADDRESS] in `privacy.html` and `terms.html`.
