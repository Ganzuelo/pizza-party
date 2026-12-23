import { neon } from '@neondatabase/serverless'
import { readFile } from 'node:fs/promises'

if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL in .env.local')
const sql = neon(process.env.DATABASE_URL)
const schema = await readFile(new URL('../server/schema.sql', import.meta.url), 'utf8')
await sql.transaction(schema.split(';').filter(s => s.trim()).map(s => sql.query(s)))
console.log('Pizza Party leaderboard ready')
