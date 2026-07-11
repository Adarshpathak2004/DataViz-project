# DataViz — Production Readiness Summary

Status as of 2026-07-10. Covers the final hardening pass: sharing, performance,
error handling, unit tests, and a full end-to-end regression across
light/dark theme and desktop/mobile viewports.

## What was done this pass

- **Public share links** for dashboards (read-only, token-based, revocable) —
  backend route + `SharedDashboardPage` on the client.
- **Fixed duplicate dataset fetches** when multiple charts on one dashboard
  reference the same dataset — datasets are now fetched once and shared.
- **Top-level `ErrorBoundary`** so a render error in one part of the app
  shows a fallback UI instead of a blank white screen.
- **Unit tests** (Vitest) for the app's pure logic: chart data
  aggregation/filtering/sorting + CSV export (`chartData.test.js`), dataset
  column statistics (`datasetStats.test.js`), role hierarchy
  (`roles.test.js`), and the backend-response normalizer
  (`normalize.test.js`). 25 tests, all passing — run with `npm test` from
  `client/`.
- **Chat duplicate-render hardening** — `ChatPanel.jsx` now dedupes incoming
  socket messages by `_id`, matching the pattern already used for datasets
  and annotations (Socket.IO's `io.to(room).emit(...)` delivers to the
  sender's own socket too, so any listener without a dedupe guard is a
  latent duplicate-render risk on reconnect).
- **Fixed a toast/panel click-blocking bug**: the global `Toaster` was
  positioned `top-right`, the same corner where `ChatPanel`'s (and other
  right-side panels') close button lives. A lingering success toast could
  sit on top of the close button and eat clicks for its ~4s lifetime.
  Moved to `bottom-right` (`client/src/App.jsx`).
- **Full regression pass** against a production build (`vite build` +
  `vite preview`, not the dev server) via Playwright, covering: landing →
  register → create workspace → upload dataset → preview dataset → create
  dashboard → add chart → workspace chat → pin annotation → version history →
  enable sharing → edit profile → toggle dark mode → resize to mobile
  (375×800) and check the landing page, dashboard home, and sidebar. Zero
  console errors, zero page errors, dark mode and mobile layouts render
  cleanly.

## Known gaps / recommended follow-ups

- **No git history for this project.** The repository at the tracked root
  has zero commits, and `client/` and `server/` are currently untracked.
  Before deploying, get the codebase into version control with a real
  initial commit — there's no rollback path otherwise.
- **No production start script on the server.** `server/package.json` only
  defines `dev` (`nodemon server.js`). Add a `start` script
  (`node server.js`) for process managers / hosting platforms that expect
  one; `nodemon` is a dev-only dependency and shouldn't run in production.
- **No server-side automated tests.** Only the client has a test suite
  (Vitest, pure logic). Consider at least route-level integration tests for
  auth, workspace membership, and sharing token validation before scaling
  the team.
- **CORS allowlist** in `server/server.js` allows any `http://localhost:*`
  origin unconditionally — fine for development, but confirm this doesn't
  ship as-is to production (it currently isn't gated behind
  `NODE_ENV`).

## Deployment notes

### Server (`server/`)
- Entry point: `server.js` (ESM, ` "type": "module"`). Boots Express +
  Socket.IO together via `initializeSocket(app)` and listens on
  `process.env.PORT` (defaults to 5000).
- Required environment variables (see `server/.env` for current dev
  values): `MONGO_URL`, `JWT_SECRET`, `CLIENT_ID`, `CLIENT_SECRET` (Google
  OAuth), `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`,
  `CLOUDINARY_API_SECRET`, `CLIENT_URL`. `CORS_ORIGIN` is also read by the
  CORS middleware but isn't currently set — add it for any non-localhost
  frontend origin in production.
- File uploads (datasets, avatars) are staged briefly on local disk under
  `server/uploads/tmp` via Multer, then pushed to Cloudinary and the local
  temp file is deleted immediately after. The app doesn't rely on
  persistent local disk storage, so it's compatible with ephemeral
  filesystems (containers, most PaaS) — just ensure the process has write
  access to create `uploads/tmp` on first upload.
- Run: `npm install && node server.js` (after adding a `start` script, per
  above).

### Client (`client/`)
- Build: `npm install && npm run build` → static output in `client/dist/`,
  served by any static host / CDN, or `vite preview` for a local smoke
  test of the production build.
- Required environment variables at build time: `VITE_API_URL`,
  `VITE_SOCKET_URL` (see `client/.env.example`) — must point at the
  deployed server's HTTP and Socket.IO origins respectively.
- Run tests: `npm test` (Vitest, 25 tests, pure-logic only — no browser/DOM
  tests are wired into CI yet; the Playwright regression used for this pass
  was run manually, not as part of an automated pipeline).
