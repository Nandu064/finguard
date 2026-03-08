export function GET() {
  const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://finguard.app'
  const body = `User-agent: *
Allow: /
Allow: /login
Allow: /register
Disallow: /dashboard/
Disallow: /portfolio/
Disallow: /risk/
Disallow: /settings/
Disallow: /watchlist/
Disallow: /api/

# Allow crawlers to index the landing page fully
User-agent: Googlebot
Allow: /
Disallow: /dashboard/
Disallow: /api/

Sitemap: ${APP_URL}/sitemap.xml`

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain',
      'Cache-Control': 'public, max-age=86400',
    },
  })
}
