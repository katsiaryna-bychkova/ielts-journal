import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'pinterest-rss-proxy',
      configureServer(server) {
        server.middlewares.use('/pinterest-rss', async (req, res) => {
          try {
            const response = await fetch(
              'https://www.pinterest.com/katrinakate33/hyunjin.rss',
              {
                headers: {
                  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
                  'Accept': 'application/rss+xml, application/xml, text/xml, */*',
                },
              }
            )

            if (!response.ok) {
              res.statusCode = response.status
              res.end(`Pinterest returned ${response.status}`)
              return
            }

            const text = await response.text()
            res.setHeader('Content-Type', 'application/xml; charset=utf-8')
            res.end(text)
          } catch (err) {
            res.statusCode = 500
            res.setHeader('Content-Type', 'text/plain; charset=utf-8')
            res.end('Failed to fetch RSS: ' + err.message)
          }
        })
      },
    },
  ],
})