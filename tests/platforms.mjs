import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

export async function testPlatformCode(page, base) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(base + '#components/cascader')
  const panel = page.locator('[data-usage]')
  const code = panel.locator('[data-example-code]')
  const tabs = panel.locator('[data-tech-tabs]')
  await code.waitFor()
  const sample = () => code.evaluate((el) => el.code)
  assert.equal(await tabs.evaluate((el) => el.value), 'react')
  assert.match(await sample(), /onChange=.*setLabels/)
  const cases = [
    ['Vue', 'vue', 'vue', '<script setup>'],
    ['Svelte', 'svelte', 'svelte', "from 'svelte'"],
    ['Angular', 'angular', 'ts', 'CUSTOM_ELEMENTS_SCHEMA'],
    ['HTML', 'html', 'html', '<!doctype html>'],
    ['Swift', 'swift', 'swift', 'WKWebView'],
    ['Kotlin', 'kotlin', 'kt', 'loadDataWithBaseURL'],
    ['React', 'react', 'jsx', 'useState']
  ]
  for (const [name, key, ext, signature] of cases) {
    await tabs.getByRole('radio', { name, exact: true }).click()
    const source = await sample()
    assert.ok(source.includes(signature), name)
    if (['html', 'swift', 'kotlin'].includes(key))
      assert.ok(source.includes('"PingFang SC"'), name + ' defines the Chinese font fallback for WebView')
    assert.equal(await code.getAttribute('language'), name)
    assert.ok(page.url().endsWith('?lang=' + key))
    const saved = page.waitForEvent('download')
    await panel.locator('[data-snippet-download]').click()
    const file = await saved
    assert.ok(file.suggestedFilename().endsWith('.' + ext))
    assert.equal((await readFile(await file.path(), 'utf8')).trim(), source)
  }
  await page.setViewportSize({ width: 375, height: 810 })
  const select = panel.locator('[data-tech-select] grow-select')
  await select.locator('[part=trigger]').click()
  await select.locator('[part=item]').filter({ hasText: 'Swift' }).click()
  assert.equal(await code.getAttribute('language'), 'Swift')
  await page.reload()
  await code.waitFor()
  assert.match(await sample(), /loadHTMLString/)
  await page.goto(base + '#components/date-picker?lang=react')
  await page.locator('[data-full][data-demo=date-picker]').waitFor()
  assert.match(await sample(), /useState/)
  assert.equal(await panel.locator('[data-open-demo]').getAttribute('href'), '#demo/date-picker')
  await page.goto(base + '#demo/date-picker')
  await page.locator('[data-standalone]').waitFor()
  assert.equal(await page.locator('body>header').isVisible(), false)
  assert.equal(await page.locator('[data-example-code]').count(), 0)
  await page.locator('grow-date-picker [part=control]').first().click()
  await page.locator('grow-date-picker [part=year-trigger]').first().click()
  await page.locator('grow-date-picker [part=year-input]').first().waitFor()
  await page.keyboard.press('Escape')
  await page.goto(base + '#home')
  await page.locator('#plant').waitFor()
  assert.ok(await page.locator('body>header').isVisible())
}
export async function testStandaloneExamples(page, base) {
  await page.setViewportSize({ width: 360, height: 750 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(base + '#components')
  await page.locator('[data-filters]').waitFor()
  const list = await page.evaluate(async () => (await import('./catalog.js')).entries.map((e) => e.id))
  for (const id of list) {
    await page.evaluate((id) => (location.hash = 'demo/' + id), id)
    const el = page.locator('[data-standalone][data-demo="' + id + '"]')
    await el.waitFor()
    assert.equal(
      await el.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      true,
      'Standalone width ' + id
    )
    assert.equal(
      await el.evaluate(
        (el) => [...el.querySelectorAll('*')].filter((node) => !node.matches(':defined')).length
      ),
      0,
      'Upgrade ' + id
    )
  }
}
