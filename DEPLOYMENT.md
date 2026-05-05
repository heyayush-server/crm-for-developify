# Lead CRM Production Deployment

This app should be deployed as one Node service because Express serves both the API and the CRM SPA from `public/`.

Recommended: use Render or Railway for the whole app. Do not use Netlify alone for production, because Netlify only hosts the static SPA and will not run `server/index.js` or the Google Sheets API routes.

## Render

1. Push this folder to a Git repository.
2. Create a Render **Web Service** from the repo.
3. Use these settings:
   - Runtime: `Node`
   - Build command: `npm install`
   - Start command: `npm start`
   - Health check path: `/healthz`
4. Add the environment variables below in Render.

## Railway

1. Create a Railway project from the repo.
2. Railway will detect Node automatically.
3. Set the start command to `npm start` if it is not detected.
4. Add the environment variables below.

## Required Environment Variables

Set these in the hosting provider. Do not commit real values to git.

```env
NODE_ENV=production
PORT=3001
PUBLIC_APP_URL=https://your-crm-domain.example.com
CORS_ORIGINS=https://your-crm-domain.example.com
SCRAPER_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
FORCE_HTTPS=true

JWT_SECRET=generate-a-long-random-secret
SCRAPER_API_KEY=use-the-same-key-configured-in-the-local-scraper

GOOGLE_SHEET_ID=your-google-sheet-id
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

Notes:

- `PUBLIC_APP_URL` is the deployed CRM URL, such as `https://my-developify-crm.onrender.com`.
- `CORS_ORIGINS` is for browser clients that call the CRM API. If the frontend is served by this same service, keep it as the same deployed CRM URL.
- `SCRAPER_ORIGINS` should include the local scraper UI origin if the scraper sends from browser code. Node/server-side scraper requests do not use CORS, but keeping this set helps local browser workflows.
- `GOOGLE_PRIVATE_KEY` must keep newline escapes as `\n` when pasted into most hosting dashboards.

## Connect The Local Scraper

In the scraper's **Global Settings** modal:

- CRM URL: `https://your-crm-domain.example.com`
- CRM API Key: the same value as `SCRAPER_API_KEY`

Then run a small test batch and confirm:

1. The scraper shows a successful "Send to CRM" result.
2. The deployed CRM `/healthz` endpoint returns `{ "ok": true }`.
3. The Google Sheet receives new rows in the `Leads` tab.
4. The assigned employee can see only their own leads after login.

## Security Checklist

- Use a long random `JWT_SECRET` and `SCRAPER_API_KEY`.
- Keep `FORCE_HTTPS=true` in production.
- Restrict `CORS_ORIGINS` and `SCRAPER_ORIGINS` to exact origins, not `*`.
- Share the Google Sheet only with the service account email.
- Hash all user passwords in the `Users` tab with bcrypt.
- Rotate `SCRAPER_API_KEY` if it is ever pasted into logs or chat.
