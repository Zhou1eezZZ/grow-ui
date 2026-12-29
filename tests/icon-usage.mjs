import assert from 'node:assert/strict'
import { collect } from '../icons/catalog.js'
import { readFile } from 'node:fs/promises'

export async function testIconImport(page, base) {
  const calls = []
  page.on('request', (req) => {
    if (req.url().endsWith('.js')) calls.push(new URL(req.url()).pathname.split('/grow-ui/').at(-1))
  })
  await page.goto(base + 'bare.html')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const single = await page.evaluate(async () => {
    await import('./icons/register/cart.js')
    const type = customElements.get('grow-icon')
    document.body.innerHTML =
      '<button><grow-icon name="cart" size="20" animated duotone></grow-icon>购物车</button>'
    const icon = document.querySelector('grow-icon')
    icon.play()
    return [
      type.names,
      icon.getAttribute('aria-hidden'),
      icon.shadowRoot.querySelector('svg').getBoundingClientRect().width,
      !!document.querySelector('#grow-ui-tokens')
    ]
  })
  assert.deepEqual(single, [['cart'], 'true', 20, false])
  assert.deepEqual(calls.sort(), ['icons/element.js', 'icons/register/cart.js'])
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.locator('button').hover()
  const animated = () =>
    page.waitForFunction(() => document.querySelector('grow-icon').shadowRoot.getAnimations().length > 0)
  await animated()
  assert.equal(calls.at(-1), 'icons/motion.js')
  await page.evaluate(async () => {
    const icon = document.querySelector('grow-icon')
    icon.stop()
    if (icon.shadowRoot.getAnimations().length) throw Error('stop() left an animation active')
    const auto = await import('./auto.js')
    await auto.scan(document)
    auto.stop()
  })
  assert.ok(!calls.includes('symbols.js'), 'Existing standalone icons do not need the legacy set')
  const result = await page.evaluate(async () => {
    const icon = document.querySelector('grow-icon')
    const api = await import('./grow-ui.js')
    const first = api.GrowIcon.names.length
    const original = icon.shadowRoot.querySelector('path').getAttribute('d')
    await import('./symbols.js')
    await import('./icons/register/bell.js')
    const type = customElements.get('grow-icon')
    const same = original === icon.shadowRoot.querySelector('path').getAttribute('d')
    icon.name = 'late'
    const path = icon.shadowRoot.querySelector('path')
    const blank = path.getAttribute('d')
    const { registerIcons } = await import('./icons/index.js')
    registerIcons({ name: 'late', paths: ['M3 4h6'] })
    icon.setAttribute('label', '自定义')
    return [
      first,
      type === api.GrowIcon,
      type.names.length,
      same,
      blank,
      path.getAttribute('d'),
      icon.getAttribute('aria-label'),
      icon.getAttribute('role')
    ]
  })
  assert.deepEqual(result, [37, true, 85, true, '', 'M3 4h6', '自定义', 'img'])

  // Switching names or detaching while a request is pending must be harmless.
  await page.goto(base + 'bare.html')
  let release
  const hold = new Promise((r) => {
    release = r
  })
  await page.route('**/icons/motion.js', async (route) => {
    await hold
    await route.continue()
  })
  await page.evaluate(async () => {
    document.body.innerHTML = '<grow-icon name="planet"></grow-icon><grow-icon name="planet"></grow-icon>'
    const { GrowIcon } = await import('./grow-ui.js')
    await import('./icons/register/planet.js')
    if (GrowIcon.names.length !== 37) throw Error('Catalog included by a single registration')
    const [a, b] = document.querySelectorAll('grow-icon')
    a.play()
    a.name = 'moon'
    b.play()
    b.remove()
    document.body.append(b)
  })
  release()
  await page.evaluate(() => import('./icons/motion.js').then(() => {}))
  assert.equal(
    await page.evaluate(() =>
      [...document.querySelectorAll('grow-icon')].every((icon) => !icon.shadowRoot.getAnimations().length)
    ),
    true
  )
  await page.evaluate(() => document.querySelector('grow-icon').play())
  await animated()
  assert.deepEqual(
    await page.evaluate(() => {
      const icon = document.querySelector('grow-icon')
      icon.remove()
      return [icon.shadowRoot.getAnimations().length, icon.shadowRoot.querySelector('svg').children.length]
    }),
    [0, 2]
  )
}

const chosen = (page, name) =>
  page.waitForFunction(
    (n) =>
      document.querySelector('#iconLabel')?.textContent === n &&
      !document.querySelector('#iconTiles').hasAttribute('aria-busy'),
    name
  )

