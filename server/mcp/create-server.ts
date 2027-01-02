import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod/v4-mini'
import {
  decryptSecretFromBurnResponse,
  derivePassphraseVerifier,
  encryptSecretForUpload,
  generateLinkKey,
} from '../../shared/crypto/client-crypto'
import type { PsstlinkEnv } from '../../types/cloudflare-env'
import { burnSecretRecord } from '../utils/burnSecretRecord'
import { createSecretRecord } from '../utils/createSecretRecord'
import { fetchSecretMeta } from '../utils/secretMeta'
import {
  DEFAULT_EXPIRATION,
  SECRET_EXPIRATION_SECONDS,
  type SecretExpirationPreset,
} from '../utils/secrets'
import { generateStrongPassword } from './generate-password'
import { buildPsstShareUrl, parsePsstLinkInput } from './psstlink-url'
import {
  SECURE_SHARING_GUIDE_MARKDOWN,
  SECURE_SHARING_GUIDE_URI,
} from './secure-sharing-guide'

export interface PsstlinkMcpDeps {
  env: PsstlinkEnv
  publicOrigin: string
}

const EXPIRATION_ENUM = Object.keys(
  SECRET_EXPIRATION_SECONDS,
) as readonly SecretExpirationPreset[]

const expirationSchema = z._default(z.enum(EXPIRATION_ENUM), DEFAULT_EXPIRATION)

function textResult(text: string) {
  return { content: [{ type: 'text' as const, text }] }
}

