import campaign from '../src/campaign.json' with { type: 'json' }
import profiles from '../src/difficulty.json' with { type: 'json' }
import { fullGame, routes } from '../src/boards.js'

async function readRun(req) {
  if (req.body !== undefined) return req.body
  let raw = ''
  req.setEncoding('utf8')
  for await (const chunk of req) {
    raw += chunk
    if (raw.length > 1024) return null
  }
  return JSON.parse(raw)
}

export function leaderboard(query) {
  return async (req, res) => {
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')
    function send(status, data) {
      res.statusCode = status
      res.end(JSON.stringify(data))
    }

    const params = new URL(req.url, 'http://game').searchParams
    const difficulty = params.get('difficulty')
    let route = params.get('route') ?? fullGame
    if (!Object.hasOwn(profiles, difficulty)) return send(400, { error: 'Invalid difficulty' })
    if (!routes.includes(route)) return send(400, { error: 'Invalid route' })
    if (!['GET', 'POST'].includes(req.method)) {
      res.setHeader('Allow', 'GET, POST')
      return send(405, { error: 'Unsupported method' })
    }

    try {
      if (req.method === 'POST') {
        if (req.headers['content-type']?.split(';')[0] !== 'application/json')
          return send(415, { error: 'Expected JSON' })
        const { id, name, ms, slices, campaignId } = await readRun(req).catch(() => null) ?? {}
        if (!routes.includes(campaignId) || typeof id !== 'string' ||
            !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(id) ||
            typeof name !== 'string' || !/^[\p{L}\p{N}][\p{L}\p{N} _.-]{0,15}$/u.test(name) ||
            !Number.isInteger(ms) || ms < 1000 || ms > 2147483647 ||
            !Number.isInteger(slices) || slices < 0 || slices > (campaignId === fullGame ? campaign.length * 32 : 0))
          return send(400, { error: 'Invalid run' })
        route = campaignId
        await query(`INSERT INTO pizza_runs (route,difficulty,run_id,nickname,elapsed_ms,slices)
          VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (run_id) DO NOTHING`,
          [route, difficulty, id, name, ms, slices])
      }
      const rows = await query(`SELECT nickname AS name, elapsed_ms AS ms, slices FROM pizza_runs
        WHERE route=$1 AND difficulty=$2
        ORDER BY elapsed_ms, slices DESC, posted_at, run_id LIMIT 10`, [route, difficulty])
      send(200, rows)
    } catch {
      send(503, { error: 'Leaderboard unavailable' })
    }
  }
}
