# GitHub and Vercel deployment

## GitHub

Use short-lived milestone branches and pull requests. CI runs on every pull request and on pushes to `main` with Node.js 24:

- `npm ci`
- `npm run check`
- `npm run assets:check`
- `npm run test:e2e` in a separate Chromium browser-smoke job

Failed browser runs upload the Playwright report for seven days. A green build does not replace the owner visual gate for cockpit, Memphis, locker, Airbus, or reward milestones.

## Vercel

Import `otto-agent007/CockpitEscapeRoom` into Vercel and use:

```text
Framework preset: Vite
Install command: npm install
Build command: npm run build
Output directory: dist
Node.js: 24.x
```

Every pull request should receive a preview deployment. Use that URL for owner visual approval and the approximately 375, 768, and 1440 CSS pixel checks relevant to the change.

## What is not deployed

`.vercelignore` excludes Blender sources, caches, preview renders, test reports, and source asset files. The 184 referenced arcade PNGs have byte-identical deployable copies under `runtime-art/arcade/`; the build emits their existing URLs from that included directory because `art-source/` is excluded from Vercel uploads. Production GLBs belong in `public/models` only after local validation.

## Environment variables

Gameplay requires no secrets. Only the optional, owner-approved flight log uses server credentials. `BLENDER_BIN` is a local development variable and must not be configured in Vercel.

### Optional private flight log

1. Connect a **private** Vercel Blob store to this project's production environment only. The default connection adds BLOB_STORE_ID and authenticates with OIDC; a BLOB_READ_WRITE_TOKEN binding also works. Never expose the token or password via a VITE_ variable.
2. Set FLIGHT_LOG_PASSWORD in production to a unique random password of at least 24 ASCII characters from a password manager. Save it there. Redeploy after configuring the bindings.
3. Confirm an unauthenticated GET to /api/flight-log returns 401, then open it with HTTP Basic username captain and that password. A 503 indicates missing configuration, preview, or unavailable storage. Only sign in on a trusted device and close the private browser session to sign out.
4. On captainskey.vercel.app, opt in on the entry screen, start a game and refresh the report. Uncheck on the next entry screen to stop future reporting. Clearing the preference captain:share-play-stats also disables future reporting after reload. Do not clear game saves. GPC and Do Not Track suppress collection.

The server only accepts an allowlist of fields from the two production game origins. Each page run uses a fresh random ID. The private file captain/v1.json retains up to 500 snapshots, hides rows older than 30 days from the report, and deletes them on the next write. The file has no automatic expiry, so if play stops, old rows stay in private storage until the next write or until you delete the file in the Vercel dashboard. No save, answer, IP, device ID or raw user-agent field is included. Hosting infrastructure still processes request metadata. Sessions are not unique people. A resumed save is counted separately and does not establish a repeat visitor.

This is a low-volume family game. Reports are untrusted and same-origin checks do not prevent fabricated requests by non-browser clients. The game saves on stage changes, retries, hints, load errors and when the page is hidden, not on a timer. Each save is one Blob Advanced Operation (more if concurrent saves retry); the Hobby plan includes 2,000 a month and blocks Blob for 30 days if exceeded. Monitor function and Blob usage, apply platform rate limits before wider distribution, and rotate the password and redeploy if exposed. To disable collection remove FLIGHT_LOG_PASSWORD and redeploy. Check with npm test -- src/flightLog.test.ts tools/flight-log; both also run in npm run check.
