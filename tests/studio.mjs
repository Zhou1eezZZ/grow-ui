import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const storage = 'grow-ui:studio:v1'

async function scopeContract(page) {
  const report = await page.evaluate(async () => {
    const {
      studioDefaults,
      studioCSS,
      parseStudioScheme,
      readStudioScheme,
      validateStudioScheme,
      applyStudioScheme
    } = await import('./studio-scheme.js')
    const { applyPalette, resetPalette } = await import('./colors.js')
    const failures = []
    const compare = (key, left, right) => {
      if (JSON.stringify(left) !== JSON.stringify(right)) failures.push([key, left, right])
    }
    compare('unwritten', readStudioScheme(), null)
    const design = {
      ...studioDefaults,
      primary: '#2374ed',
      secondary: '#f28640',
      radius: 22,
      spacing: 20,
      iconStroke: 2.25,
      iconCorner: 'sharp',
      elasticity: 85,
      intensity: 56
    }
    const bad = [
      null,
      [],
      {},
      { ...design, version: 2 },
      { ...design, unknown: '?' },
      { ...design, font: 'url(https://example.invalid/)' },
      { ...design, iconCorner: '__proto__' },
      { ...design, primary: 'red;' },
      { ...design, secondary: 'var(--private)' },
      { ...design, radius: 29 },
      { ...design, spacing: '12' },
      { ...design, iconStroke: 1.42 },
      { ...design, elasticity: 101 },
      { ...design, intensity: -1 }
    ]
    for (const input of bad) {
      try {
        parseStudioScheme(JSON.stringify(input))
        failures.push('accepted malformed scheme')
      } catch {}
    }
    for (const text of [
      '',
      '{',
      ' '.repeat(17000) + JSON.stringify(design),
      JSON.stringify(design).replace('{', '{"__proto__":{},')
    ]) {
      try {
        parseStudioScheme(text)
        failures.push('accepted invalid input')
      } catch {}
    }
    try {
      validateStudioScheme({ ...design, radius: NaN })
      failures.push('non-finite radius')
    } catch {}
    const panel = document.createElement('section'),
      cssPanel = document.createElement('section')
    const style = document.createElement('style')
    document.body.append(panel, cssPanel)
    const release = applyStudioScheme(panel, design)
    cssPanel.toggleAttribute('data-grow-studio', true)
    style.textContent = studioCSS(design)
    document.head.append(style)
    const read = (node) => {
      const cs = getComputedStyle(node)
      return [
        'font-family',
        'color',
        '--grow-radius-panel',
        '--grow-space-3',
        '--grow-gap',
        '--grow-time-spring',
        '--grow-spring',
        '--grow-motion-amount',
        '--grow-icon-cap',
        '--grow-icon-join',
        '--grow-icon-stroke',
        '--grow-accent',
        '--grow-secondary',
        '--grow-fg',
        '--grow-muted',
        '--grow-canvas',
        '--grow-surface'
      ].map((k) => cs.getPropertyValue(k).trim())
    }
    for (const mode of ['light', 'dark', 'system']) {
      panel.dataset.growTheme = cssPanel.dataset.growTheme = mode
      compare(mode, read(panel), read(cssPanel))
    }
    style.remove()
    cssPanel.remove()
    release()
    release()
    compare('no retained studio attribute', panel.hasAttribute('data-grow-studio'), false)
    compare('no retained declarations', panel.style.length, 0)
    compare('preserve existing appearance', panel.dataset.growTheme, 'system')
    panel.style.setProperty('--grow-radius-panel', '38px', 'important')
    panel.style.setProperty('--unrelated-token', '777')
    const base = read(panel)
    applyPalette('#ac3044', panel)
    const original = read(panel)
    const revision = panel.getAttribute('data-grow-palette')
    const old = applyStudioScheme(panel, studioDefaults)
    const latest = applyStudioScheme(panel, design)
    const newStyle = read(panel)
    old()
    old()
    compare('out-of-order release', read(panel), newStyle)
    panel.style.opacity = '.89'
    latest()
    compare('restored previous style', read(panel), original)
    compare('palette revision', panel.getAttribute('data-grow-palette'), revision)
    compare('previous priority', panel.style.getPropertyPriority('--grow-radius-panel'), 'important')
    compare('unrelated variable', panel.style.getPropertyValue('--unrelated-token'), '777')
    compare('unrelated edit', Number(panel.style.opacity), 0.89)
    resetPalette(panel)
    compare('can still reset original palette', read(panel), base)
    const shadow = panel.attachShadow({ mode: 'open' })
    const nested = document.createElement('section')
    shadow.append(nested)
    nested.dataset.growTheme = 'light'
    const clean = applyStudioScheme(nested, design)
    compare(
      'shadow palette',
      getComputedStyle(nested).getPropertyValue('--grow-accent').trim(),
      design.primary
    )
    clean()
    panel.remove()
    return failures
  })
  assert.deepEqual(report, [])
}

