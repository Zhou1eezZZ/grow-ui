import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'

const mime = {
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
  svg: 'image/svg+xml',
  json: 'application/json',
  woff2: 'font/woff2',
  tgz: 'application/gzip',
  txt: 'text/plain',
  md: 'text/plain'
}
export async function serve({ port = 0, dir = 'public', test = false } = {}) {
  const root = resolve(dir)
  const server = http.createServer(async (req, res) => {
    try {
      let request = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
      if (request.startsWith('/grow-ui/')) request = request.slice(8)
      if (request.endsWith('/')) request += 'index.html'
      const path = resolve(root, '.' + request)
      if (!path.startsWith(root + sep)) throw Error('invalid path')
      const content = await readFile(
        test && request === '/fixture.html' ? resolve('tests/fixture.html') : path
      )
      res.setHeader(
        'Content-Type',
        (mime[path.split('.').at(-1)] ?? 'application/octet-stream') + '; charset=utf-8'
      )
      res.setHeader('Cache-Control', 'no-cache')
      if (/^\/(?:grow-ui|bloom|button|fields|icon|layout|theme|segmented|overlays|code)\.js$/.test(request))
        res.setHeader('Access-Control-Allow-Origin', '*')
      res.end(content)
    } catch {
      res.writeHead(404).end('Not found')
    }
  })
  await new Promise((ok, fail) => server.on('error', fail).listen(port, '127.0.0.1', ok))
  const url = 'http://127.0.0.1:' + server.address().port + '/'
  return { url, close: () => server.close() }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log((await serve({ port: +(process.env.PORT || 4173) })).url)
}
