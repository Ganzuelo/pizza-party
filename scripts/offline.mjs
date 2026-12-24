import { readFile, writeFile } from 'node:fs/promises'
import { build } from 'vite'

const read = (name) => readFile('dist/' + name, 'utf8')
const manifest = JSON.parse(await readFile('src/generated.json', 'utf8'))

async function standalone(entry, output) {
  let html = await read(entry)
  if (html.includes('href="./favicon.png"')) {
    const icon = await readFile('dist/favicon.png')
    html = html.replace('href="./favicon.png"', 'href="data:image/png;base64,' + icon.toString('base64') + '"')
  }
  const tag = html.match(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/)
  if (!tag) throw new Error('Expected one Vite entry script')
  let js = await read(tag[1])
  for (const file of Object.values(manifest)) {
    const data = await readFile('dist/' + file)
    if (!js.includes(file)) throw new Error('Asset missing from bundle: ' + file)
    js = js.replaceAll(file, 'data:image/webp;base64,' + data.toString('base64'))
  }
  html = html
    .replace(tag[0], '')
    .replace(
      '</html>',
      () => '<script type="module">' + js.replaceAll('</script', '<\\/script') + '</script></html>',
    )
  for (const [link, file] of html.matchAll(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g)) {
    const css = await read(file)
    html = html.replace(link, () => '<style>' + css + '</style>')
  }
  await writeFile('dist/' + output, html)
  console.log(output, (Buffer.byteLength(html) / 1e6).toFixed(2), 'MB')
}

await standalone('index.html', 'Pizza-Party.html')

// Separate entries keep Vite from splitting the offline scripts into shared chunks.
for (const input of ['characters.html', 'levels.html']) {
  await build({
    build: { emptyOutDir: false, copyPublicDir: false, rolldownOptions: { input } },
  })
}
await standalone('characters.html', 'Pizza-Party-Characters.html')
