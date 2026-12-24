import assert from 'node:assert/strict'
import { PGlite } from '@electric-sql/pglite'
import { readFile } from 'node:fs/promises'
import { Readable } from 'node:stream'
import { leaderboard } from '../server/board.js'
import { fullGame, bossRoute } from '../src/boards.js'
import campaign from '../src/campaign.json' with { type: 'json' }

const db = new PGlite()
await db.exec(await readFile('server/schema.sql', 'utf8'))
const handle = leaderboard(async (sql, params) => (await db.query(sql, params)).rows)
async function request(body, difficulty = 'normal', expected = 200, route) {
  const req = Readable.from(body ? [JSON.stringify(body)] : [])
  req.headers = { 'content-type': 'application/json' }
  req.method = body ? 'POST' : 'GET'
  req.url = '/?difficulty=' + difficulty + (route ? '&route=' + route : '')
  let data
  const res = { setHeader() {}, end(raw) { data = JSON.parse(raw) } }
  await handle(req, res)
  assert.equal(res.statusCode, expected)
  return data
}
const run = { campaignId: fullGame, name: 'Josh', ms: 87001, slices: 21, id: crypto.randomUUID() }
// Draft levels cannot add slices to a full run.
const maxSlices = campaign.filter((stage) => !stage.draft).reduce((sum, { slices = 32 }) => sum + slices, 0)
await request(null, 'invalid', 400)
for (const invalid of [{name:'<b>'}, {ms:0}, {slices:maxSlices + 1}, {campaignId:'old'}, {id:'bad'}])
  await request({...run, ...invalid}, 'normal', 400)
await request(run)
assert.equal((await request(run)).length, 1)
assert.deepEqual(await request(null, 'hard'), [])
await request({ ...run, slices: maxSlices }, 'hard')
for (let i = 0; i < 12; i++)
  await request({...run, id: crypto.randomUUID(), ms: run.ms + i, slices: 22})
const top = await request()
assert.equal(top.length, 10)
assert.deepEqual(top.slice(0,2).map(r => r.slices), [22,21])
assert.equal(top.at(-1).ms, run.ms + 8)
// Boss wins rank by time alone and never mix with full runs or other difficulties.
const full = await request()
const billRoute = bossRoute('bill')
assert.notEqual(billRoute, 'boss-bill')
// Old Bill and full-game scores remain stored in the database without appearing on the new boards.
await db.query(
  `INSERT INTO pizza_runs (route,difficulty,run_id,nickname,elapsed_ms,slices) VALUES ($1,$2,$3,$4,$5,$6)`,
  ['boss-bill', 'normal', crypto.randomUUID(), 'OldBill', 12000, 0],
)
const win = { ...run, campaignId: billRoute, slices: 0 }
await request(null, 'normal', 400, 'boss-nobody')
await request(null, 'normal', 400, 'boss-bill')
for (const invalid of [{ campaignId: 'boss-nobody' }, { campaignId: 'boss-bill' }, { slices: 1 }])
  await request({ ...win, id: crypto.randomUUID(), ...invalid }, 'normal', 400, billRoute)
for (const ms of [30000, 20000, 25000])
  await request({ ...win, id: crypto.randomUUID(), ms }, 'normal', 200, billRoute)
assert.deepEqual((await request(null, 'normal', 200, billRoute)).map(r => r.ms), [20000, 25000, 30000])
assert.deepEqual(await request(null, 'hard', 200, billRoute), [])
assert.deepEqual(await request(), full)
assert.equal((await db.query(`SELECT COUNT(*)::int AS n FROM pizza_runs WHERE route = 'boss-bill'`)).rows[0].n, 1)
await db.close()
console.log('Leaderboard SQL, validation, retries and ranking passed')
