/// <reference types="@cloudflare/workers-types" />

export interface BurnslipEnv {
  DB: D1Database
  SERVER_PEPPER: string
}

declare module 'h3' {
  interface H3EventContext {
    cloudflare?: {
      env: BurnslipEnv
      context: ExecutionContext
    }
  }
}

export {}