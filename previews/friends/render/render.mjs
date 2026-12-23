// node render.mjs <id> <out.png> [size] [supersample] : sculpted signed-distance models, transparent PNG
import {createRequire} from 'node:module';import {readFile} from 'node:fs/promises';import {resolve,dirname} from 'node:path';import {fileURLToPath} from 'node:url'
const here=dirname(fileURLToPath(import.meta.url)),req=createRequire(resolve(here,'../../../package.json'))
const {chromium}=req('playwright'),sharp=req('sharp')
const [id,out,size=700,ss=1]=process.argv.slice(2),N=size*ss
const src=(await Promise.all(['common.glsl','suit.glsl',id+'.glsl','tail.glsl'].map(f=>readFile(resolve(here,f),'utf8')))).join('\n')
const b=await chromium.launch({args:['--use-angle=gl','--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--disable-gpu-watchdog']})
const page=await b.newPage();page.setDefaultTimeout(0);page.on('console',m=>console.log(m.text()))
const t0=Date.now()
await page.evaluate(({src})=>{const T=128,cv=document.createElement('canvas');cv.width=cv.height=T
 const g=window.g=cv.getContext('webgl2',{preserveDrawingBuffer:true});const d=g.getExtension('WEBGL_debug_renderer_info');console.log(g.getParameter(d?d.UNMASKED_RENDERER_WEBGL:g.RENDERER))
 const pr=window.pr=g.createProgram();for(const [t,s] of [[g.VERTEX_SHADER,'#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}'],[g.FRAGMENT_SHADER,src]]){const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));g.attachShader(pr,x)}
 g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))throw Error(g.getProgramInfoLog(pr));g.useProgram(pr);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(pr,'a');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0)},{src})
const buf=Buffer.alloc(N*N*4)
for(let y=0;y<N;y+=128)for(let x=0;x<N;x+=128){const s=await page.evaluate(({x,y,N})=>{g.uniform2f(g.getUniformLocation(pr,'res'),N,N);g.uniform2f(g.getUniformLocation(pr,'off'),x,y);g.drawArrays(g.TRIANGLES,0,3);const d=new Uint8Array(65536);g.readPixels(0,0,128,128,g.RGBA,g.UNSIGNED_BYTE,d);if(g.getError())throw Error('gl error, context lost: '+g.isContextLost());let s='';for(let i=0;i<65536;i+=8192)s+=String.fromCharCode(...d.subarray(i,i+8192));return btoa(s)},{x,y,N})
 const d=Buffer.from(s,'base64');for(let j=0;j<128&&y+j<N;j++)d.copy(buf,((N-1-y-j)*N+x)*4,j*512,j*512+Math.min(128,N-x)*4)}
await b.close()
await sharp(buf,{raw:{width:N,height:N,channels:4}}).resize(+size,+size,{kernel:'lanczos3'}).png().toFile(out);console.log(out,((Date.now()-t0)/1000).toFixed(1)+'s')
