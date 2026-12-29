// Optional, offline checks against real browser rasterizers and installed SDKs.
// GROW_BROWSERS=chromium,webkit,firefox GROW_IOS=1 ANDROID_JAR=... KOTLINC=... node scripts/check-native-icons.mjs
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium, firefox, webkit } from 'playwright'
import { collect } from '../icons/catalog.js'
import { nativeCode, normalizePath } from '../site/icon-native.js'

const icons = await collect()
const cases = icons.flatMap(({ name, paths }) =>
  paths.map((d, layer) => {
    // Run the same four-decimal geometry as the generated Swift/Kotlin files.
    const path = normalizePath(d)
      .map(([cmd, ...v]) => cmd + v.map((n) => +n.toFixed(4)).join(' '))
      .join('')
    return { name, layer, d, path }
  })
)

for (const engine of (process.env.GROW_BROWSERS || 'chromium').split(',')) {
  const browser = await { chromium, firefox, webkit }[engine].launch(
    engine === 'chromium' ? { channel: process.env.GROW_BROWSER_CHANNEL } : {}
  )
  try {
    const page = await browser.newPage()
    const worst = await page.evaluate((cases) => {
      // Supersample so half-covered pixels on short strokes don't dominate
      // the comparison. Compare ink coverage, ignoring the transparent margin.
      const scale = 16,
        side = 24 * scale
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = side
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      ctx.scale(scale, scale)
      ctx.lineJoin = ctx.lineCap = 'round'
      ctx.lineWidth = 1.75
      const pixels = (path) => {
        ctx.clearRect(0, 0, 24, 24)
        ctx.stroke(new Path2D(path))
        return ctx.getImageData(0, 0, side, side).data
      }
      let worst = { delta: 0 }
      for (const { name, layer, d, path } of cases) {
        const a = pixels(d),
          b = pixels(path)
        let difference = 0,
          coverage = 0
        for (let i = 3; i < a.length; i += 4) {
          difference += Math.abs(a[i] - b[i])
          coverage += Math.max(a[i], b[i])
        }
        if (!coverage) throw Error('No coverage for ' + name)
        const delta = difference / coverage
        if (delta > worst.delta) worst = { name, layer, delta }
      }
      return worst
    }, cases)
    console.log(engine, cases.length, 'layers, largest alpha difference', worst)
    assert.ok(worst.delta < 0.02, 'Geometry differs on ' + worst.name)
  } finally {
    await browser.close()
  }
}

async function compile(language, ext, compiler, flags) {
  const temp = await mkdtemp(join(tmpdir(), 'grow-native-icons-'))
  try {
    const paths = []
    for (const [i, glyph] of icons.entries()) {
      const options = {
        label: glyph.label,
        duotone: i % 3 !== 0,
        stroke: [1.75, 2.25, 3][i % 3],
        corner: ['round', 'bevel', 'sharp'][i % 3],
        color: '#142421',
        accent: '#5576ee'
      }
      const code = nativeCode(language, glyph, options)
      const path = join(temp, glyph.name + '.' + ext)
      await writeFile(path, code)
      paths.push(path)
    }
    const usage = join(temp, 'UseGrowIcon.' + ext)
    await writeFile(
      usage,
      language === 'swift'
        ? 'import SwiftUI\n@MainActor func useIcon() -> some View { GrowPlanetIcon(size: 32) }\n'
        : `import android.widget.ImageView
fun useIcon(imageView: ImageView) {
    val icon = GrowPlanetDrawable(imageView.resources)
    imageView.setImageDrawable(icon)
    imageView.contentDescription = icon.label
}`
    )
    execFileSync(compiler, [...flags(temp), ...paths, usage], { stdio: 'inherit' })
    console.log(language, icons.length, 'icons and sample usage checked')
  } finally {
    await rm(temp, { recursive: true, force: true })
  }
}

if (process.env.GROW_IOS === '1') {
  const sdk = execFileSync('xcrun', ['--sdk', 'iphoneos', '--show-sdk-path'], { encoding: 'utf-8' }).trim()
  await compile('swift', 'swift', 'xcrun', (temp) => [
    '--sdk',
    'iphoneos',
    'swiftc',
    '-typecheck',
    '-swift-version',
    '6',
    '-warnings-as-errors',
    '-whole-module-optimization',
    '-target',
    'arm64-apple-ios15.0',
    '-sdk',
    sdk,
    '-module-cache-path',
    join(temp, 'cache')
  ])
}
if (process.env.ANDROID_JAR) {
  await compile('kotlin', 'kt', process.env.KOTLINC || 'kotlinc', (temp) => [
    '-cp',
    process.env.ANDROID_JAR,
    '-d',
    join(temp, 'icons.jar')
  ])
}
