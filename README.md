# PsstLink

Psst… one link. One peek. No accounts, no drama.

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
pnpm wrangler d1 create psst   # D1 database name; binding id goes in wrangler files
pnpm db:migrate:local
```

Legacy `burnslip` / `slips` schema (pre-migration) lives under `migrations/legacy-burnslip/` for reference until that database is decommissioned.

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

## MCP connector (`/mcp`)

PsstLink exposes a [Model Context Protocol](https://modelcontextprotocol.io) server at **`/mcp`** (Streamable HTTP, stateless). Any assistant or IDE that supports a custom MCP / connector URL can create and open one-time secret links without pasting credentials into chat.

**Production URL:** `https://psstlink.com/mcp`

### Tools

| Tool | Purpose |
|------|---------|
| `create_secret_link` | Encrypt and store a secret; returns a one-time URL (key in `#fragment`) |
| `check_secret_link` | See if a link is still active, expiry, passphrase requirement |
| `open_secret_link` | Recipient retrieves the secret (destroys the server copy) |
| `generate_strong_password` | Random password for pairing with `create_secret_link` |

Resource **`secure-sharing-guide`** (`psstlink://docs/secure-sharing`) describes safe delivery (out-of-band passphrase, no secrets in email/Slack, etc.).

### Example: Claude Desktop / Cursor

Add a connector pointing at your deployment:

```json
{
  "mcpServers": {
    "psstlink": {
      "url": "https://psstlink.com/mcp"
    }
  }
}
```

Use **`pnpm dev:cf`** locally, then set `"url": "http://localhost:8788/mcp"` (Wrangler Pages dev port may vary).

### Example prompts

- “Help me send my accountant a password securely.”
- “Make a strong password for the new hire and send it as a one-time PsstLink.”
- “I need to get an API key from a client — what’s the safe way?”

The model should call `create_secret_link` (and optionally `generate_strong_password`) instead of echoing secrets in the conversation.

## Deploy

```bash
pnpm deploy:pages
pnpm wrangler pages secret put SERVER_PEPPER --project-name=burnslip
pnpm deploy:cleanup
```

Keep the Cleanup Worker’s D1 `database_id` identical to the Pages project binding.

### D1 / Pages deploy errors

- **Binding name must be `DB`** — Nitro routes use `event.context.cloudflare.env.DB`. A binding named after the D1 database (or anything other than `DB`) fails publish validation and breaks the API at runtime.
- **`database_id`** must be the UUID from `pnpm wrangler d1 list` for the **same Cloudflare account** as the Pages project.
- **“database … was not found” on Git deploy** — Assets upload, then Functions fail: the Pages project is almost always on a **different Cloudflare account** than where you ran `wrangler d1 create`. The D1 UUID is only valid in the account that owns it. Fix:
  1. In the dashboard (top-left account switcher), open **Workers & Pages → your Git-connected project** and note which account you’re in.
  2. Run `pnpm wrangler whoami` and `pnpm wrangler d1 list` locally — confirm the **`psst`** D1 database appears for **that same account**.
  3. If they differ, either reconnect the repo to a project under the account that has D1 (Cloudflare Pages project name is **`burnslip`** — domains include psstlink.com), or create a new D1 (`psst`) in the Git project’s account and update `database_id` in `wrangler.jsonc` + cleanup worker, then `pnpm db:migrate:remote`.
  4. **Verify CLI deploy works:** `pnpm deploy:pages`. If that succeeds but Git fails, it’s an account / project mismatch, not bad config.
- **CI (GitHub Actions, etc.):** set `CLOUDFLARE_ACCOUNT_ID` and an API token with **D1 Edit** + **Pages Edit** for that account.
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

## Content-Security-Policy

`nuxt-security` serves a nonce-based CSP from `security/content-security-policy.ts` (enabled in `nuxt.config.ts`). It allows **`'self'`**, **Google Fonts**, and **AdSense** hosts; blocks `object-src`, `script-src-attr`, and framing (`frame-ancestors 'none'`). COEP stays off so AdSense iframes work.

To test after deploy: browser devtools → Network → document response → `Content-Security-Policy`. If AdSense is blocked, check the console for violating URLs and add the host to the matching directive in `security/content-security-policy.ts`.

## Security notes

- Link keys live only in the URL `#fragment` (never sent to the server).
- Rows are **hard-deleted** on reveal, expiry, or failed passphrase lockout.
- No secrets, URL fragments, or passphrases are logged.

## Reporting issues

### Security vulnerabilities

**Do not open a public GitHub issue** for vulnerabilities in PsstLink (crypto, API, auth, data handling, or production `psstlink.com`). Public threads make it harder to fix things before others exploit them.

Instead:

1. **Preferred:** On the repo, use **Security → Report a vulnerability** ([GitHub private vulnerability reporting](https://github.com/albawebstudio/psstlink/security/advisories/new)) so maintainers can triage privately.
2. **Or** contact [Alba Web Studio](https://albawebstudio.com) with a subject line that mentions PsstLink security.

Include, when you can:

- What you found and the impact (who is affected, data or access at risk)
- Steps to reproduce on a current deploy or `main`
- Your environment (browser, `pnpm dev` vs `dev:cf`, etc.)
- Whether you need coordinated disclosure or a timeline

We aim to acknowledge reports within a few business days. Please do not include live secrets, production passphrases, or real user payloads — use redacted examples.

### Bugs, features, and questions

For non-security work — bugs, docs gaps, deploy pain, MCP behavior, or feature ideas — use a normal GitHub issue:

1. Search [existing issues](https://github.com/albawebstudio/psstlink/issues) so we can consolidate duplicates.
2. Open a [new issue](https://github.com/albawebstudio/psstlink/issues/new) with a clear title and:
   - **What happened** vs **what you expected**
   - Steps to reproduce (commands, routes, minimal payload if relevant — no real secrets)
   - Version or commit, Node/pnpm versions, and whether you used `pnpm dev` or `pnpm dev:cf`
3. For feature requests, describe the problem you are solving and any constraints (edge runtime, zero-account model, etc.).

Privacy or terms questions can also go through GitHub, or via Alba Web Studio as noted on the [privacy](https://psstlink.com/privacy) and [terms](https://psstlink.com/terms) pages.

## Color Scheme

| Color Name    | Preview                                                                   |
|---------------|---------------------------------------------------------------------------|
| Tangaroa     | ![#021b44](https://img.shields.io/badge/-021b44-021b44?style=flat-square) |
| Amber  | ![#fdc000](https://img.shields.io/badge/-fdc000-fdc000?style=flat-square) |
