import { readFileSync } from 'node:fs'
import { gzipSync, brotliCompressSync } from 'node:zlib'

const limits = { 'grow-ui': 16, button: 4.5, fields: 6.5, bloom: 5.5 }
for (const [group, limit] of Object.entries(limits)) {
  const data = readFileSync(new URL('../dist/' + group + '.js', import.meta.url))
  const gz = gzipSync(data, { level: 9 }).length
  console.log(group.padEnd(12), 'raw', data.length, 'gzip', gz, 'br', brotliCompressSync(data).length, 'B')
  if (gz > limit * 1024) throw new Error(group + ' exceeds ' + limit + ' KiB gzip limit')
}
