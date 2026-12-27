# PsstLink

Psst… here's a one-time link.

Zero-account secret sharing on the edge — [psstlink.com](https://psstlink.com).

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
pnpm wrangler d1 create burnslip   # internal D1 name; binding id goes in wrangler files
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

### D1 / Pages deploy errors

- **Binding name must be `DB`** — Nitro routes use `event.context.cloudflare.env.DB`. A binding named `burnslip` (or anything else) fails publish validation and breaks the API at runtime.
- **`database_id`** must be the UUID from `pnpm wrangler d1 list` for the **same Cloudflare account** as the Pages project.
- **CI (GitHub Actions, etc.):** set `CLOUDFLARE_ACCOUNT_ID` and an API token with **D1 Edit** + **Pages Edit** for that account. A token from another account causes *database was not found* even when the ID is correct locally.
- Do not put `remote: true` inside `d1_databases` in `wrangler.jsonc`; use `pnpm db:migrate:remote` for migrations.

## AdSense (optional)

Placeholders render until you set public env vars (build-time for Nuxt):

```bash
# .env
NUXT_PUBLIC_ADSENSE_CLIENT=ca-pub-xxxxxxxxxxxxxxxx
NUXT_PUBLIC_ADSENSE_SLOT_BANNER=1234567890   # horizontal (mobile / narrow)
NUXT_PUBLIC_ADSENSE_SLOT_SIDEBAR=0987654321    # vertical (desktop side rails)
```

Layout: sticky **160×600** rail on `lg+`, responsive banner on smaller screens. AdSense may require removing `noindex` from pages you want indexed — adjust `useSeoMeta` / `nuxt.config` when you go live with ads.

## Security notes

- Link keys live only in the URL `#fragment` (never sent to the server).
- Rows are **hard-deleted** on reveal, expiry, or failed passphrase lockout.
- No secrets, URL fragments, or passphrases are logged.