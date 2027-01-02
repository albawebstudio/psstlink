import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { createPsstlinkMcpServer } from '../mcp/create-server'
import { PSSTLINK_MCP_TRANSPORT_OPTIONS } from '../mcp/mcp-http-options'
import { headersFromEvent, toMcpWebRequest } from '../mcp/to-web-request'
import { getCloudflareEnv } from '../utils/secrets'

const MCP_CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers':
    'Content-Type, mcp-session-id, Last-Event-ID, mcp-protocol-version',
  'Access-Control-Expose-Headers': 'mcp-session-id, mcp-protocol-version',
}

function applyMcpCors(event: import('h3').H3Event): void {
  for (const [name, value] of Object.entries(MCP_CORS_HEADERS)) {
    setResponseHeader(event, name, value)
  }
}

export default defineEventHandler(async (event) => {
  applyMcpCors(event)

  const method = (event.req.method || 'GET').toUpperCase()

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: MCP_CORS_HEADERS })
  }

  if (method === 'GET') {
    const accept = headersFromEvent(event).get('accept') ?? ''
    if (!accept.includes('text/event-stream')) {
      return sendRedirect(event, '/connect', 302)
    }
  }

  const env = getCloudflareEnv(event)
  const publicOrigin = getRequestURL(event).origin

  const transport = new WebStandardStreamableHTTPServerTransport(
    PSSTLINK_MCP_TRANSPORT_OPTIONS,
  )

  const server = createPsstlinkMcpServer({ env, publicOrigin })

  event.node?.res?.on?.('close', () => {
    void transport.close()
    void server.close()
  })

  try {
    await server.connect(transport)
    const response = await transport.handleRequest(toMcpWebRequest(event))

    for (const [name, value] of Object.entries(MCP_CORS_HEADERS)) {
      response.headers.set(name, value)
    }

    return response
  } finally {
    await transport.close()
    await server.close()
  }
})