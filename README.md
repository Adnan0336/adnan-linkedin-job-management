# Adnan Linkedin and Job Management (Vercel Ready)

## Deploy in 3 steps
1. Unzip this folder and push it to a new GitHub repo (or drag-and-drop / import via Vercel CLI).
2. In **Vercel → Add New Project**, import the repo (Framework Preset: **Other**, no build command needed).
3. In **Vercel → Project Settings → Environment Variables**, add:
   - `LINKEDIN_CLIENT_ID` (from your LinkedIn Developer App)
   - `LINKEDIN_CLIENT_SECRET` (from your LinkedIn Developer App)
   - `LINKEDIN_REDIRECT_URI` = `https://<your-vercel-domain>/api/auth/linkedin/callback`

Then in your **LinkedIn Developer App → Auth**, add that same exact redirect URL (`https://<your-vercel-domain>/api/auth/linkedin/callback`) and redeploy on Vercel.

## Endpoints included
- `GET /api/auth/linkedin` — starts live LinkedIn OAuth 2.0 sign-in
- `GET /api/auth/linkedin/callback` — completes OAuth and stores token in `httpOnly` cookie
- `POST /api/linkedin/post` — publishes an approved post draft (`{ "text": "..." }`)
