export const SECURE_SHARING_GUIDE_URI = 'psstlink://docs/secure-sharing'

export const SECURE_SHARING_GUIDE_MARKDOWN = `# PsstLink: share secrets safely

PsstLink is a zero-account, one-time secret link service. The server never sees your plaintext—the secret is encrypted in the browser (or via this MCP connector) before upload, and the decryption key lives only in the URL **fragment** (\`#...\`), which is not sent to servers in HTTP requests.

## When to use it

- Passwords for accountants, contractors, or new hires
- API keys, SSH keys, or recovery codes
- Anything you would otherwise paste into email, Slack, or chat

## How to send a secret (sender)

1. Put the secret in a **one-time link** with \`create_secret_link\` (or the PsstLink website).
2. Share the **full URL including the \`#\` part** through a separate channel from any optional passphrase (e.g. link in email, passphrase by phone or Signal).
3. Tell the recipient the link works **once**—after they open it, the copy on the server is destroyed.
4. Prefer a **short expiry** (1h–1d) unless they need longer to retrieve it.
5. For high-value secrets, set a **passphrase** and share it out-of-band.

## What not to do

- Do **not** put secrets directly in chat, tickets, or email body.
- Do **not** strip the \`#fragment\` when sharing—the link is useless without it.
- Do **not** reuse a one-time link URL after it has been opened.

## Receiving a secret (recipient)

1. Open the full URL in a browser, or use \`open_secret_link\` with the complete link.
2. Enter the passphrase if the sender set one.
3. Copy the secret into a password manager and discard the message.

## Collecting an API key from a client

Ask them to use PsstLink (or this connector) instead of emailing the key. They send you the one-time URL; you open it once and store the key in your secrets manager.

## Strong passwords

Use \`generate_strong_password\` when creating credentials for someone else, then send the password via \`create_secret_link\`—never return the password in the same chat thread you use for the link unless the user explicitly wants that.
`