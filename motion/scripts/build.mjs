import { readFile, readdir, writeFile, mkdir, rm } from 'node:fs/promises'
import { transform } from 'esbuild'

const input = new URL('../src/', import.meta.url)
const output = new URL('../dist/', import.meta.url)
const files = (await readdir(input)).filter((name) => /\.(js|d\.ts)$/.test(name))
const contents = await Promise.all(
  files.map(async (name) => {
    const source = await readFile(new URL(name, input), 'utf8')
    if (name.endsWith('.d.ts')) return source
    return (
      await transform(source, {
        format: 'esm',
        target: 'es2022',
        charset: 'utf8',
        minify: true,
        legalComments: 'none'
      })
    ).code
  })
)
await rm(output, { force: true, recursive: true })
await mkdir(output)
await Promise.all(files.map((name, i) => writeFile(new URL(name, output), contents[i])))
console.log('grow-motion ·', files.length, 'files in motion/dist')
