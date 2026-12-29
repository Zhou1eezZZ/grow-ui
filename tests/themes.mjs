import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createPalette, palettePresets, contrastRatio } from '../src/colors.js'

export async function testPalette(page, base) {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  await page.goto(base + 'fixture.html')
  const result = await page.evaluate(async () => {
    const colors = await import('./colors.js')
    const { applyPalette, resetPalette } = colors
    const root = document.documentElement
    root.dataset.growTheme = 'system'
    const box = document.createElement('section')
    const branch = document.createElement('section')
    box.dataset.growTheme = 'dark'
    box.append(branch)
    document.body.append(box)
    let changes = 0
    document.addEventListener('grow-palette-change', () => changes++)
    const color = (el, key = 'accent') =>
      getComputedStyle(el)
        .getPropertyValue('--grow-' + key)
        .trim()
    const initial = color(root)
    const a = applyPalette('#598eff')
    const inherited = [color(root), color(box), color(branch)]
    const b = applyPalette({ primary: '#bb2233', secondary: '#abc' }, branch)
    const scoped = [color(box), color(branch)]
    branch.dataset.growTheme = 'light'
    const light = color(branch)
    const shadow = branch.attachShadow({ mode: 'open' })
    const zone = document.createElement('section')
    shadow.append(zone)
    zone.innerHTML = '<grow-button>打开</grow-button>'
    applyPalette('#da4', zone)
    const local = color(zone.firstElementChild)
    const button = getComputedStyle(zone.firstElementChild.shadowRoot.querySelector('button')).backgroundColor
    const invalid = []
    for (const v of ['#12', {}, '#ffffff;background:url(x)']) {
      try {
        applyPalette(v, zone)
      } catch (e) {
        invalid.push(e.name)
      }
    }
    const retained = color(zone.firstElementChild)
    resetPalette(zone)
    const back = color(zone)
    resetPalette(branch)
    const above = color(branch)
    resetPalette(root)
    return {
      initial,
      a,
      b,
      inherited,
      scoped,
      light,
      local,
      button,
      invalid,
      retained,
      back,
      above,
      final: color(root),
      changes
    }
  })
  assert.deepEqual(result.inherited, [result.a.light.accent, result.a.dark.accent, result.a.dark.accent])
  assert.deepEqual(result.scoped, [result.a.dark.accent, result.b.dark.accent])
  assert.equal(result.light, result.b.light.accent)
  assert.equal(result.local, '#ddaa44')
  assert.equal(result.button, 'rgb(221, 170, 68)')
  assert.deepEqual(result.invalid, ['TypeError', 'TypeError', 'TypeError'])
  assert.equal(result.retained, result.local)
  assert.equal(result.back, result.light)
  assert.equal(result.above, result.a.light.accent)
  assert.equal(result.initial, result.final)
  assert.equal(result.changes, 6)
}

