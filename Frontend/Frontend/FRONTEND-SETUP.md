# Bank Ledger frontend

This folder replaces the frontend files only. The backend was not modified.

## Run locally
1. Start MongoDB/backend using the existing Backend instructions (`npm run dev` in `Backend`).
2. Serve this folder with VS Code Live Server or another static HTTP server. Open `index.html` through the server, not as a `file://` URL.
3. The frontend expects the API at `http://localhost:3000/api` by default.

## API contracts used by this frontend
- `POST /auth/register` body: `{ name, email, password }`; expects `{ token, user }`.
- `POST /auth/login` body: `{ email, password }`; expects `{ token, user }`.
- `POST /accounts/` creates an account; no request body is required by the current controller.
- `GET /accounts/` expects `{ accounts: [...] }`.
- `GET /accounts/balance/:accountId` expects `{ accountId, balance }`.
- `POST /transactions/` body: `{ fromAccount, toAccount, amount, idempotencykey }`.

## Deployment
Set `window.BANK_LEDGER_API_URL` to your deployed backend API base (including `/api`) before `js/api.js` is loaded, or update the default API_BASE value in `js/api.js`. Configure backend CORS and cookie settings for the deployed frontend origin.

## Backend limitations discovered in the supplied ZIP (not fixable in frontend)
1. `Backend/src/routes/auth.routes.js` registers the logout controller on `POST /login` a second time instead of `POST /logout`. The frontend clears its local token on logout, but server-side JWT blacklist logout will not run until the backend route is corrected.
2. No GET ledger-history endpoint exists in the supplied backend routes/controllers. The dashboard explicitly indicates this instead of calling a made-up API.
3. `account.model.js` calculates balance using `$TYPE`, but the schema field is `type`. Correct the backend aggregation to `$type`; otherwise the balance API may report incorrect values.
4. The transaction controller expects `idempotencykey` (lowercase k); the frontend sends that exact field to match the current backend.
5. The current transfer controller does not verify that `fromAccount` belongs to the authenticated user. This is a backend security issue and must be fixed before real deployment/use with real funds.

Do not put `.env`, database credentials, JWT secrets, or mail credentials in the frontend. Frontend code is public after deployment.
