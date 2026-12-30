import type { WebStandardStreamableHTTPServerTransportOptions } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'

/**
 * Stateless Streamable HTTP for Cloudflare/Nitro: JSON responses complete before
 * the handler returns, so we can tear down the per-request transport safely.
 * (Default SSE mode returns an open stream; closing the transport in `finally`
 * would end it before the MCP server writes initialize/tool results.)
 */
export const PSSTLINK_MCP_TRANSPORT_OPTIONS: WebStandardStreamableHTTPServerTransportOptions =
  {
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  }