# Blume Petals — storefront (blume-web)

Customer-facing website for Blume Petals (https://blumepetals.com), a flower shop. Customers browse products and occasions, design a custom bouquet in the builder, manage a cart and place orders. The site is bilingual (Arabic / English, via `next-intl`).

This app has no database of its own. All data comes from the Laravel backend at `NEXT_PUBLIC_API_URL`. Related repos:

- **blume-admin**: the staff dashboard
- **Laravel backend**: the API at https://api.blumepetals.com

## Stack

- Next.js 16 (App Router) + React 19, TypeScript, Tailwind CSS 4
- `next-auth` v5 for Apple sign-in; Google sign-in via `@react-oauth/google`
- Firebase Cloud Messaging for push notifications
- Google Gemini (`@google/genai`) for bouquet image generation in `/builder`

> Next.js 16 differs from older versions in its APIs and conventions (`proxy.ts` replaces `middleware.ts`, for example). Read the guides in `node_modules/next/dist/docs/` before changing framework-level code. See `AGENTS.md`.

## Requirements

- **Node.js 20.x** (pinned in `package.json` `engines`)
- npm (a `package-lock.json` is committed; use `npm ci`)

## Setup

```bash
npm ci
cp .env.example .env.local   # then fill in the values
npm run dev
```

`npm run dev` serves on **https://localhost:3000** with a self-signed certificate (`--experimental-https`; the certificate is generated into `certificates/`, which is git-ignored). HTTPS is required because the auth cookies are `Secure` / `SameSite=None`.

Local development talks to whatever API `NEXT_PUBLIC_API_URL` points at. If that is production, every action (orders, cart, account changes) is real.

## Environment variables

Every variable is listed with a comment in [`.env.example`](.env.example). In short:

| Variable | Required | Notes |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | **Yes** | Laravel API origin, no trailing `/api`. |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | **Yes** | Missing → `GoogleAuthProvider` throws and **no page renders**. |
| `AUTH_SECRET` | **Yes** | next-auth encryption key (`npx auth secret`). Read implicitly by next-auth. |
| `APP_URL` | Production | Public origin for redirects. Without it, redirects behind Passenger can point at `localhost`. |
| `AUTH_URL` / `AUTH_TRUST_HOST` | Production | One of them must be set behind a proxy, or next-auth throws `UntrustedHost`. |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical/SEO origin; defaults to `https://blumepetals.com`. |
| `AUTH_APPLE_ID`, `AUTH_APPLE_SECRET` | For Apple sign-in | The secret is a signed JWT that expires after at most 6 months; regenerate it before then. |
| `NEXT_PUBLIC_FIREBASE_*` (7) | For push | The app runs without them; notifications don't. |
| `GEMINI_API_KEY` | For `/builder` previews | Server-only (read at runtime by `app/api/builder/generate/route.ts`). Never prefix it with `NEXT_PUBLIC_`. |
| `BUILDER_DAILY_GENERATION_LIMIT` | No | Bouquet previews per user per UTC day; defaults to 10. |

`NEXT_PUBLIC_*` variables are inlined at **build time**. Set them before `npm run build`, and rebuild after changing one.

The Firebase config is also hardcoded in `public/firebase-messaging-sw.js` (the service worker can't read env vars). If you change Firebase projects, update both places.

> **Gemini:** the browser never calls Gemini. `/builder` posts template and flower ids to `/api/builder/generate`, which requires a signed-in user, looks the images up in the catalog, applies the daily limit (429 when exceeded) and calls Gemini with `GEMINI_API_KEY`. The limit is kept in the Node process's memory: it resets on restart, and each app process counts separately. A shared, persistent quota (and the mobile app) needs a Laravel endpoint.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server (HTTPS, port 3000) |
| `npm run build` | Production build into `.next/` |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run check:messages` | Checks that `messages/ar.json` and `messages/en.json` have the same keys and that every key used in code exists. Run it after editing translations. |

## Deployment (cPanel / Phusion Passenger)

Production runs as a Node.js app under **Phusion Passenger** on cPanel, behind **Cloudflare**.

1. In cPanel → **Setup Node.js App**, create (or open) the application: Node **20.x**, mode **Production**, application root = this repo's checkout, application URL = `blumepetals.com`.
2. Add every variable from `.env.example` under the app's **Environment variables** (or in a `.env.production` / `.env.local` file in the application root; it must never be committed).
3. From the app's virtual-env shell (the `source …/activate` command cPanel shows):
   ```bash
   git pull
   npm ci
   npm run build
   ```
4. Restart the app (the **Restart** button, or `touch tmp/restart.txt` in the application root).

> **TODO (needs hosting access to confirm):** the **startup file** configured in cPanel, and whether the build runs on the server or is uploaded. Record both here once confirmed.

Production gotchas:

- **Host rate limiting.** Bursts of requests get a host-level 403 whose error page (`/403.shtml`) is handed to the app. `proxy.ts` handles `/NNN.shtml` specially. Keep `prefetch={false}` on `<Link>`s rendered in lists and grids, or prefetching triggers the limit.
- **Proxy and Host header.** Behind Passenger, `request.url` may be `localhost`. That's why `APP_URL` and `AUTH_URL`/`AUTH_TRUST_HOST` are needed.
- **API rate limit.** The API limits requests per IP, and all of the site's requests reach it from this server. Uncached requests send the visitor's IP in `X-Forwarded-For` (`lib/client-ip.ts`); it only counts once the API trusts this server as a proxy. Public content goes through `getPublic` (`lib/public-api.ts`), which caches it for all visitors and must not carry the visitor's token or IP.
- **Images.** `next.config.ts` only allows remote images from `api.blumepetals.com`. Add new hosts there.
