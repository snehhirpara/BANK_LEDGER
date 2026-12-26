# Deploy BANK-LEDGER frontend to Vercel

1. In the Vercel project settings, set **Root Directory** to `Frontend` (if deploying from the full repository). If you upload this folder as its own repository, leave Root Directory as `.`.
2. Framework Preset: **Other**. Build Command: leave empty. Output Directory: `.`. Install Command: leave empty.
3. In `js/api.js`, replace `https://YOUR-BACKEND-DEPLOYMENT-URL/api` with your actual deployed backend URL ending in `/api`. Do not use `localhost` in a deployed frontend.
4. Deploy or redeploy. The root `/` serves `index.html` (login/register). `/dashboard` serves `dashboard.html`.
5. Configure backend CORS to allow this exact Vercel frontend origin, and configure secure cross-site cookies if your backend relies on cookies. This frontend also sends the JWT in the Authorization header.

The backend must be deployed separately and reachable over HTTPS. A static frontend deployment does not host the Express API.
