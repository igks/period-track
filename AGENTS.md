# period-track

React 18 + Vite (plain JS, no TypeScript) single-page app. Firebase Auth + Firestore backend, deployed to Firebase Hosting.

## Entry point

`index.html` → `src/main.jsx` → `src/App.jsx` (react-router-dom routes: `/`, `/detail`, `/login`). State: zustand stores in `src/states/`. Firebase clients: `src/services/fb.js`.

## Required local setup (do not skip)

`firebaseConfig.js` at the repo root is **gitignored** and not committed. `src/services/fb.js:4` imports it as `../../firebaseConfig`. Create it before running anything:

```js
export const firebaseConfig = {
  apiKey: "...",
  authDomain: "...",
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "...",
};
```

`firestore.rules` is also gitignored and referenced by `firebase.json`; create it locally if deploying Firestore rule changes.

## Commands

- `npm run dev` — start Vite dev server (HMR)
- `npm run build` — Vite build → `dist/` (no typecheck step; plain JS)
- `npm run preview` — serve `dist/` locally
- `npm run lint` — ESLint v9 flat config (`eslint.config.js`)

There is **no test script and no test framework** installed. There is **no formatter** (no Prettier) and **no typecheck** (no `tsc`).

## Firebase / deploy

`firebase.json` hosts `dist/` with a SPA rewrite to `/index.html`. Firestore rules file: `firestore.rules` (gitignored, local only). Indexes: `firestore.indexes.json` (empty). Deploy hosting with `firebase deploy` (requires Firebase CLI + auth).

## Notes

- Bootstrap CSS imported globally in `src/main.jsx:1`; reactstrap used in components.
- ESLint ignores `dist`; react/prop-types and jsx-no-target-blank are off.
- `node_modules`, `dist`, `*.local`, `.firebaserc`, `firestore.rules`, `firebaseConfig.js` are gitignored.
