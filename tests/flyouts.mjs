import assert from 'node:assert/strict'
export async function testFlyouts(page, base) {
  await page.goto(base + 'fixture.html')
  await page.evaluate(async () => {
    await import('./flyouts.js')
    document.body.innerHTML = `
    <grow-stack row style="margin-top:60px">
      <grow-tooltip label="收藏" text="添加到稍后">收藏</grow-tooltip>
      <grow-tooltip label="下载" text="保存副本">下载</grow-tooltip>
      <grow-popover label="选项"><grow-switch>字幕</grow-switch></grow-popover>
      <grow-popconfirm label="移除" prompt="继续吗？"></grow-popconfirm>
      <grow-button>外部</grow-button>
    </grow-stack>
    <grow-inbox></grow-inbox>`
  })
  const a = page.locator('grow-tooltip').nth(0),
    b = page.locator('grow-tooltip').nth(1)
  const fly = page.locator('grow-popover')
  await a.hover()
  await page.waitForTimeout(130)
  assert.equal(await a.evaluate((el) => el.open), false)
  await a.locator('[role=tooltip]').waitFor()
  await b.hover()
  await b.locator('[role=tooltip]').waitFor({ timeout: 290 })
  await page.keyboard.press('Escape')
  assert.equal(await b.evaluate((el) => el.open), false)
  await page.mouse.move(0, 0)
  await a.locator('button').focus()
  assert.ok(await a.evaluate((el) => el.open))
  await page.keyboard.press('Escape')
  await fly.locator('[part=trigger]').click()
  await page.getByRole('switch', { name: '字幕' }).click()
  assert.equal(await fly.evaluate((el) => el.open), true)
  await page.keyboard.press('Escape')
  assert.ok(await fly.locator('[part=trigger]').evaluate((b) => b.matches(':focus')))
  const confirm = page.locator('grow-popconfirm')
  await confirm.evaluate((el) => el.addEventListener('confirm', (e) => e.preventDefault(), { once: true }))
  await confirm.locator('[part=trigger]').click()
  assert.ok(await confirm.locator('[part=cancel]').evaluate((b) => b.matches(':focus')))
  await confirm.locator('[part=confirm]').click()
  assert.ok(await confirm.evaluate((el) => el.open))
  await confirm.locator('[part=confirm]').click()
  assert.equal(await confirm.evaluate((el) => el.open), false)
  const inbox = page.locator('grow-inbox')
  await inbox.evaluate((el) => {
    el.items = [
      { id: '1', title: '一', action: '查看' },
      { id: '2', title: '二' },
      { id: '3', title: '三' }
    ]
    el.add({ id: '2', title: '已更新' })
  })
  assert.equal(await inbox.getByRole('listitem').count(), 1)
  await inbox.locator('#toggle').click()
  assert.equal(await inbox.getByRole('listitem').count(), 3)
  await inbox.getByRole('button', { name: '移除 已更新' }).click()
  assert.deepEqual(await inbox.evaluate((el) => [el.unread, el.items.map((x) => x.id)]), [2, ['1', '3']])
  await inbox.getByRole('button', { name: '查看' }).click()
  assert.equal(await inbox.evaluate((el) => el.unread), 1)
  await inbox.getByRole('button', { name: '全部已读' }).click()
  assert.equal(await inbox.evaluate((el) => el.unread), 0)
  await inbox.evaluate((el) => {
    el.clear()
    el.add({ title: '<img onerror=alert(1)>' })
  })
  assert.equal(await inbox.locator('img').count(), 0)
  await page.setViewportSize({ width: 330, height: 485 })
  await fly.evaluate((el) => {
    el.style.cssText = 'position:fixed;right:4px;bottom:4px'
    el.show()
  })
  const rect = await fly.locator('[part=panel]').boundingBox()
  assert.ok(rect.x >= 15 && rect.x + rect.width < 316 && rect.y >= 15)
  await page.mouse.click(3, 3)
  assert.equal(await fly.evaluate((el) => el.open), false)
}