export async function testThemes(page, base) {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  await page.goto(base)
  await page.locator('#plant canvas').waitFor()
  const root = page.locator('html')
  const mode = () => root.getAttribute('data-grow-theme')
  const get = (role = 'accent', selector = 'html') =>
    page.evaluate(
      ({ role, selector }) =>
        getComputedStyle(document.querySelector(selector))
          .getPropertyValue('--grow-' + role)
          .trim(),
      { role, selector }
    )
  const waitForAccent = async (hex) =>
    page.waitForFunction(
      (expected) =>
        getComputedStyle(document.documentElement).getPropertyValue('--grow-accent').trim() === expected,
      hex
    )
  const png = () => page.locator('#plant canvas').evaluate((c) => c.toDataURL())
  const original = await png()
  assert.equal(await mode(), 'system')
  assert.equal(await get(), '#39e6be')
  assert.equal(await root.evaluate((el) => getComputedStyle(el).colorScheme), 'light')
  assert.equal(await page.locator('meta[name=theme-color]').getAttribute('content'), await get('canvas'))
  await page.emulateMedia({ colorScheme: 'dark' })
  await waitForAccent('#69f5d0')
  assert.equal(await mode(), 'system')
  await page.emulateMedia({ colorScheme: 'light' })
  await waitForAccent('#39e6be')

  const panel = page.locator('#colorsPanel')
  const toggle = page.locator('#paletteToggle')
  await toggle.click()
  await panel.waitFor()
  const iris = createPalette(palettePresets.find((p) => p.id === 'iris'))
  await panel.locator('[data-preset=iris]').click()
  await waitForAccent(iris.light.accent)
  assert.equal(await get('secondary'), iris.light.secondary)
  assert.notEqual(await png(), original)
  assert.equal(await get('accent', '#follow'), iris.light.accent)
  assert.equal(await page.locator('meta[name=theme-color]').getAttribute('content'), iris.light.canvas)
  await panel.getByRole('radio', { name: '深色' }).click()
  await waitForAccent(iris.dark.accent)
  assert.equal(await mode(), 'dark')
  await page.keyboard.press('Escape')
  assert.ok(await panel.isHidden())
  await page.reload()
  await page.locator('#plant canvas').waitFor()
  assert.equal(await mode(), 'dark')
  assert.equal(await get(), iris.dark.accent)
  await toggle.click()
  await panel.getByRole('radio', { name: '跟随系统' }).click()
  await waitForAccent(iris.light.accent)
  await panel.locator('[data-more-colors]').click()
  const editor = page.locator('#themes')
  await editor.waitFor()
  const field = (key) => editor.locator('[data-color-key="' + key + '"] input[type=text]')
  const set = async (key, hex) => {
    const input = field(key)
    await input.fill(hex)
    await input.press('Tab')
  }
  await set('primary', '#ffd123')
  const sun = createPalette('#ffd123')
  assert.equal(await get(), sun.light.accent)
  assert.equal(await get('secondary'), sun.light.secondary)
  assert.equal(await get('accent', '[data-preview-palette][data-grow-theme="dark"]'), sun.dark.accent)
  assert.ok(contrastRatio(await get(), await get('on-accent')) >= 4.5)
  await set('secondary', '#2244aa')
  assert.equal(await get('secondary'), '#2244aa')
  assert.equal(await editor.locator('[data-auto-color]').evaluate((el) => el.checked), false)
  await set('primary', '#7799ff')
  assert.equal(await get('secondary'), '#2244aa')
  await editor.locator('[data-preset=pine]').click()
  await editor.locator('[data-preset=iris]').click()
  assert.equal(await get(), '#7799ff')
  assert.equal(await get('secondary'), '#2244aa')
  await editor.locator('[data-generate]').click()
  assert.equal(await get('secondary'), createPalette('#7799ff').light.secondary)
  await editor.locator('[data-undo]').click()
  assert.equal(await get('secondary'), '#2244aa')
  await editor.locator('[data-advanced]').click()
  const danger = await get('danger')
  await set('danger', '#b40070')
  assert.notEqual(await get('danger'), danger)
  await editor.locator('[data-role=fg]').click()
  const previous = await get('fg')
  await field('role').fill('#ffffff')
  await editor.locator('[data-fine-alert]').waitFor()
  assert.equal(await get('fg'), previous)
  await set('role', '#172338')
  assert.equal(await get('fg'), '#172338')
  await editor.locator('[data-inherit]').click()
  assert.equal(await get('fg'), previous)
  const sample = editor.locator('[data-palette-code]')
  assert.match(await sample.evaluate((el) => el.code), /--grow-secondary: #2244aa;/)
  await editor.locator('[data-format]').getByRole('radio', { name: 'JS', exact: true }).click()
  assert.match(await sample.evaluate((el) => el.code), /applyPalette\(/)
  await editor.locator('[data-format]').getByRole('radio', { name: 'JSON' }).click()
  const data = JSON.parse(await sample.evaluate((el) => el.code))
  assert.equal(data.light.accent, '#7799ff')
  assert.equal(data.dark.accent, await get('accent', '[data-preview-palette][data-grow-theme="dark"]'))
  const download = page.waitForEvent('download')
  await editor.locator('[data-download]').click()
  const file = await download
  assert.equal(file.suggestedFilename(), 'grow-iris.json')
  assert.deepEqual(JSON.parse(await readFile(await file.path(), 'utf8')), data)
  await editor.locator('[data-min-add]').first().click()
  assert.deepEqual(await editor.locator('[data-minutes]').allTextContents(), ['30', '30'])
  await page.reload()
  await editor.waitFor()
  assert.equal(await mode(), 'system')
  assert.equal(await get(), '#7799ff')
  await editor.locator('[data-reset-preset]').click()
  assert.equal(await get(), iris.light.accent)
  await page.setViewportSize({ width: 320, height: 710 })
  await page.waitForTimeout(80)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
}

export async function testThemeTouch(page, base) {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  await page.goto(base)
  await page.locator('#plant canvas').waitFor()
  const scheme = () => page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)
  assert.equal(await scheme(), 'light')
  await page.locator('#paletteToggle').tap()
  const layer = page.locator('#colorsPanel')
  await layer.locator('[data-preset=peach]').tap()
  assert.equal(
    await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--grow-accent').trim()
    ),
    '#f76b56'
  )
  await layer.locator('[data-dismiss]').tap()
  await page.locator('#theme').tap()
  assert.equal(await scheme(), 'dark')
  await page.locator('#paletteToggle').tap()
  await layer.getByRole('radio', { name: '跟随系统' }).tap()
  assert.equal(await scheme(), 'light')
  await page.reload()
  await page.locator('#plant canvas').waitFor()
  assert.equal(await scheme(), 'light')
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.waitForFunction(() => getComputedStyle(document.documentElement).colorScheme === 'dark')
  assert.equal(await page.locator('html').getAttribute('data-grow-theme'), 'system')
}

