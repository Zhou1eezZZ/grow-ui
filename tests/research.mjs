import assert from 'node:assert/strict'

export async function testResearch(page, base) {
  await page.goto(base + '#research/s1')
  const list = page.locator('#records')
  await list.waitFor()
  const catalog = await page.evaluate(async () => (await fetch('./reading/sources.json')).json())
  const paired = new Set(catalog.douyin.items.map((i) => i.issue).filter(Boolean))
  const categories = page.locator('#sourceChoice')
  assert.equal(
    await categories.locator('[value="article"]').count(),
    Number(catalog.tips.items.some((t) => !paired.has(t.issue)))
  )
  const pair = categories.locator('[value="pair"]')
  await pair.click()
  const count = page.locator('#recordCount')
  assert.equal(await count.textContent(), paired.size + ' 项')
  for (const [issue, id] of [
    ['036', '7724775274029550883'],
    ['037', '7724775892655951155']
  ]) {
    const link = list.locator('[data-note][href="#notes-34/' + issue + '"]')
    const row = list
      .locator('[data-reference=pair]')
      .filter({ has: page.locator('[data-note][href="#notes-34/' + issue + '"]') })
    assert.equal(await row.locator('grow-button[href="https://www.douyin.com/video/' + id + '"]').count(), 1)
    await link.scrollIntoViewIfNeeded()
    await link.locator('a').focus()
    const state = () =>
      link.evaluate((el) => [el.getBoundingClientRect().top, el.closest('#records').scrollTop])
    const before = await state()
    assert.ok(before[1] > 0)
    await page.keyboard.press('Enter')
    await page.waitForFunction((key) => document.activeElement?.id === key, issue)
    await page.goBack()
    await list.waitFor()
    await page.waitForFunction(
      (id) => document.activeElement?.getAttribute('href') === '#notes-34/' + id,
      issue
    )
    const after = await state()
    assert.ok(
      after.every((n, i) => Math.abs(n - before[i]) < 2),
      JSON.stringify({ before, after })
    )
    assert.equal(await categories.evaluate((el) => el.value), 'pair')
    await page.goForward()
    await page.waitForFunction((key) => document.activeElement?.id === key, issue)
    await page.goBack()
    await list.waitFor()
  }
  await categories.locator('[value=only]').click()
  assert.equal(await list.evaluate((el) => el.scrollTop), 0)
  await page.reload()
  await list.waitFor()
  assert.equal(await categories.evaluate((el) => el.value), 'only')
  assert.equal(
    await list.locator('[data-reference=only]:visible').count(),
    catalog.douyin.items.filter((d) => !d.issue).length
  )
  await page.goto(base + '#home')
  await page.locator('#plant canvas').waitFor()
  await page.goto(base + '#research/s1')
  await list.waitFor()
  assert.equal(await categories.evaluate((el) => el.value), 'all')
  assert.equal(await list.evaluate((el) => el.scrollTop), 0)
}
