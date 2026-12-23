import assert from 'node:assert/strict'
import { PGlite } from '@electric-sql/pglite'
import { readFile } from 'node:fs/promises'
import { Readable } from 'node:stream'
import { leaderboard } from '../server/board.js'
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
const run = { campaignId: campaign.map(r => r.id).join('-'), name: 'Josh', ms: 87001, slices: 21, id: crypto.randomUUID() }
await request(null, 'invalid', 400)
for (const invalid of [{name:'<b>'}, {ms:0}, {slices:97}, {campaignId:'old'}, {id:'bad'}])
  await request({...run, ...invalid}, 'normal', 400)
await request(run)
assert.equal((await request(run)).length, 1)
assert.deepEqual(await request(null, 'hard'), [])
for (let i = 0; i < 12; i++)
  await request({...run, id: crypto.randomUUID(), ms: run.ms + i, slices: 22})
const top = await request()
assert.equal(top.length, 10)
assert.deepEqual(top.slice(0,2).map(r => r.slices), [22,21])
assert.equal(top.at(-1).ms, run.ms + 8)
// Boss wins rank by time alone and never mix with full runs or other difficulties.
const full = await request()
const win = { ...run, campaignId: 'boss-bill', slices: 0 }
await request(null, 'normal', 400, 'boss-nobody')
for (const invalid of [{ campaignId: 'boss-nobody' }, { slices: 1 }])
  await request({ ...win, id: crypto.randomUUID(), ...invalid }, 'normal', 400, 'boss-bill')
for (const ms of [30000, 20000, 25000])
  await request({ ...win, id: crypto.randomUUID(), ms }, 'normal', 200, 'boss-bill')
assert.deepEqual((await request(null, 'normal', 200, 'boss-bill')).map(r => r.ms), [20000, 25000, 30000])
assert.deepEqual(await request(null, 'hard', 200, 'boss-bill'), [])
assert.deepEqual(await request(), full)
await db.close()
console.log('Leaderboard SQL, validation, retries and ranking passed')
