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
  md: 'text/plain',
  webp: 'image/webp',
  mp3: 'audio/mpeg',
  mp4: 'video/mp4'
}
export async function serve({ port = 0, dir = 'public', test = false } = {}) {
  const root = resolve(dir)
  const server = http.createServer(async (req, res) => {
    try {
      let request = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
      if (request.startsWith('/grow-ui/')) request = request.slice(8)
      if (request.endsWith('/')) request += 'index.html'
      if (test && request === '/bare.html') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
        return res.end('<!doctype html><html lang="zh-CN"><title>grow-ui test</title><body></body></html>')
      }
      const path = resolve(root, '.' + request)
      if (!path.startsWith(root + sep)) throw Error('invalid path')
      const content = await readFile(
        test && request === '/fixture.html' ? resolve('tests/fixture.html') : path
      )
      const type = mime[path.split('.').at(-1)] ?? 'application/octet-stream'
      res.setHeader('Content-Type', type + (/text|json|javascript/.test(type) ? '; charset=utf-8' : ''))
      res.setHeader('Cache-Control', 'no-cache')
      if (
        /^\/(?:icons|register|motion|blocks)\/(?:[a-z]+\/)?[a-z0-9-]+\.(js|svg|css)$/.test(request) ||
        request === '/blocks.json' ||
        /^\/[a-z0-9-]+\.js$/.test(request) ||
        /^\/assets\/[a-z0-9-]+\.(webp|mp3|mp4)$/.test(request)
      )
        res.setHeader('Access-Control-Allow-Origin', '*')
      if (/^(audio|video)\//.test(type)) {
        res.setHeader('Accept-Ranges', 'bytes')
        const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
        if (range) {
          const start = Number(range[1])
          const end = range[2] ? Math.min(content.length - 1, Number(range[2])) : content.length - 1
          if (start > end) return res.writeHead(416, { 'Content-Range': 'bytes */' + content.length }).end()
          res.writeHead(206, {
            'Content-Range': 'bytes ' + start + '-' + end + '/' + content.length,
            'Content-Length': end - start + 1
          })
          return res.end(content.subarray(start, end + 1))
        }
      }
      res.setHeader('Content-Length', content.length)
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
