import { neonBoard } from './api/leaderboard.js'
import { leaderboard } from './server/board.js'
import { defineConfig, loadEnv } from 'vite'
import { readFileSync } from 'node:fs'
const lan = { host: '0.0.0.0', port: 5186 }
async function mountBoard(server) {
  const { DATABASE_URL } = loadEnv(server.config.mode, process.cwd(), 'DATABASE_URL')
  if (!DATABASE_URL && server.config.command === 'serve' && server.config.mode === 'development') {
    const { PGlite } = await import('@electric-sql/pglite')
    const db = new PGlite()
    await db.exec(readFileSync('server/schema.sql', 'utf8'))
    const local = leaderboard(async (sql, params) => (await db.query(sql, params)).rows)
    server.middlewares.use('/api/leaderboard', (req, res) => {
      res.setHeader('X-Board-Mode', 'temporary')
      return local(req, res)
    })
    server.httpServer?.once('close', () => db.close())
    return
  }
  server.middlewares.use('/api/leaderboard', neonBoard(DATABASE_URL))
}
export default defineConfig({
  base: './',
  server: lan,
  preview: lan,
  build: { modulePreload: false, assetsDir: 'bundle' },
  plugins: [
    { name: 'leaderboard', configureServer: mountBoard, configurePreviewServer: mountBoard },
    {
      name: 'local-font',
      transformIndexHtml: {
        order: 'pre',
        handler(html) {
          const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || 'pizza-party-zpln.vercel.app'
          return html
            .replaceAll('__GAME_URL__', 'https://' + host + '/')
            .replace('/*FONT*/', readFileSync('assets/lilita.woff2').toString('base64'))
            .replace('<!--OFL-->', () => '<!--\n' + readFileSync('assets/OFL.txt', 'utf8') + '\n-->')
        },
      },
    },
  ],
})