export async function testIconGallery(page, base) {
  const requests = []
  page.on('request', (req) => requests.push(req.url().split('/grow-ui/').at(-1)))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(base)
  await page.locator('#plant canvas').waitFor()
  assert.equal(requests.filter((path) => /^icons[./]/.test(path)).length, 0, 'home loads no gallery')
  await page.locator('nav grow-button[href="#icons"]').click()
  await chosen(page, 'planet')
  assert.deepEqual(
    requests.filter((path) => path.startsWith('icons/groups/')),
    ['icons/groups/0.js']
  )
  assert.ok(!requests.includes('icons/motion.js'))
  assert.equal(await page.locator('[data-icon-tile]').count(), 48)
  for (const [colorScheme, color] of [
    ['dark', '#080c0c'],
    ['light', '#f9fcfb']
  ]) {
    await page.emulateMedia({ colorScheme })
    await page.waitForFunction((expected) => {
      const header = document.querySelector('body>header')
      return (
        !header.hasAttribute('data-sync-tint') &&
        document.querySelector('meta[name=theme-color]').content === expected &&
        getComputedStyle(document.documentElement).getPropertyValue('--grow-canvas').trim() === expected
      )
    }, color)
  }
  const query = page.locator('#iconQuery input')
  await page.keyboard.press('/')
  await page.waitForFunction(() => document.activeElement.id === 'iconQuery')
  await query.press('ArrowDown')
  await page.keyboard.press('ArrowRight')
  assert.equal(await page.evaluate(() => document.activeElement.dataset.iconTile), 'heart')
  await page.keyboard.press('Enter')
  await chosen(page, 'heart')
  assert.equal(await page.locator('[data-icon-tile]:not([skip-tab])').count(), 1)
  await query.fill('购物车')
  await chosen(page, 'cart')
  await page.locator('#iconSave').click()
  await page.locator('[data-icon-group=saved]').click()
  await page.waitForFunction(() => document.querySelectorAll('[data-icon-tile]').length === 1)
  assert.equal(await page.locator('[data-icon-tile]').getAttribute('data-icon-tile'), 'cart')
  await page.locator('[data-icon-group=all]').click()
  await page.locator('#iconPages [part=next]').click()
  await page.waitForFunction(
    () =>
      document.querySelector('#iconPages').page === 2 &&
      !document.querySelector('#iconTiles').hasAttribute('aria-busy')
  )
  await query.fill('coffee')
  await chosen(page, 'coffee')
  await page.locator('#iconPaint').click()
  await page.locator('#iconPrimary input[type=text]').fill('#334455')
  await page.locator('#iconAccent input[type=text]').fill('#C84443')
  await page.locator('#inkApply').click()
  assert.deepEqual(
    await page
      .locator('#iconPreview svg')
      .evaluate((el) => Array.from(el.children).map((p) => getComputedStyle(p).stroke)),
    ['rgb(51, 68, 85)', 'rgb(200, 68, 67)']
  )
  await page.locator('#iconCorner [value=sharp]').click()
  await page.locator('#iconStroke input').press('ArrowRight')
  await page.locator('#iconSize input').press('ArrowRight')
  await page.locator('#iconGlobal').click()
  const style = (el) => [
    parseFloat(getComputedStyle(el).strokeWidth),
    getComputedStyle(el).strokeLinecap,
    getComputedStyle(el).strokeLinejoin
  ]
  assert.deepEqual(await page.locator('header #search path').first().evaluate(style), [2, 'square', 'miter'])
  const url = page.url()
  assert.ok(url.endsWith('#icons/coffee'))
  const download = page.waitForEvent('download')
  await page.locator('#iconDownload').click()
  const file = await download
  assert.equal(file.suggestedFilename(), 'grow-coffee.svg')
  const svg = await readFile(await file.path(), 'utf8')
  for (const s of [
    '<svg',
    'width="26"',
    'stroke-width="2"',
    'stroke-linecap="square"',
    'stroke-linejoin="miter"',
    'aria-label="咖啡"'
  ])
    assert.ok(svg.includes(s), s)
  assert.match(svg, /stroke="#334455"/i)
  assert.match(svg, /stroke="#c84443"/i)
  // Record the requested content without touching a real system clipboard.
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (value) => {
          window.copiedIcon = value
        }
      }
    })
  })
  await page.locator('#iconCopy').click()
  await page.waitForFunction((expected) => window.copiedIcon === expected, svg)
  await page.locator('#iconLink').click()
  await page.waitForFunction(() => window.copiedIcon === location.href)
  await page.locator('#iconCode').click()
  const code = () => page.locator('#iconSample').evaluate((el) => el.code)
  assert.match(await code(), /import 'grow-icons\/register\/coffee'/)
  for (const [id, expected] of [
    ['vue', '<script setup>'],
    ['js', 'toSVG('],
    ['html', '/icons/register/coffee.js'],
    ['svg', svg]
  ]) {
    await page.locator('#iconLanguage [value=' + id + ']').click()
    const result = await code()
    assert.ok(result.includes(expected), id + ' ' + result)
  }
  assert.ok(!requests.includes('icon-native.js'), 'Web examples skip native code generator')
  for (const [id, type, ext] of [
    ['swift', 'GrowCoffeeIcon', 'swift'],
    ['kotlin', 'GrowCoffeeDrawable', 'kt']
  ]) {
    await page.locator('#iconLanguage [value=' + id + ']').click()
    await page.waitForFunction((name) => document.querySelector('#iconSample').code.includes(name), type)
    const captured = page.waitForEvent('download')
    await page.locator('#iconSaveCode').click()
    const out = await captured
    assert.equal(out.suggestedFilename(), type + '.' + ext)
    const source = await code()
    assert.equal(await readFile(await out.path(), 'utf8'), source + '\n')
    assert.ok(source.includes('咖啡') && !source.includes('WebView'))
    assert.ok(await page.locator('#iconNpm').isHidden())
  }
  assert.equal(requests.filter((p) => p === 'icon-native.js').length, 1)
  await page.keyboard.press('Escape')
  await page.locator('#iconReset').click()
  assert.deepEqual(await page.locator('header #search path').first().evaluate(style), [
    1.75,
    'round',
    'round'
  ])
  await query.fill('nothing is named this')
  await page.locator('#iconEmpty').waitFor()
  assert.ok(await page.locator('#iconDesktop').isHidden())
  await page.locator('#iconAll').click()
  await chosen(page, 'planet')
  await page.goto(url)
  await page.reload()
  await chosen(page, 'coffee')
  await page.locator('[data-icon-group=saved]').click()
  await chosen(page, 'cart')
  await page.locator('#iconSave').click()
  await page.locator('#iconEmpty').waitFor()
  await page.locator('#iconInstall').click()
  assert.match(
    await page
      .locator('#iconGettingStarted grow-code')
      .first()
      .evaluate((el) => el.code),
    /grow-icons-\d+\.\d+\.\d+\.tgz$/
  )
}

