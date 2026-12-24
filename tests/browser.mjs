import { chromium } from 'playwright'
import { networkInterfaces } from 'node:os'
import { mkdir } from 'node:fs/promises'
const ip = Object.values(networkInterfaces())
  .flat()
  .find((a) => a.family === 'IPv4' && !a.internal && a.address.startsWith('192.168.'))?.address
export const url = process.env.GAME_URL ?? 'http://' + (ip ?? 'localhost') + ':5186/'
export async function run(check) {
  await mkdir('test-results', { recursive: true })
  const browser = await chromium.launch()
  const errors = []

  try {
    const page = async ({ level, ...options } = {}, uri = url) => {
      const p = await browser.newPage({ viewport: { width: 1280, height: 720 }, ...options })
      p.setDefaultTimeout(10000)
      p.on('pageerror', (err) => {
        console.error(err)
        errors.push(err)
      })
      p.on('console', (msg) => {
        if (msg.type() === 'error') console.error(msg.text().slice(0, 250))
      })
      await p.goto(uri === url ? uri + '?test' + (level ? '&level=' + level : '') : uri)
      if (uri === url) await p.waitForFunction(() => !!window.testGame)
      await p.waitForSelector('#load', { state: 'hidden' })
      return p
    }
    await check(page)
    if (errors.length) throw errors[0]
  } finally {
    await browser.close()
  }
}
