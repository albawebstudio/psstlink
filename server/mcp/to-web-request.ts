import type { H3Event } from 'h3'

function isWebHeaders(headers: unknown): headers is Headers {
  return (
    typeof headers === 'object' &&
    headers !== null &&
    typeof (headers as Headers).get === 'function'
  )
}

/** Copy Nitro/srvx request headers into a real `Headers` instance. */
export function headersFromEvent(event: H3Event): Headers {
  const headers = new Headers()
  const raw = event.req.headers

  if (isWebHeaders(raw)) {
    raw.forEach((value, key) => {
      headers.append(key, value)
    })
    return headers
  }

  if (raw && typeof raw === 'object') {
    for (const [key, value] of Object.entries(
      raw as Record<string, string | string[] | undefined>,
    )) {
      if (value === undefined) continue
      if (Array.isArray(value)) {
        for (const part of value) headers.append(key, part)
      } else {
        headers.set(key, value)
      }
    }
  }

  return headers
}

/** Absolute request URL for Web `Request` (Cloudflare often sets `req.url` to a path only). */
export function resolveRequestHref(event: H3Event): string {
  const eventUrl = (event as H3Event & { url?: URL }).url
  if (eventUrl instanceof URL) {
    return eventUrl.href
  }

  const reqUrl = event.req.url ?? '/'
  if (reqUrl.startsWith('http://') || reqUrl.startsWith('https://')) {
    return new URL(reqUrl).href
  }

  const headers = headersFromEvent(event)
  const host = headers.get('x-forwarded-host') ?? headers.get('host')
  if (!host) {
    throw new Error('Cannot resolve request URL: missing Host header')
  }

  const forwardedProto = headers.get('x-forwarded-proto')
  const proto =
    forwardedProto?.split(',')[0]?.trim() ||
    (host.includes('localhost') || host.startsWith('127.0.0.1')
      ? 'http'
      : 'https')

  return new URL(reqUrl, `${proto}://${host}`).href
}

/**
 * MCP's transport expects a web-standard `Request` (`headers.get`, etc.).
 * On Cloudflare Pages, `event.req` may use a non-standard headers object.
 */
export function toMcpWebRequest(event: H3Event): Request {
  const url = resolveRequestHref(event)
  const method = (event.req.method || 'GET').toUpperCase()
  const headers = headersFromEvent(event)

  if (
    method === 'GET' ||
    method === 'HEAD' ||
    method === 'OPTIONS' ||
    method === 'DELETE'
  ) {
    return new Request(url, { method, headers })
  }

  const body = event.req.body
  if (body === null || body === undefined) {
    return new Request(url, { method, headers })
  }

  return new Request(url, {
    method,
    headers,
    body,
    duplex: 'half',
  } as RequestInit)
}