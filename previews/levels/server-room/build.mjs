// Run from the game root after npm run assets.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'
const dir = 'previews/levels/server-room'
const files = readdirSync('public/art')
const images = {}
for (const name of ['bull','bull-windup','bull-extended','bull-passing','bull-skid','max-idle','max-air']) {
  const file = files.find(f => new RegExp('^'+name+'-[a-f0-9]+\\.webp$').test(f))
  images[name] = readFileSync('public/art/'+file).toString('base64')
}
images.room = (await sharp(dir+'/room.png').webp({quality:91}).toBuffer()).toString('base64')
writeFileSync(dir+'/index.html', readFileSync(dir+'/scene.html','utf8').replace('/*sprites*/', JSON.stringify(images)))