export function createPsstlinkMcpServer(deps: PsstlinkMcpDeps): McpServer {
  const server = new McpServer({
    name: 'psstlink',
    version: '1.0.0',
    title: 'PsstLink',
    description:
      'Create and open zero-account, one-time secret links. Use for passwords, API keys, and other sensitive text.',
  })

  server.registerResource(
    'secure-sharing-guide',
    SECURE_SHARING_GUIDE_URI,
    {
      title: 'Secure secret sharing with PsstLink',
      description:
        'Best practices for sending passwords, API keys, and one-time links safely.',
      mimeType: 'text/markdown',
    },
    async () => ({
      contents: [
        {
          uri: SECURE_SHARING_GUIDE_URI,
          mimeType: 'text/markdown',
          text: SECURE_SHARING_GUIDE_MARKDOWN,
        },
      ],
    }),
  )

  server.registerTool(
    'create_secret_link',
    {
      title: 'Create one-time secret link',
      description:
        'Encrypt a secret and store it as a single-use PsstLink URL. The decryption key is in the URL fragment (#...). Share the full URL with the recipient; use an optional passphrase for extra protection. Prefer this over pasting secrets into chat or email.',
      inputSchema: {
        secret: z
          .string()
          .check(z.minLength(1), z.maxLength(65536)),
        expiration: expirationSchema,
        passphrase: z.optional(z.string()),
      },
    },
    async ({ secret, expiration, passphrase }) => {
      const linkKey = generateLinkKey()
      const encrypted = await encryptSecretForUpload(
        secret,
        linkKey,
        passphrase || undefined,
      )

      const { id, expiresAt } = await createSecretRecord(deps.env, {
        ciphertext: encrypted.ciphertext,
        clientIv: encrypted.clientIv,
        kdfSalt: encrypted.kdfSalt,
        passphraseVerifier: encrypted.passphraseVerifier,
        expiration,
      })

      const url = buildPsstShareUrl(deps.publicOrigin, id, linkKey)
      const expiresLabel = new Date(expiresAt * 1000).toISOString()

      const lines = [
        'One-time secret link created.',
        '',
        `Link (share the entire URL, including #): ${url}`,
        `Expires (UTC): ${expiresLabel}`,
        passphrase
          ? 'Passphrase required: yes — share the passphrase on a different channel than the link.'
          : 'Passphrase required: no.',
        '',
        'Delivery tips:',
        '- Send the link via email or DM; do not paste the secret itself into chat.',
        '- The link works once; after it is opened, the server copy is deleted.',
        '- Read resource psstlink://docs/secure-sharing for full guidance.',
      ]

      return textResult(lines.join('\n'))
    },
  )

  server.registerTool(
    'check_secret_link',
    {
      title: 'Check secret link status',
      description:
        'See whether a PsstLink still exists, when it expires, and if a passphrase is required—without opening or destroying the secret.',
      inputSchema: {
        linkOrSecretId: z.string(),
      },
    },
    async ({ linkOrSecretId }) => {
      const parsed = parsePsstLinkInput(linkOrSecretId)
      if (!parsed) {
        return textResult('Could not parse link or secret id.')
      }

      const meta = await fetchSecretMeta(deps.env, parsed.secretId)
      if (!meta.ok) {
        const msg =
          meta.reason === 'expired'
            ? 'This link has expired and was removed.'
            : 'No active secret found for this link (already opened, expired, or invalid id).'
        return textResult(msg)
      }

      return textResult(
        [
          `Secret id: ${parsed.secretId}`,
          `Active: yes`,
          `Expires (UTC): ${new Date(meta.expiresAt * 1000).toISOString()}`,
          `Passphrase required: ${meta.requiresPassphrase ? 'yes' : 'no'}`,
        ].join('\n'),
      )
    },
  )

  server.registerTool(
    'open_secret_link',
    {
      title: 'Open one-time secret link',
      description:
        'Retrieve and permanently destroy a one-time secret. Requires the full URL (including #fragment) or secret id plus linkKey. This burns the link—only use when the user is the intended recipient.',
      inputSchema: {
        linkOrSecretId: z.string(),
        linkKey: z.optional(z.string()),
        passphrase: z.optional(z.string()),
      },
    },
    async ({ linkOrSecretId, linkKey, passphrase }) => {
      const parsed = parsePsstLinkInput(linkOrSecretId)
      if (!parsed) {
        return textResult('Could not parse link or secret id.')
      }

      const resolvedLinkKey = parsed.linkKey ?? linkKey
      if (!resolvedLinkKey) {
        return textResult(
          'Missing link key. Provide the full URL with #fragment or pass linkKey alongside the secret id.',
        )
      }

      let passphraseVerifier: string | undefined
      if (passphrase) {
        const meta = await fetchSecretMeta(deps.env, parsed.secretId)
        if (!meta.ok) {
          return textResult(
            meta.reason === 'expired'
              ? 'Link expired.'
              : 'Link not found or already opened.',
          )
        }
        passphraseVerifier = await derivePassphraseVerifier(
          resolvedLinkKey,
          passphrase,
          meta.kdfSalt,
        )
      }

      const burned = await burnSecretRecord(
        deps.env,
        parsed.secretId,
        passphraseVerifier,
      )

      if (!burned.ok) {
        const messages: Record<typeof burned.reason, string> = {
          not_found: 'Link not found or already opened.',
          expired: 'Link expired.',
          unauthorized:
            'Incorrect or missing passphrase (or too many failed attempts).',
          gone: 'Too many failed passphrase attempts; the link was destroyed.',
        }
        return textResult(messages[burned.reason])
      }

      try {
        const plaintext = await decryptSecretFromBurnResponse(
          burned.ciphertext,
          burned.clientIv,
          burned.kdfSalt,
          resolvedLinkKey,
          passphrase,
        )
        return textResult(
          [
            'Secret retrieved (link has been destroyed on the server).',
            '',
            plaintext,
          ].join('\n'),
        )
      } catch {
        return textResult(
          'Could not decrypt—wrong link key or passphrase. The server copy may already be destroyed.',
        )
      }
    },
  )

  server.registerTool(
    'generate_strong_password',
    {
      title: 'Generate strong password',
      description:
        'Create a cryptographically random password. Pair with create_secret_link to deliver it securely instead of posting the password in chat.',
      inputSchema: {
        length: z._default(
          z.int().check(z.minimum(12), z.maximum(128)),
          20,
        ),
        includeSymbols: z._default(z.boolean(), true),
      },
    },
    async ({ length, includeSymbols }) => {
      const password = generateStrongPassword({ length, includeSymbols })
      return textResult(
        [
          password,
          '',
          'Do not send this password in plain chat. Use create_secret_link to share it as a one-time URL.',
        ].join('\n'),
      )
    },
  )

  return server
}