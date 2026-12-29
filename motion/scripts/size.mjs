import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { gzipSync, brotliCompressSync } from 'node:zlib'

const root = fileURLToPath(new URL('../', import.meta.url))
const { exports: entries } = JSON.parse(await readFile(root + 'package.json', 'utf8'))
const gzip = (bytes) => gzipSync(bytes, { level: 9 }).length
const rows = []
for (const [specifier, entry] of Object.entries(entries)) {
  const name = specifier === '.' ? 'grow-motion' : 'grow-motion' + specifier.slice(1)
  const { metafile, outputFiles } = await build({
    absWorkingDir: root,
    entryPoints: [entry.default],
    bundle: true,
    minify: true,
    write: false,
    target: 'es2022',
    platform: 'neutral',
    format: 'esm',
    metafile: true
  })
  const js = outputFiles[0].contents
  const inputs = Object.keys(metafile.inputs)
  if (inputs.some((path) => !path.startsWith('dist/'))) throw new Error('Unexpected dependency in ' + name)
  const direct = await Promise.all(inputs.map(async (path) => gzip(await readFile(root + path))))
  rows.push(
    '| `' +
      name +
      '` | ' +
      [
        js.length,
        gzip(js),
        brotliCompressSync(js).length,
        inputs.length,
        direct.reduce((a, b) => a + b, 0)
      ].join(' | ') +
      ' |'
  )
}
const report = [
  '# Grow Motion 体积报告',
  '',
  '所有体积均按字节计算。前三列将每个入口的全部导出单独打包，最后两列统计浏览器直接加载该入口及其依赖时的文件数和逐文件 gzip 总量。入口之间共享代码，多入口同时加载时只计一次。',
  '',
  '| 入口 | 单包原始 | 单包 gzip | 单包 Brotli | ESM 文件数 | ESM gzip |',
  '| --- | ---: | ---: | ---: | ---: | ---: |',
  ...rows,
  '',
  '在 `motion/` 运行 `npm run build` 和 `npm run size` 即可复测。更新这份表可用 `npm run size -- --write`。构建面向 ES2022，压缩使用 Node 的 gzip 级别 9 与默认 Brotli。数值受构建工具与压缩库版本影响，不含 HTTP 头、应用代码与类型声明。',
  ''
].join('\n')
console.log(report)
if (process.argv.includes('--write')) await writeFile(root + 'SIZE.md', report)