export async function testIconTouch(page, base) {
  await page.goto(base)
  await page.locator('#menu').tap()
  await page.locator('#mobileNav grow-button[href="#icons"]').tap()
  await chosen(page, 'planet')
  await page.locator('#iconAllGroups').tap()
  await page.locator('[data-choose-group=shopping]').tap()
  await page.waitForFunction(
    () =>
      document.querySelector('#iconGroup').textContent === '购物与支付' &&
      !document.querySelector('#iconTiles').hasAttribute('aria-busy')
  )
  await page.locator('[data-icon-tile=cart]').tap()
  await chosen(page, 'cart')
  await page.locator('#iconExpand').tap()
  await page.locator('#iconMobile[open]').waitFor({ state: 'attached' })
  await page.locator('#iconTone').tap()
  await page.locator('#iconCode').tap()
  const source = await page.locator('#iconSample').evaluate((el) => el.code)
  assert.ok(source.includes('grow-icons/register/cart') && !source.includes('duotone'))
  await page.locator('#iconLanguageMini [part=trigger]').tap()
  await page.locator('#iconLanguageMini [part=item]').filter({ hasText: 'Swift' }).tap()
  await page.waitForFunction(() => document.querySelector('#iconSample').code.includes('GrowCartIcon'))
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('#iconMobile').evaluate((el) => el.open), true)
  await page.keyboard.press('Escape')
  await page.setViewportSize({ width: 320, height: 568 })
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= 320), true)
  await page.setViewportSize({ width: 1024, height: 760 })
  await page.locator('#iconDesktop #iconInspector').waitFor()
  assert.ok(await page.locator('#iconDock').isHidden())
  assert.equal(await page.locator('#iconPreview').getAttribute('name'), 'cart')
}

// A path's geometry alone is not its painted extent. At oblique tips a square
// cap or a miter can reach past the 24-unit canvas. Rasterize into an overscan
// border to detect clipping in exported SVGs, including the largest thickness.
export async function testIconGeometry(page, base) {
  await page.goto(base + 'bare.html')
  const issues = await page.evaluate(
    async (icons) => {
      const { toSVG } = await import('./icons/svg.js')
      const canvas = document.createElement('canvas')
      const factor = 8,
        pad = 4,
        side = 32 * factor
      canvas.width = side
      canvas.height = side
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      ctx.scale(factor, factor)
      ctx.translate(pad, pad)
      const results = []
      const template = document.createElement('template')
      for (const icon of icons) {
        const paths = icon.paths.map((d) => new Path2D(d))
        for (const corner of ['round', 'bevel', 'sharp']) {
          for (const stroke of [3, 4]) {
            template.innerHTML = toSVG(icon, { corner, stroke })
            const svg = template.content.firstElementChild
            ctx.clearRect(-pad, -pad, 32, 32)
            ctx.lineCap = svg.getAttribute('stroke-linecap')
            ctx.lineJoin = svg.getAttribute('stroke-linejoin')
            ctx.lineWidth = Number(svg.getAttribute('stroke-width'))
            ctx.miterLimit = Number(svg.getAttribute('stroke-miterlimit'))
            for (const path of paths) ctx.stroke(path)
            const start = (pad + svg.viewBox.baseVal.x) * factor
            const end = side - start
            const pixels = ctx.getImageData(0, 0, side, side).data
            let covered = false,
              bleed = false
            for (let i = 3; i < pixels.length; i += 4) {
              if (pixels[i] < 42) continue
              covered = true
              const at = (i - 3) / 4,
                x = at % side,
                y = Math.floor(at / side)
              if (x < start || x >= end || y < start || y >= end) {
                bleed = true
                break
              }
            }
            if (!covered || bleed) results.push([icon.name, corner, stroke])
          }
        }
      }
      return results
    },
    await collect()
  )
  assert.deepEqual(issues, [])
}
