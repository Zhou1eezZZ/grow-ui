import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

export async function testStudioBlocks(page, base) {
  const root = page.locator('[data-block=profile]')
  const scheme = page.locator('[data-use-studio]')
  const saved = page.locator('[data-download-block][href^="blob:"]')
  const mode = (value) => page.locator('[data-block-mode] grow-option[value="' + value + '"]').click()
  const source = () => page.locator('[data-block-source] grow-code').evaluate((el) => el.code)
  const styles = (el) =>
    ['--grow-accent', '--grow-radius-panel', '--grow-icon-stroke', '--grow-time-spring'].map((name) =>
      getComputedStyle(el).getPropertyValue(name).trim()
    )
  const calls = []
  page.on('request', (r) => calls.push(new URL(r.url()).pathname))
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })
  await page.goto(base + '#blocks/profile')
  await root.waitFor()
  const initial = await root.evaluate(styles)
  assert.ok(await scheme.isHidden())
  assert.ok(!calls.some((name) => name.includes('studio')))
  await page.locator('nav grow-button[href="#studio"]').click()
  await page.locator('[data-studio-palette=iris]').click()
  await page.locator('[data-studio-key=radius] input').press('End')
  await page.locator('[data-studio-key=iconStroke] input').press('Home')
  await page.locator('#studioSave').click()
  const expected = await page.locator('#studioScreen').evaluate(styles)
  assert.equal(expected[1], '28px')
  assert.notEqual(expected[0], initial[0])
  calls.length = 0
  await page.goto(base + '#blocks/profile')
  await page.reload()
  await scheme.waitFor()
  assert.ok(!calls.some((name) => name.endsWith('/studio.js') || name.endsWith('/studio.css')))
  const privateText = 'only-in-local-draft'
  const bio = root.locator('grow-textarea textarea')
  await bio.fill(privateText)
  await scheme.locator('input').click()
  await saved.waitFor()
  assert.deepEqual(await root.evaluate(styles), expected)
  const firstURL = await saved.getAttribute('href')
  await mode('code')
  assert.ok((await source()).includes('data-grow-studio data-block="profile"'))
  assert.ok(!(await source()).includes(privateText))
  await mode('embed')
  assert.match(await source(), /--grow-radius-panel: 28px/)
  await mode('preview')
  const directory = await mkdtemp(join(tmpdir(), 'grow-studio-'))
  const offline = await page
    .context()
    .browser()
    .newPage({ colorScheme: 'light', reducedMotion: 'no-preference' })
  offline.setDefaultTimeout(8000)
  const issues = []
  offline.on('pageerror', (e) => issues.push(e.message))
  offline.on('request', (r) => {
    if (/^https?:/.test(r.url())) issues.push(r.url())
  })
  async function download() {
    const file = page.waitForEvent('download')
    await saved.click()
    const path = join(directory, 'example.html')
    await (await file).saveAs(path)
    const text = await readFile(path, 'utf8')
    assert.ok(!text.includes(privateText))
    await offline.goto('about:blank')
    await offline.goto(pathToFileURL(path).href)
    await offline.locator('grow-textarea textarea').waitFor()
  }
  try {
    await download()
    const standalone = offline.locator('[data-block=profile]')
    assert.deepEqual(await standalone.evaluate(styles), expected)
    await offline.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
    await offline.waitForFunction(
      () =>
        getComputedStyle(document.querySelector('[data-block]'))
          .getPropertyValue('--grow-time-spring')
          .trim() === '0ms'
    )
    const dark = await standalone.evaluate(styles)
    assert.notEqual(dark[0], expected[0])
    await scheme.locator('input').click()
    assert.deepEqual(await root.evaluate(styles), initial)
    assert.ok(
      await page.evaluate(async (url) => {
        try {
          await fetch(url)
          return false
        } catch {
          return true
        }
      }, firstURL)
    )
    assert.equal(await bio.inputValue(), privateText)
    await page.locator('#paletteToggle').click()
    await page.locator('#colorsPanel [data-preset=peach]').click()
    await page.keyboard.press('Escape')
    await saved.waitFor()
    const peach = await root.evaluate(styles)
    assert.notEqual(peach[0], expected[0])
    assert.notEqual(peach[0], initial[0])
    await offline.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })
    await download()
    assert.deepEqual(await standalone.evaluate(styles), peach)
    await scheme.locator('input').click()
    await saved.waitFor()
    assert.deepEqual(await root.evaluate(styles), expected)
    assert.equal(await bio.inputValue(), privateText)
    const prior = await root.elementHandle()
    await page.locator('[data-block-back]').click()
    await page.locator('[data-block-cards]').waitFor()
    assert.equal(await prior.evaluate((el) => el.hasAttribute('data-grow-studio')), false)
    assert.deepEqual(issues, [])
  } finally {
    await offline.close()
    await rm(directory, { recursive: true, force: true })
  }
}
