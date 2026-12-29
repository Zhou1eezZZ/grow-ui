import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  createPalette,
  checkPalette,
  contrastRatio,
  paletteKeys,
  palettePresets,
  paletteCSS,
  normalizeColor,
  suggestSecondary
} from '../src/colors.js'
import tokens from '../tokens.json' with { type: 'json' }

test('默认色板与 Web 和原生共用的 tokens.json 同源', () => {
  assert.deepEqual(createPalette(palettePresets[0]), tokens.color)
  assert.equal(new Set(palettePresets.map((item) => item.id)).size, palettePresets.length)
  assert.equal(contrastRatio('fff', '#000'), 21)
  assert.equal(contrastRatio('#112233', '123'), 1)
  assert.equal(normalizeColor('  #bCf  '), '#bbccff')
  assert.ok(contrastRatio('#777777', '#fff') < 4.5)
})
test('全色相、极端亮度和灰阶，生成的两套语义色都经过量化后的对比度验证', () => {
  const seeds = ['#fff', '#000', '#888', '#777', '#ff0', '#0ff', '#f0f', '#f00', '#0f0', '#00f']
  for (let n = 0; n < 1024; n++) seeds.push('#' + ((n * 0x23459b) % 16777216).toString(16).padStart(6, '0'))
  for (const value of [...palettePresets, ...seeds]) {
    const palette = createPalette(value)
    const primary = normalizeColor(value.primary ?? value)
    assert.equal(palette.light.accent, primary)
    if (!value.secondary) assert.equal(palette.light.secondary, suggestSecondary(primary))
    for (const mode of ['light', 'dark']) {
      assert.deepEqual(Object.keys(palette[mode]).sort(), [...paletteKeys].sort())
      for (const color of Object.values(palette[mode])) assert.match(color, /^#[\da-f]{6}$/)
    }
    assert.deepEqual(checkPalette(palette), [], primary)
  }
})
test('可锁定辅助色、定制表面和文字色并发现冲突', () => {
  const custom = createPalette('#123456', {
    secondary: 'abc',
    danger: '#f06',
    light: { accent: '#000000' },
    dark: { fg: '#000' }
  })
  assert.equal(custom.light.secondary, '#aabbcc')
  assert.equal(custom.light['on-accent'], '#ffffff')
  assert.ok(checkPalette(custom).some((r) => r.foreground === 'fg' && r.mode === 'dark'))
  assert.match(paletteCSS(custom), /prefers-color-scheme: dark/)
  assert.match(paletteCSS(custom, 'light'), /--grow-secondary: #aabbcc;/)
  assert.doesNotMatch(paletteCSS(custom, 'light'), /@media/)
  assert.throws(() => paletteCSS({ light: {}, dark: {} }), TypeError)
  assert.throws(() => createPalette('0f0', { light: { future: 'fff' } }), TypeError)
  for (const invalid of [
    '',
    '#0000',
    'red',
    'transparent',
    'not-a-color',
    '#fff;position:fixed',
    undefined,
    42,
    null
  ])
    assert.throws(() => createPalette(invalid), TypeError)
})
