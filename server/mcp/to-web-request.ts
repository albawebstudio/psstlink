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

/**
 * MCP's transport expects a web-standard `Request` (`headers.get`, etc.).
 * On Cloudflare Pages, `event.req` may use a non-standard headers object.
 */
export function toMcpWebRequest(event: H3Event): Request {
  const url = (event.url ?? new URL(event.req.url)).href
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