// Hold the app module back to verify the HTML/CSS path that paints first,
// including when a WebView denies access to localStorage.
export async function testFirstPaint(page, base) {
  await page.setViewportSize({ width: 390, height: 844 })
  const app = new URL('app.js', base).href
  await page.route(app, (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }))
  const read = () =>
    page.evaluate(() => {
      const root = document.documentElement,
        css = getComputedStyle(root)
      return [
        root.dataset.growTheme,
        css.colorScheme,
        css.getPropertyValue('--grow-canvas').trim(),
        document.querySelector('meta[name=theme-color]').content,
        document.querySelector('main').childElementCount
      ]
    })
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto(base)
  assert.deepEqual(await read(), ['system', 'light', '#f9fcfb', '#f9fcfb', 0])
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.reload()
  assert.deepEqual(await read(), ['system', 'dark', '#080c0c', '#080c0c', 0])
  const iris = createPalette(palettePresets.find((p) => p.id === 'iris'))
  await page.evaluate((colors) => {
    localStorage.setItem('grow-ui:theme', 'light')
    localStorage.setItem('grow-ui:palette:v1', JSON.stringify({ active: 'iris', profiles: {}, colors }))
  }, iris)
  await page.reload()
  assert.deepEqual(await read(), ['light', 'light', iris.light.canvas, iris.light.canvas, 0])
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw Error('no browser storage')
      }
    })
  )
  await page.emulateMedia({ colorScheme: 'light' })
  await page.reload()
  assert.deepEqual(await read(), ['system', 'light', '#f9fcfb', '#f9fcfb', 0])
  await page.unroute(app)
  await page.reload()
  await page.locator('#plant').waitFor()
  assert.equal(await page.locator('html').getAttribute('data-grow-theme'), 'system')
  await page.locator('#paletteToggle').tap()
  await page.locator('#colorsPanel [data-preset=iris]').tap()
  await page.locator('#colorsPanel [data-palette-alert]').waitFor()
  assert.equal(
    await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--grow-accent').trim()
    ),
    iris.light.accent
  )
}
