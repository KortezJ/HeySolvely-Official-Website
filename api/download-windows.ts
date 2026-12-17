const defaultWindowsReleaseUrl =
  'https://github.com/KortezJ/HeySolvely-Desktop/releases/download/latest/HeySolvely-Setup.exe'

const noStoreHeaders = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
}

function upstreamUrl() {
  const configured = process.env.DESKTOP_RELEASE_URL?.trim()
  if (!configured) return defaultWindowsReleaseUrl

  try {
    const url = new URL(configured)
    if (url.hostname === 'github.com' && url.pathname.includes('/releases/latest/download/')) {
      url.pathname = url.pathname.replace('/releases/latest/download/', '/releases/download/latest/')
    }
    return url.toString()
  } catch {
    return configured
  }
}

export default {
  async fetch(request: Request) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method Not Allowed', {
        status: 405,
        headers: { ...noStoreHeaders, Allow: 'GET, HEAD' },
      })
    }

    try {
      const upstream = await fetch(upstreamUrl(), {
        redirect: 'follow',
        headers: { Accept: 'application/octet-stream' },
      })

      if (!upstream.ok || !upstream.body) {
        console.error('Windows download upstream failed with status', upstream.status)
        return new Response('The Windows download is temporarily unavailable.', {
          status: 502,
          headers: { ...noStoreHeaders, 'Content-Type': 'text/plain; charset=utf-8' },
        })
      }

      const headers = new Headers(noStoreHeaders)
      headers.set('Content-Type', 'application/octet-stream')
      headers.set('Content-Disposition', 'attachment; filename="HeySolvely-Setup.exe"')

      const contentLength = upstream.headers.get('Content-Length')
      if (contentLength) headers.set('Content-Length', contentLength)

      return new Response(request.method === 'HEAD' ? null : upstream.body, {
        status: 200,
        headers,
      })
    } catch (error) {
      console.error('Windows download proxy failed', error)
      return new Response('The Windows download is temporarily unavailable.', {
        status: 502,
        headers: { ...noStoreHeaders, 'Content-Type': 'text/plain; charset=utf-8' },
      })
    }
  },
}
