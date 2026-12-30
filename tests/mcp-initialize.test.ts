import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { describe, expect, it } from 'vitest'
import { createPsstlinkMcpServer } from '../server/mcp/create-server'
import { PSSTLINK_MCP_TRANSPORT_OPTIONS } from '../server/mcp/mcp-http-options'
import type { PsstlinkEnv } from '../types/cloudflare-env'

const INIT_BODY = JSON.stringify({
  jsonrpc: '2.0',
  id: 1,
  method: 'initialize',
  params: {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: { name: 'vitest', version: '1.0' },
  },
})

const MCP_ACCEPT = 'application/json, text/event-stream'

async function runInitialize(): Promise<Response> {
  const transport = new WebStandardStreamableHTTPServerTransport(
    PSSTLINK_MCP_TRANSPORT_OPTIONS,
  )
  const server = createPsstlinkMcpServer({
    env: {} as PsstlinkEnv,
    publicOrigin: 'https://psstlink.com',
  })

  try {
    await server.connect(transport)
    return await transport.handleRequest(
      new Request('https://psstlink.com/mcp', {
        method: 'POST',
        headers: {
          Accept: MCP_ACCEPT,
          'Content-Type': 'application/json',
        },
        body: INIT_BODY,
      }),
    )
  } finally {
    await transport.close()
    await server.close()
  }
}

describe('MCP initialize (stateless JSON)', () => {
  it('returns a JSON initialize result before transport teardown', async () => {
    const response = await runInitialize()

    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('application/json')

    const payload = (await response.json()) as {
      result?: { serverInfo?: { name?: string } }
    }
    expect(payload.result?.serverInfo?.name).toBe('psstlink')
  })
})