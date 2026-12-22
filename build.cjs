// Run with Node from this directory. No package installation needed.
const fs = require('node:fs')
const read = path => fs.readFileSync(path,'utf8')
const encode = path => fs.readFileSync(path).toString('base64')
const assets = Object.fromEntries(['title','office','binders','hero','poses','idle','manager','scope','coffee','pizza','squash','meeting','kitchen','props','ceo','suite','anita','anitaTitle','anitaPoses','anitaIdle','blinks'].map(name=>[name,'data:image/png;base64,'+encode('assets/'+name+'.png')]))
const html=read('index.html').replace('/*FONT*/',encode('assets/lilita.woff2'))
 .replace('<!--OFL-->',()=> '<!--\n'+read('assets/OFL.txt')+'\n-->')
 .replace('/*GAME*/',()=> 'const resources='+JSON.stringify(assets)+';\n'+read('boss.js')+'\n'+read('idle.js')+'\n'+read('effects.js')+'\n'+read('results.js')+'\n'+read('level.js')+'\n'+read('game.js'))
fs.writeFileSync(process.argv[2]||'Pizza-Party.html',html)
