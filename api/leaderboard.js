import { neon } from '@neondatabase/serverless'
import { leaderboard } from '../server/board.js'

export function neonBoard(url) {
  return leaderboard((statement, params) => neon(url).query(statement, params))
}

export default neonBoard(process.env.DATABASE_URL)
