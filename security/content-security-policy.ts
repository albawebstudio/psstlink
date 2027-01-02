import type { ModuleOptions } from 'nuxt-security'

type CspDirectives = NonNullable<
  NonNullable<ModuleOptions['headers']>['contentSecurityPolicy']
>

const GOOGLE_AD_SCRIPT_HOSTS = [
  'https://pagead2.googlesyndication.com',
  'https://www.googletagservices.com',
  'https://adservice.google.com',
  'https://www.google.com',
] as const

const GOOGLE_AD_FRAME_HOSTS = [
  'https://googleads.g.doubleclick.net',
  'https://tpc.googlesyndication.com',
  'https://*.googlesyndication.com',
  'https://*.doubleclick.net',
  'https://www.google.com',
] as const

const GOOGLE_AD_IMAGE_HOSTS = [
  'https://*.googlesyndication.com',
  'https://*.google.com',
  'https://*.gstatic.com',
  'https://*.doubleclick.net',
] as const

const GOOGLE_AD_CONNECT_HOSTS = [
  'https://pagead2.googlesyndication.com',
  'https://*.googlesyndication.com',
  'https://*.google.com',
  'https://*.doubleclick.net',
  'https://*.adtrafficquality.google',
] as const

const BUY_ME_COFFEE_SCRIPT_HOSTS = [
  'https://cdnjs.buymeacoffee.com',
] as const

const BUY_ME_COFFEE_FRAME_HOSTS = [
  'https://www.buymeacoffee.com',
  'https://buymeacoffee.com',
] as const

const BUY_ME_COFFEE_IMAGE_HOSTS = [
  'https://cdn.buymeacoffee.com',
  'https://cdnjs.buymeacoffee.com',
] as const

const BUY_ME_COFFEE_CONNECT_HOSTS = [
  'https://www.buymeacoffee.com',
  'https://buymeacoffee.com',
] as const

/**
 * CSP for PsstLink: strict baseline + Google Fonts + AdSense (nonce-based Nuxt scripts).
 * @see https://nuxt-security.vercel.app/headers/csp
 * @see https://support.google.com/adsense/answer/10956970
 */
export function createContentSecurityPolicy(
  isDev: boolean,
): CspDirectives | false {
  const connectSrc: string[] = [
    "'self'",
    ...GOOGLE_AD_CONNECT_HOSTS,
    ...BUY_ME_COFFEE_CONNECT_HOSTS,
  ]

  if (isDev) {
    connectSrc.push(
      'ws:',
      'wss:',
      'http://localhost:*',
      'https://localhost:*',
      'http://127.0.0.1:*',
      'https://127.0.0.1:*',
    )
  }

  const directives: CspDirectives = {
    'default-src': ["'self'"],
    'base-uri': ["'self'"],
    'object-src': ["'none'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
    'manifest-src': ["'self'"],
    'worker-src': ["'self'", 'blob:'],
    'script-src-attr': ["'none'"],
    'script-src': [
      "'self'",
      "'nonce-{{nonce}}'",
      "'strict-dynamic'",
      ...GOOGLE_AD_SCRIPT_HOSTS,
      ...BUY_ME_COFFEE_SCRIPT_HOSTS,
    ],
    'style-src': [
      "'self'",
      "'unsafe-inline'",
      'https://fonts.googleapis.com',
    ],
    'font-src': ["'self'", 'https://fonts.gstatic.com', 'data:'],
    'img-src': [
      "'self'",
      'data:',
      'blob:',
      ...GOOGLE_AD_IMAGE_HOSTS,
      ...BUY_ME_COFFEE_IMAGE_HOSTS,
    ],
    'connect-src': connectSrc,
    'frame-src': [
      "'self'",
      ...GOOGLE_AD_FRAME_HOSTS,
      ...BUY_ME_COFFEE_FRAME_HOSTS,
    ],
  }

  if (!isDev) {
    directives['upgrade-insecure-requests'] = true
  }

  return directives
}