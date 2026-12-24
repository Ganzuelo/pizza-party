import fs from 'node:fs'
import sharp from 'sharp'
let s=fs.readFileSync('scene.html','utf8')
for(const [key,file] of [['ROOM','../../../../assets/serverRoom.png'],['RAY','../v1/boop.png']])s=s.replace(key+'_DATA','data:image/webp;base64,'+(await sharp(file).webp({quality:94}).toBuffer()).toString('base64'))
fs.writeFileSync('preview.html',s)
