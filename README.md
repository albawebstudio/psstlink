# BurnSlip

Drop a secret. Share the slip. Poof.

One-time, zero-account secret sharing on the edge — [burnslip.com](https://burnslip.com).

## Stack

- **Nuxt 4** (Vue 3, Nitro `cloudflare-pages` preset)
- **Tailwind CSS 4**
- **Cloudflare Pages** + **D1**
- **Scheduled Worker** (`workers/cleanup-expired`) for TTL cleanup every 5 minutes

## Local setup

```bash
pnpm install
cp .dev.vars.example .dev.vars   # set SERVER_PEPPER to 64+ hex chars (256-bit)
```

Create D1 and update `database_id` in `wrangler.jsonc` and `workers/cleanup-expired/wrangler.cleanup.jsonc`:

```bash
pnpm wrangler d1 create burnslip
pnpm db:migrate:local
```

### Development

- **`pnpm dev`** — Nuxt dev (API needs Cloudflare bindings; use `dev:cf` for full stack)
- **`pnpm dev:cf`** — Production-like Pages dev with D1 + secrets from `.dev.vars`

Generate a pepper:

```bash
openssl rand -hex 32
```

## Tests

```bash
pnpm test
```

## Deploy

```bash
pnpm deploy:pages
pnpm wrangler pages secret put SERVER_PEPPER
pnpm deploy:cleanup
```

Keep the Cleanup Worker’s D1 `database_id` identical to the Pages project binding.

## AdSense (optional)

Placeholders render until you set public env vars (build-time for Nuxt):

```bash
# .env
NUXT_PUBLIC_ADSENSE_CLIENT=ca-pub-xxxxxxxxxxxxxxxx
NUXT_PUBLIC_ADSENSE_SLOT_BANNER=1234567890   # horizontal (mobile / narrow)
NUXT_PUBLIC_ADSENSE_SLOT_SIDEBAR=0987654321    # vertical (desktop side rails)
```

Layout: sticky **160×600** rails on `lg+`, responsive banners above and below main content on smaller screens. AdSense may require removing `noindex` from pages you want indexed — adjust `useSeoMeta` / `nuxt.config` when you go live with ads.

## Security notes

- Link keys live only in the URL `#fragment` (never sent to the server).
- Slip rows are **hard-deleted** on reveal, expiry, or failed passphrase lockout.
- No slip bodies, fragments, or passphrases are logged.