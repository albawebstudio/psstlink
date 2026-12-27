export default defineEventHandler((event) => {
  setHeader(
    event,
    'Cache-Control',
    'no-store, no-cache, must-revalidate, max-age=0',
  )
  setHeader(event, 'Referrer-Policy', 'no-referrer')
  setHeader(event, 'X-Content-Type-Options', 'nosniff')
})