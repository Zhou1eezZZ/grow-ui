import assert from 'node:assert/strict'

export async function testSite(page, base) {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto(base)
  await page.locator('#plant canvas').waitFor()
  const mode = () => page.evaluate(() => document.documentElement.dataset.growTheme)
  assert.equal(await page.locator('[data-demo]').count(), 6)
  await page.locator('[data-pause]').click()
  assert.equal(await page.locator('grow-bloom').evaluate((c) => c.paused), true)
  await page.locator('[data-again]').click()
  assert.equal(await page.locator('grow-bloom').evaluate((c) => c.paused), false)
  await page.locator('#follow').click()
  assert.equal(await page.locator('#follow').innerText(), '已关注')
  await page.locator('#like').click()
  assert.equal(await page.locator('#like').getAttribute('aria-pressed'), 'true')
  assert.equal(await mode(), 'system')
  await page.locator('#theme').click()
  await page.waitForFunction(() => document.documentElement.dataset.growTheme === 'dark')
  await page.reload()
  assert.equal(await mode(), 'dark')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.getByRole('link', { name: '浏览组件' }).click()
  await page.locator('[data-filters]').waitFor()
  const counts = await page.evaluate(async () => {
    const { entries } = await import('./catalog.js')
    return [entries.length, entries.filter((item) => item.group === '表单').length]
  })
  assert.ok(counts[0] >= 110)
  assert.equal(await page.locator('[data-demo]').count(), counts[0])
  await page.locator('[data-filter="表单"]').click()
  assert.equal(await page.locator('[data-demo]:visible').count(), counts[1])
  await page.locator('[data-filter="全部"]').click()
  await page.locator('#openExample').click()
  await page.locator('#createList').click()
  assert.ok(await page.locator('#playlist').getAttribute('error'))
  await page.locator('#playlist input').fill('星空')
  await page.locator('#createList').click()
  await page.getByRole('status').filter({ hasText: '星空' }).waitFor()
  await page.keyboard.press('Control+k')
  await page.locator('#finder input').fill('027')
  await page.locator('#results grow-button[data-result]').first().waitFor()
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => location.hash === '#notes-27/027' && document.getElementById('027'))
  assert.equal(await page.evaluate(() => document.activeElement.id), '027')
  await page.locator('#search').click()
  await page.locator('#finder input').fill('zzzzzz-nothing')
  await page.locator('[data-clear]').click()
  assert.equal(await page.locator('#finder input').inputValue(), '')
  await page.keyboard.press('Escape')
  await page.locator('#finder[open]').waitFor({ state: 'detached' })
  await page.locator('nav grow-button[href="#motion"]').click()
  await page.locator('#lab').waitFor()
  await page.getByRole('radio', { name: '弹性' }).click()
  assert.equal(await page.locator('#damping input').inputValue(), '19')
  await page.locator('#restore').click()
  assert.equal(await page.locator('#ratio').textContent(), '0.75')
  await page.setViewportSize({ width: 375, height: 720 })
  await page.locator('#menu').click()
  await page.locator('#mobileNav grow-button[href="#guide"]').click()
  await page.locator('article h1').waitFor()
  await page.locator('#showContents').click()
  await page.locator('#mobileNav grow-button[href="#api"]').click()
  await page.locator('article grow-code').first().waitFor()
  const list = await page.evaluate(async () => {
    const { entries } = await import('./catalog.js')
    const docs = await (await fetch('./reading/index.json')).json()
    return [
      'home',
      'components',
      'icons',
      'blocks',
      'studio',
      'motion',
      'themes',
      'scenes',
      ...entries.map((i) => 'components/' + i.id),
      ...docs.map((d) => d.slug)
    ]
  })
  await page.setViewportSize({ width: 320, height: 744 })
  for (const path of list) {
    await page.evaluate((s) => {
      location.hash = s
    }, path)
    await page.waitForFunction(
      (s) =>
        document.querySelector('main').dataset.route === s.split('/')[0] &&
        (!s.startsWith('components/') ||
          !!document.querySelector('[data-demo="' + s.split('/')[1] + '"][data-full]')),
      path
    )
    const info = await page.evaluate(() => [
      document.querySelectorAll('main h1').length,
      document.documentElement.scrollWidth <= innerWidth + 1,
      [...document.querySelectorAll('[data-full] [data-sample]')].every(
        (el) => el.scrollWidth <= el.clientWidth + 3
      ),
      document.querySelectorAll('button,input,textarea,select').length
    ])
    assert.deepEqual(info, [1, true, true, 0], path + ' has a mobile layout, one h1 and only grow controls')
  }
}
