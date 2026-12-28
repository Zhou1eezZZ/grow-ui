import test from 'node:test'
import assert from 'node:assert/strict'
import { copyFile, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
import { exportNative } from '../scripts/native.mjs'

const tokens = JSON.parse(await readFile(new URL('../tokens.json', import.meta.url), 'utf8'))
const files = ['GrowTokens.kt', 'GrowTokens.swift', 'grow_tokens.dart']

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'grow-tokens-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  return root
}

function expectedValues() {
  const expected = { version: tokens.version }
  const upper = (value) =>
    value
      .split('-')
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join('')
  for (const mode of ['light', 'dark']) {
    for (const [key, hex] of Object.entries(tokens.color[mode])) {
      expected[mode + upper(key)] = 0xff000000 + parseInt(hex.slice(1), 16)
    }
  }
  tokens.space.forEach((v, i) => {
    expected['space' + i] = v
  })
  for (const key of ['type', 'size', 'radius']) {
    for (const [name, value] of Object.entries(tokens[key])) expected[key + upper(name)] = value
  }
  for (const [key, value] of Object.entries(tokens.motion.durationMs))
    expected['duration' + upper(key) + 'Ms'] = value
  for (const [key, value] of Object.entries(tokens.motion.spring)) expected['spring' + upper(key)] = value
  for (const [key, curve] of Object.entries(tokens.motion.curve)) {
    for (const [i, axis] of ['X1', 'Y1', 'X2', 'Y2'].entries())
      expected['curve' + upper(key) + axis] = curve[i]
  }
  return expected
}

test('三端常量与原始数据逐项相同，保留不透明通道、精度和毫秒单位', async (t) => {
  const out = join(await fixture(t), 'native')
  await exportNative(out)
  assert.deepEqual((await readdir(out)).sort(), files)
  const expected = expectedValues()
  const sources = await Promise.all(files.map((file) => readFile(join(out, file), 'utf8')))
  for (const source of sources) {
    const matches = [
      ...source.matchAll(
        /(?:let|val|static const (?:int|double)) (\w+)(?:: \w+)? = (0x[A-F\d]{8}|[-+\d.e]+)L?;?$/gm
      )
    ]
    assert.equal(matches.length, Object.keys(expected).length)
    assert.deepEqual(Object.fromEntries(matches.map(([, key, value]) => [key, Number(value)])), expected)
    assert.doesNotMatch(source, /^import /m)
  }
  assert.match(sources[0], /^package grow\.ui$/m)
  assert.match(sources[0], /lightOnAccent: Long = 0xFF[\dA-F]{6}L/)
  assert.match(sources[1], /darkOnAccent: UInt32 = 0xFF[\dA-F]{6}/)
  assert.match(sources[2], /static const int durationPressMs = \d+;/)
  await exportNative(out)
  for (const [i, file] of files.entries()) assert.equal(await readFile(join(out, file), 'utf8'), sources[i])
})

test('导出要求绝对路径，拒绝会污染源码、造成冲突或遗漏暗色的令牌', async (t) => {
  await assert.rejects(exportNative('relative'), /absolute/)
  const root = await fixture(t)
  const module = join(root, 'scripts/native.mjs')
  const output = join(root, 'out')
  await mkdir(join(root, 'scripts'))
  await copyFile(new URL('../scripts/native.mjs', import.meta.url), module)
  const isolated = await import(pathToFileURL(module))
  for (const [mutate, message] of [
    [
      (data) => {
        data.type['title\ninvalid'] = 10
      },
      /Invalid token key/
    ],
    [
      (data) => {
        data.color.light.accent = 'red'
      },
      /#RRGGBB/
    ],
    [
      (data) => {
        delete data.color.dark.accent
      },
      /Missing light or dark/
    ],
    [
      (data) => {
        data.size['switch-travel'] = 1
      },
      /Duplicate/
    ],
    [
      (data) => {
        data.space[0] = '1.0; end'
      },
      /Invalid number/
    ],
    [
      (data) => {
        data.motion.curve.ease = [2, 1, 1, 0]
      },
      /Bézier/
    ],
    [
      (data) => {
        data.motion.durationMs.theme = 0x80000000
      },
      /32-bit/
    ],
    [
      (data) => {
        data.motion.spring.mass = 0
      },
      /spring/
    ]
  ]) {
    const changed = structuredClone(tokens)
    mutate(changed)
    await writeFile(join(root, 'tokens.json'), JSON.stringify(changed))
    await assert.rejects(isolated.exportNative(output), message)
  }
  await assert.rejects(readdir(output), { code: 'ENOENT' })
})
