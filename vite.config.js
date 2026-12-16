import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const RSS_URLS = [
  'https://www.pinterest.com/katrinakate33/feed.rss',
  'https://www.pinterest.com/katrinakate33/hyunjin.rss',
]

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'pinterest-rss-proxy',
      configureServer(server) {
        server.middlewares.use('/pinterest-rss', async (req, res) => {
          const headers = {
            'User-Agent':
              'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
            Accept:
              'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
            'Cache-Control': 'no-cache',
          }

          for (const url of RSS_URLS) {
            try {
              const response = await fetch(url, { headers, redirect: 'follow' })
              if (!response.ok) {
                console.log(`[RSS proxy] ${url} -> ${response.status}`)
                continue
              }
              const text = await response.text()
              if (!text.includes('<item>')) {
                console.log(`[RSS proxy] ${url} -> no <item>`)
                continue
              }
              console.log(`[RSS proxy] ${url} -> OK, ${text.length} bytes`)
              res.setHeader('Content-Type', 'application/xml; charset=utf-8')
              res.end(text)
              return
            } catch (err) {
              console.log(`[RSS proxy] ${url} -> error: ${err.message}`)
            }
          }

          res.statusCode = 404
          res.setHeader('Content-Type', 'text/plain; charset=utf-8')
          res.end('Pinterest returned 404 (all RSS URLs failed)')
        })
      },
    },
  ],
})