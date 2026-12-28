import assert from 'node:assert/strict'

// Uses a touch-enabled browser context, not a UA-string or a device claim.
export async function testTouch(page, base) {
  await page.goto(base)
  await page.locator('#plant canvas').waitFor()
  await page.getByRole('button', { name: '关注', exact: true }).tap()
  await page.getByRole('button', { name: '已关注', pressed: true }).waitFor()
  const switchEl = page.locator('grow-switch[aria-label="消息通知"]')
  const slider = page.locator('[data-audio] input[type="range"]')
  await switchEl.tap()
  assert.equal(await switchEl.evaluate((e) => e.checked), false)
  await switchEl.tap()
  assert.equal(await switchEl.evaluate((e) => e.checked), true)
  const r = await slider.boundingBox()
  await slider.tap({ position: { x: Math.round(r.width * 0.22), y: Math.floor(r.height / 2) } })
  assert.ok(+(await slider.inputValue()) < 35)
  const month = page.getByRole('radio', { name: '月', exact: true })
  await month.tap()
  await page.getByRole('radio', { name: '月', exact: true, checked: true }).waitFor()
  await page.locator('#menu').tap()
  await page.locator('#mobileNav grow-button[href="#research"]').tap()
  await page.locator('#records').waitFor()
  const records = await page.evaluate(async () => {
    const { douyin, tips } = await (await fetch('./reading/sources.json')).json()
    const unique = new Set([...douyin.items, ...tips.items].map((item) => item.note))
    return { total: unique.size, independent: douyin.items.filter((i) => !i.issue).length }
  })
  assert.equal(await page.locator('[data-reference]').count(), records.total)
  await page.getByRole('radio', { name: '抖音独立' }).tap()
  await page.getByRole('radio', { name: '抖音独立', checked: true }).waitFor()
  assert.equal(await page.locator('[data-reference]:visible').count(), records.independent)
  const target = page.locator('[data-reference]:visible [data-note]').first()
  const anchor = await target.getAttribute('href')
  await target.tap()
  await page.waitForFunction(
    (hash) => location.hash === hash && document.activeElement?.id === hash.split('/')[1],
    anchor
  )
  await page.locator('#search').tap()
  await page.locator('#finder input').fill('开关')
  await page.locator('#results grow-button[href="#components/switch"]').first().tap()
  await page.locator('[data-demo=switch][data-full]').waitFor()
  assert.equal(await page.locator('#finder').evaluate((el) => el.open), false)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
}
