# Deployment Guide — Vercel + Render + MongoDB Atlas

## 1. Architecture

```
client/   React + Vite SPA        -> Vercel (static hosting, CDN)
server/   Express + Socket.IO API -> Render (web service)
          MongoDB                 -> MongoDB Atlas (managed cluster)
          File/image storage      -> Cloudinary
```

The client talks to the server over HTTPS (`VITE_API_URL`) and WebSocket
(`VITE_SOCKET_URL`), both pointing at the Render service's public URL. The
server connects to Atlas via `MONGO_URL` and to Cloudinary via its API
credentials. There is no server-side session store — auth is stateless JWT
(Bearer token stored client-side), so the API can run as a single Render
instance without sticky sessions.

## 2. Prerequisites

- A GitHub repo containing this project, pushed and up to date.
- Accounts: [Vercel](https://vercel.com), [Render](https://render.com),
  [MongoDB Atlas](https://www.mongodb.com/cloud/atlas), [Cloudinary](https://cloudinary.com).
- A Google Cloud OAuth 2.0 Client ID (Google Cloud Console → APIs & Services →
  Credentials) for Google sign-in.

## 3. MongoDB Atlas Setup

1. Create a free (or paid) cluster.
2. Database Access → add a database user with a strong password.
3. Network Access → add `0.0.0.0/0` (or Render's static outbound IPs, if
   you've enabled that add-on) so Render can reach the cluster.
4. Get the connection string (Connect → Drivers) — this is `MONGO_URL`.
   Format: `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<db>?retryWrites=true&w=majority`

## 4. Backend — Render

This repo includes `render.yaml` at the root, so you can deploy via a
[Render Blueprint](https://render.com/docs/blueprint-spec) or configure a
web service manually:

- **Root directory**: `server`
- **Build command**: `npm install`
- **Start command**: `npm start`
- **Health check path**: `/health`

### Environment variables (Render dashboard → Environment)

| Key | Value |
|---|---|
| `NODE_ENV` | `production` |
| `MONGO_URL` | Atlas connection string (§3) |
| `JWT_SECRET` | long random string (e.g. `openssl rand -hex 32`) |
| `CLIENT_URL` | your Vercel production URL, e.g. `https://dataviz.vercel.app` |
| `CORS_ORIGIN` | same as `CLIENT_URL` |
| `GOOGLE_CLIENT_ID` | from Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | from Google Cloud Console |
| `GOOGLE_CALLBACK_URL` | `https://<your-render-service>.onrender.com/auth/google/callback` |
| `CLOUDINARY_CLOUD_NAME` | from Cloudinary dashboard |
| `CLOUDINARY_API_KEY` | from Cloudinary dashboard |
| `CLOUDINARY_API_SECRET` | from Cloudinary dashboard |

Do not set `PORT` — Render injects it automatically and the app already
reads `process.env.PORT`.

After deploying, add the exact `https://<service>.onrender.com/auth/google/callback`
URL to the Google Cloud Console OAuth client's **Authorized redirect URIs**.

## 5. Frontend — Vercel

Import the GitHub repo into Vercel with:

- **Root directory**: `client`
- **Framework preset**: Vite
- **Build command**: `npm run build`
- **Output directory**: `dist`

`client/vercel.json` (already in the repo) adds a catch-all rewrite to
`index.html` so client-side routes (React Router) survive a hard refresh.

### Environment variables (Vercel dashboard → Settings → Environment Variables)

| Key | Value |
|---|---|
| `VITE_API_URL` | your Render service URL, e.g. `https://dataviz-server.onrender.com` |
| `VITE_SOCKET_URL` | same as `VITE_API_URL` |

These are inlined at **build time** — redeploy after changing them.

## 6. Post-deploy checklist

- [ ] `GET https://<render-service>/health` returns `{"status":"ok"}`
- [ ] Register/login with email+password
- [ ] "Continue with Google" completes and redirects back to the app logged in
- [ ] Create a workspace, upload a dataset, create a chart/dashboard
- [ ] Open the same dashboard in two browser sessions — edits and chat sync live (Socket.IO)
- [ ] Refresh a deep route (e.g. `/dashboard/<id>`) — no 404 (Vercel rewrite working)
- [ ] Check browser console for CORS or mixed-content errors

## 7. Troubleshooting

| Symptom | Likely cause |
|---|---|
| CORS error in browser console | `CLIENT_URL`/`CORS_ORIGIN` on Render doesn't exactly match the Vercel URL (scheme + host, no trailing slash) |
| Socket.IO stuck reconnecting | `VITE_SOCKET_URL` wrong, or Render service cold-started/asleep (free tier) |
| Google login redirects to localhost | `GOOGLE_CALLBACK_URL` / `CLIENT_URL` env vars not set on Render — code falls back to `http://localhost:...` |
| 500s only on Render, works locally | Missing env var — check Render logs for `undefined` credentials (Cloudinary config throws on startup if any Cloudinary var is missing) |
| Atlas connection refused | Network Access allowlist in Atlas doesn't include Render's IPs |
| Uploads fail | `uploads/tmp` not writable — Render's filesystem is ephemeral but writable at runtime; this should work as-is |

## 8. Rollback

- **Vercel**: Deployments tab → pick a previous deployment → "Promote to
  Production" (instant, no rebuild).
- **Render**: Service → Events/Deploys tab → pick a previous successful
  deploy → "Rollback".
- **Database**: Atlas takes continuous backups on paid tiers; on the free
  tier there's no automated backup — export collections manually before
  risky migrations.
