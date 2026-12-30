import type { H3Event } from 'h3'
import { describe, expect, it } from 'vitest'
import { headersFromEvent, toMcpWebRequest } from '../server/mcp/to-web-request'

function mockEvent(overrides: {
  url: string
  method?: string
  headers: Record<string, string | string[]> | Headers
  body?: ReadableStream | null
}): H3Event {
  return {
    req: {
      method: overrides.method ?? 'GET',
      url: overrides.url,
      headers: overrides.headers,
      body: overrides.body ?? null,
    },
    url: new URL(overrides.url),
  } as unknown as H3Event
}

describe('headersFromEvent', () => {
  it('copies plain object headers into Headers', () => {
    const event = mockEvent({
      url: 'https://psstlink.com/mcp',
      headers: {
        accept: 'application/json, text/event-stream',
        'content-type': 'application/json',
      },
    })

    const headers = headersFromEvent(event)
    expect(headers.get('accept')).toBe('application/json, text/event-stream')
    expect(headers.get('content-type')).toBe('application/json')
  })

  it('preserves Web Headers when already standard', () => {
    const webHeaders = new Headers({ 'mcp-session-id': 'abc' })
    const event = mockEvent({
      url: 'https://psstlink.com/mcp',
      headers: webHeaders,
    })

    expect(headersFromEvent(event).get('mcp-session-id')).toBe('abc')
  })
})

describe('toMcpWebRequest', () => {
  it('produces a Request whose headers support .get()', () => {
    const event = mockEvent({
      url: 'https://psstlink.com/mcp',
      method: 'POST',
      headers: { accept: 'application/json, text/event-stream' },
    })

    const request = toMcpWebRequest(event)
    expect(request.headers.get('accept')).toBe(
      'application/json, text/event-stream',
    )
    expect(request.method).toBe('POST')
  })

  it('resolves relative req.url (Cloudflare Pages dev)', () => {
    const event = {
      req: {
        method: 'POST',
        url: '/mcp',
        headers: {
          host: 'localhost:8788',
          accept: 'application/json, text/event-stream',
        },
        body: null,
      },
    } as unknown as H3Event

    const request = toMcpWebRequest(event)
    expect(request.url).toBe('http://localhost:8788/mcp')
  })
})