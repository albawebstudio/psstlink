export interface Env {
  DB: D1Database
}

export default {
  async scheduled(
    _controller: ScheduledController,
    env: Env,
    _ctx: ExecutionContext,
  ): Promise<void> {
    const now = Math.floor(Date.now() / 1000)
    const result = await env.DB.prepare(
      'DELETE FROM secrets WHERE expires_at <= ?1',
    )
      .bind(now)
      .run()

    const count = result.meta?.changes ?? 0
    console.log(`Purged ${count} expired secret(s)`)
  },
}