async function exportText(page, format) {
  const dialog = page.locator('#studioExportDialog')
  await dialog.locator('#studioFormat grow-option[value="' + format + '"]').click()
  const code = await dialog.locator('#studioCode').evaluate((el) => el.code)
  await dialog.locator('#studioCode [part=copy]').click()
  await page.waitForFunction((value) => window.studioCopied === value, code)
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    dialog.locator('#studioDownload').click()
  ])
  assert.equal(download.suggestedFilename(), 'grow-studio.' + format)
  assert.equal(await readFile(await download.path(), 'utf8'), code)
  await download.delete()
  return code
}

export async function testStudio(page, base) {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })
  const outside = []
  const request = (r) => {
    const url = new URL(r.url())
    if (/^https?:/.test(url.protocol) && url.origin !== new URL(base).origin) outside.push(r.url())
  }
  page.on('request', request)
  const editor = page.locator('#studio')
  const find = (id) => editor.locator('#' + id)
  const select = (id, value) =>
    find(id)
      .locator('grow-option[value="' + value + '"]')
      .click()
  const input = (key) => editor.locator('[data-studio-key="' + key + '"] input[type=range]')
  const saved = () => page.evaluate(async () => (await import('./studio-scheme.js')).readStudioScheme())
  const rootState = () =>
    page.evaluate(() => {
      const root = document.documentElement
      return [
        root.getAttribute('data-grow-palette'),
        root.dataset.growTheme,
        localStorage.getItem('grow-ui:palette:v1'),
        ...[
          '--grow-accent',
          '--grow-secondary',
          '--grow-icon-stroke',
          '--grow-radius-panel',
          '--grow-space-3'
        ].map((key) => getComputedStyle(root).getPropertyValue(key))
      ]
    })
  try {
    await page.goto(base + '#guide')
    await page.locator('main[data-route="guide"]').waitFor()
    await page.evaluate((key) => {
      localStorage.removeItem(key)
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: async (s) => {
            window.studioCopied = s
          }
        }
      })
    }, storage)
    const outer = await rootState()
    await page.evaluate(() => {
      location.hash = 'studio'
    })
    await editor.waitFor()
    await scopeContract(page)
    assert.equal(await editor.locator('h1').count(), 1)
    assert.equal(await editor.evaluate((el) => el.querySelectorAll('button,input,select,textarea').length), 0)
    assert.ok(await find('studioUndo').locator('button').isDisabled())
    await editor.locator('[data-studio-palette=iris]').click()
    assert.equal(await find('studioPaletteName').textContent(), '鸢尾')
    assert.equal(await saved(), null)
    await find('studioUndo').click()
    assert.equal(await find('studioPaletteName').textContent(), '薄荷')
    await find('studioRedo').click()
    assert.equal(await find('studioPaletteName').textContent(), '鸢尾')
    for (const [key, value] of [
      ['primary', '#1769db'],
      ['secondary', '#f59442']
    ]) {
      const entry = editor.locator('[data-studio-key="' + key + '"] input[type=text]')
      await entry.fill(value)
      await entry.press('Enter')
    }
    await select('studioFont', 'serif')
    await select('studioCorner', 'sharp')
    await input('radius').press('End')
    await input('spacing').press('Home')
    await input('iconStroke').press('End')
    await input('elasticity').press('End')
    await input('intensity').press('End')
    await select('studioTheme', 'light')
    const values = await page.evaluate(() => {
      const node = (id) => document.getElementById(id)
      const cs = (id) => getComputedStyle(node(id))
      const svg = getComputedStyle(
        node('tripLike').querySelector('grow-icon').shadowRoot.querySelector('svg')
      )
      return [
        cs('studioScreen').getPropertyValue('--grow-accent').trim(),
        cs('studioScreen').getPropertyValue('--grow-secondary').trim(),
        cs('tripHero').borderTopLeftRadius,
        cs('tripExplore').paddingLeft,
        cs('tripPrice').fontFamily.split(',')[0],
        svg.strokeWidth,
        svg.strokeLinecap,
        svg.strokeLinejoin,
        cs('studioScreen').getPropertyValue('--grow-motion-amount').trim(),
        cs('studioScreen').getPropertyValue('--grow-spring').trim().startsWith('linear(')
      ]
    })
    assert.deepEqual(values, [
      '#1769db',
      '#f59442',
      '28px',
      '10px',
      'Georgia',
      '3px',
      'square',
      'miter',
      '1',
      true
    ])
    assert.deepEqual(await rootState(), outer)
    assert.match(await find('studioTiming').textContent(), /16[.]1%/)
    await select('studioTheme', 'dark')
    assert.equal(await find('studioScreen').getAttribute('data-grow-theme'), 'dark')
    assert.deepEqual(await rootState(), outer)
    const changed = await page.evaluate(async () => {
      document.querySelector('#studioPlay').click()
      const img = document.getElementById('tripArt')
      for (let n = 0; n < 18; n++) {
        await new Promise((resolve) => requestAnimationFrame(resolve))
        if (new DOMMatrix(getComputedStyle(img).transform).a > 1.02) return true
      }
      return false
    })
    assert.ok(changed, 'the motion preview should drive the phone itself')

    await editor.locator('[data-studio-key=radius]').evaluate((field) => {
      for (const value of [21, 22, 23]) {
        field.value = value
        field.dispatchEvent(new Event('input'))
      }
      field.dispatchEvent(new Event('change'))
    })
    await find('studioUndo').click()
    assert.equal(await input('radius').inputValue(), '28')
    await find('studioRedo').click()
    assert.equal(await input('radius').inputValue(), '23')
    await find('studioFont').getByRole('radio', { name: '衬线' }).press('Control+z')
    assert.equal(await input('radius').inputValue(), '28')
    await find('studioFont').getByRole('radio', { name: '衬线' }).press('Control+Shift+z')
    assert.equal(await input('radius').inputValue(), '23')

    // A travel selection changes the phone only. No booking or payment leaves the page.
    await select('tripSelect', 'dune')
    await find('tripWeekend').locator('input').press('Space')
    await page.waitForFunction(
      () => document.getElementById('tripPrice').textContent.replace(/[^0-9]/g, '') === '3620'
    )
    await find('tripLike').click()
    await find('tripPlan').click()
    await editor.locator('[data-trip-page=plan]').click()
    await editor.locator('[data-trip-entry=dune]').click()
    assert.equal(await find('tripLike').getAttribute('aria-pressed'), 'true')
    assert.equal(await find('tripPlan').getAttribute('aria-pressed'), 'true')
    await editor.locator('[data-trip-page=saved]').click()
    assert.equal(await editor.locator('[data-trip-entry]').count(), 2)
    await editor.locator('[data-trip-entry=tide]').click()
    assert.equal(await find('tripName').textContent(), '大西洋逐浪')
    assert.equal(await saved(), null)
    await find('studioExport').click()
    const css = await exportText(page, 'css')
    assert.ok(
      css.includes('--grow-light-accent: #1769db;') &&
        css.includes('--grow-dark-accent:') &&
        css.includes('--grow-radius-panel: 23px;')
    )
    const json = JSON.parse(await exportText(page, 'json'))
    assert.deepEqual(json, {
      version: 1,
      primary: '#1769db',
      secondary: '#f59442',
      font: 'serif',
      radius: 23,
      spacing: 10,
      iconStroke: 3,
      iconCorner: 'sharp',
      elasticity: 100,
      intensity: 100
    })
    await find('studioCloseExport').click()
    await find('studioSave').click()
    assert.deepEqual(await saved(), json)
    await find('studioReset').click()
    assert.equal(await find('studioPaletteName').textContent(), '薄荷')
    assert.deepEqual(await saved(), json)
    await find('studioRestore').click()
    assert.equal(await input('radius').inputValue(), '23')
    await find('studioReset').click()
    await find('studioImport').click()
    await find('studioImportDialog').locator('dialog[open]').waitFor()
    const text = find('studioText').locator('textarea')
    const file = find('studioFile').locator('input[type=file]')
    // Round-trip the exact downloaded data through the paste editor.
    await text.fill(JSON.stringify(json, null, 2))
    await find('studioApplyImport').click()
    assert.equal(await input('radius').inputValue(), '23')
    await find('studioImport').click()
    await find('studioImportDialog').locator('dialog[open]').waitFor()
    await text.fill(JSON.stringify({ ...json, font: 'var(--untrusted)' }))
    await find('studioApplyImport').click()
    assert.match(await find('studioImportError').textContent(), /字体/)
    assert.deepEqual(await saved(), json)
    await file.setInputFiles({
      name: 'large.json',
      mimeType: 'application/json',
      buffer: Buffer.alloc(17000)
    })
    await page.waitForFunction(() =>
      document.getElementById('studioImportError').textContent.includes('16 KB')
    )
    assert.ok(await find('studioApplyImport').locator('button').isDisabled())
    // A pending disk read cannot replace newer, manually edited text.
    await page.evaluate(() => {
      const original = File.prototype.text
      File.prototype.text = function () {
        if (this.name !== 'slow.json') return original.call(this)
        return new Promise((resolve) => {
          window.finishOldStudioRead = () => {
            File.prototype.text = original
            resolve('stale')
          }
        })
      }
    })
    await file.setInputFiles({ name: 'slow.json', mimeType: 'application/json', buffer: Buffer.from('{}') })
    await page.waitForFunction(() => typeof window.finishOldStudioRead === 'function')
    await text.fill('manual')
    await page.evaluate(() => finishOldStudioRead())
    assert.equal(await text.inputValue(), 'manual')
    const imported = { ...json, font: 'rounded', radius: 8, spacing: 14 }
    await file.setInputFiles({
      name: 'studio.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(imported))
    })
    await page.waitForFunction(() => document.getElementById('studioText').value.includes('rounded'))
    await find('studioApplyImport').click()
    assert.equal(await input('radius').inputValue(), '8')
    assert.deepEqual(await saved(), json)
    await find('studioUndo').click()
    assert.equal(await input('radius').inputValue(), '23')
    await find('studioRedo').click()
    assert.equal(await input('radius').inputValue(), '8')
    // A storage failure leaves the draft editable and the saved scheme untouched.
    await page.evaluate((key) => {
      const write = Storage.prototype.setItem
      Storage.prototype.setItem = function (name, ...args) {
        if (name === key) throw new DOMException('quota', 'QuotaExceededError')
        return write.call(this, name, ...args)
      }
      window.restoreStudioStorage = () => {
        Storage.prototype.setItem = write
      }
    }, storage)
    await find('studioSave').click()
    assert.deepEqual(await saved(), json)
    assert.equal(await input('radius').inputValue(), '8')
    assert.ok(await find('studioSave').locator('button').isEnabled())
    await page.evaluate(() => restoreStudioStorage())
    await page.reload()
    await editor.waitFor()
    assert.equal(await input('radius').inputValue(), '23')
    assert.deepEqual(await saved(), json)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForFunction(() => document.querySelector('#studioPlay').disabled)
    assert.equal(
      await find('studioScreen').evaluate((el) => el.style.getPropertyValue('--grow-time-spring')),
      '0ms'
    )
    await find('tripNext').click()
    assert.equal(
      await find('tripPrice')
        .textContent()
        .then((s) => s.replace(/[^0-9]/g, '')),
      '1920'
    )
    assert.equal((await saved()).intensity, 100)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.waitForFunction(() => !document.querySelector('#studioPlay').disabled)
    await page.setViewportSize({ width: 320, height: 744 })
    await page.evaluate(() => scrollTo(0, 0))
    assert.ok(await find('studioScreen').isVisible())
    assert.ok(await find('studioDetails').isHidden())
    await select('studioPane', 'edit')
    assert.ok(await find('studioScreen').isHidden())
    await input('spacing').press('End')
    await input('intensity').press('Home')
    assert.equal(await find('studioTiming').textContent(), '即时切换')
    await select('studioPane', 'preview')
    await page.waitForFunction(() => scrollY < 5)
    const narrow = await page.evaluate(() => {
      const screen = document.getElementById('studioScreen')
      const body = document.getElementById('tripExplore')
      return [
        document.documentElement.scrollWidth <= innerWidth + 1,
        screen.scrollWidth <= screen.clientWidth + 1,
        body.scrollHeight <= body.clientHeight + 1,
        document.getElementById('tripNav').getBoundingClientRect().bottom <= innerHeight + 1
      ]
    })
    assert.deepEqual(narrow, [true, true, true, true])
    await find('tripPlan').locator('button').press('Enter')
    assert.equal(await find('tripPlan').getAttribute('aria-pressed'), 'true')
    if (page.context().browser()?.browserType().name() === 'chromium') {
      const cd = await page.context().newCDPSession(page)
      try {
        await cd.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 })
        const tap = async (loc) => {
          await loc.scrollIntoViewIfNeeded()
          const { x, y, width, height } = await loc.boundingBox()
          await cd.send('Input.dispatchTouchEvent', {
            type: 'touchStart',
            touchPoints: [{ x: x + width / 2, y: y + height / 2 }]
          })
          await cd.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
        }
        await tap(find('tripLike'))
        await page.waitForFunction(
          () => document.getElementById('tripLike').getAttribute('aria-pressed') === 'false'
        )
        await tap(find('studioPane').locator('grow-option[value=edit]'))
        await find('studioFoundation').waitFor()
        await tap(editor.locator('[data-studio-palette=peach]'))
        await page.waitForFunction(() => document.getElementById('studioPaletteName').textContent === '珊瑚')
        await tap(find('studioPane').locator('grow-option[value=preview]'))
        await find('studioScreen').waitFor()
      } finally {
        await cd.send('Emulation.setTouchEmulationEnabled', { enabled: false })
        await cd.detach()
      }
    }
    await page.evaluate(() => {
      window.priorScreen = document.getElementById('studioScreen')
      location.hash = 'guide'
    })
    await page.locator('main[data-route="guide"]').waitFor()
    assert.deepEqual(
      await page.evaluate(() => [
        priorScreen.hasAttribute('data-grow-studio'),
        priorScreen.hasAttribute('data-grow-palette'),
        priorScreen.style.getPropertyValue('--grow-font')
      ]),
      [false, false, '']
    )
    assert.deepEqual(await rootState(), outer)
    assert.deepEqual(outside, [])
  } finally {
    page.off('request', request)
    await page.emulateMedia({ colorScheme: null, reducedMotion: null })
  }
}
