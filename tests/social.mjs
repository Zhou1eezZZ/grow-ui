import assert from 'node:assert/strict'

export async function testSocial(page, base) {
  let requests = 0
  await page.route(base + 'retry-test.svg', (route) =>
    route.fulfill({
      contentType: 'image/svg+xml',
      headers: { 'cache-control': 'no-store' },
      body:
        ++requests === 1
          ? 'invalid'
          : '<svg xmlns="http://www.w3.org/2000/svg" width="60" height="20"><rect width="60" height="20" fill="teal"/></svg>'
    })
  )
  await page.goto(base + 'fixture.html')
  await page.evaluate(async () => {
    document.body.innerHTML = `<main style="width: min(100%, 290px)">
      <grow-avatar id="me" name="陈小雪" status="online" src="data:image/gif;base64,AA=="></grow-avatar>
      <grow-avatar-group max="2" label="成员">
        <grow-avatar name="许明"></grow-avatar><grow-avatar name="Anna Lee"></grow-avatar>
        <grow-avatar name="黎明"></grow-avatar><grow-avatar name="穆言" status="offline"></grow-avatar>
      </grow-avatar-group>
      <grow-favorite aria-label="喜欢" count="128"></grow-favorite>
      <grow-chip selectable removable value="film">胶片</grow-chip>
      <grow-chip selectable>自然</grow-chip>
      <grow-chat-bubble mine time="20:03" status="failed">稍后见</grow-chat-bubble>
      <grow-typing label="正在输入"></grow-typing>
      <div id="scroll" style="height:190px;overflow:auto">
        <div style="height:24px"></div>
        <grow-read-more lines="3"></grow-read-more>
        <div style="height:100px"></div>
      </div>
      <grow-image ratio="2/1" src="./retry-test.svg" alt="测试图片"></grow-image>
      <grow-cell id="settings" href="#settings-panel" label="外观设置">
        <span slot="leading" aria-hidden="true">✦</span>
      </grow-cell>
      <grow-cell label="每周提醒" description="每周五更新">
        <grow-switch slot="trailing" aria-label="每周提醒"></grow-switch>
      </grow-cell>
      <grow-number id="count" duration="180" locale="en-US" value="9999" min-digits="7"></grow-number>
    </main>`
    document.querySelector('grow-read-more').textContent = '清晨的光从树叶中穿过。\n'.repeat(20)
    await import('./social.js')
    window.actions = []
    for (const type of ['toggle', 'change', 'remove', 'retry'])
      document.body.addEventListener(type, (e) => {
        if (e.composed) actions.push([e.target.localName, type, e.detail])
      })
  })
  const events = () => page.evaluate(() => window.actions.splice(0))
  const button = (name) => page.getByRole('button', { name, exact: true })
  const avatar = page.locator('#me')
  await page.waitForFunction(() => document.querySelector('#me').state === 'error')
  assert.equal(await avatar.locator('[part=initials]').textContent(), '小雪')
  assert.equal(await page.getByRole('img', { name: '陈小雪，在线' }).count(), 1)
  await avatar.evaluate((el) => {
    el.src = './assets/dune.webp'
  })
  await page.waitForFunction(() => document.querySelector('#me').state === 'ready')
  assert.equal(await avatar.locator('img').evaluate((el) => el.naturalWidth > 0), true)
  await avatar.evaluate((el) => {
    el.name = 'Lee Sam'
    el.src = ''
  })
  assert.equal(await avatar.locator('[part=initials]').textContent(), 'LS')
  const group = page.locator('grow-avatar-group')
  assert.equal(await group.evaluate((el) => el.hiddenCount), 2)
  assert.equal(await page.getByRole('img', { name: '黎明' }).count(), 0)
  const more = group.locator('[part=more]')
  await more.press('Enter')
  assert.match(await group.locator('[part=list]').textContent(), /黎明.*穆言.*离线/)
  await more.press('Escape')
  assert.equal(await group.evaluate((el) => el.expanded), false)
  assert.equal(await more.evaluate((el) => el.matches(':focus')), true)
  assert.deepEqual(await events(), [
    ['grow-avatar-group', 'toggle', { expanded: true, hiddenCount: 2 }],
    ['grow-avatar-group', 'toggle', { expanded: false, hiddenCount: 2 }]
  ])
  await group.evaluate((el) => (el.max = 4))
  assert.equal(await more.isVisible(), false)
  assert.equal(await page.getByRole('img', { name: '黎明' }).count(), 1)

  const favorite = page.locator('grow-favorite')
  await button('喜欢 128').click()
  assert.equal(await button('喜欢 129').getAttribute('aria-pressed'), 'true')
  await button('喜欢 129').press('Space')
  assert.deepEqual(await events(), [
    ['grow-favorite', 'change', { checked: true, count: 129 }],
    ['grow-favorite', 'change', { checked: false, count: 128 }]
  ])
  await favorite.evaluate((el) => {
    el.checked = true
    el.count = 0
    el.click()
    el.disabled = true
    el.click()
  })
  assert.deepEqual(await events(), [['grow-favorite', 'change', { checked: false, count: 0 }]])
  assert.equal(await button('喜欢 0').isDisabled(), true)

  const chip = page.locator('grow-chip').first()
  await button('胶片').click()
  assert.equal(await chip.evaluate((el) => el.selected), true)
  await chip.evaluate((el) => el.addEventListener('remove', (e) => e.preventDefault(), { once: true }))
  await button('移除胶片').click()
  assert.equal(await page.locator('grow-chip').count(), 2)
  await button('胶片').press('Delete')
  assert.equal(await page.locator('grow-chip').count(), 1)
  assert.equal(await button('自然').evaluate((el) => el.matches(':focus')), true)
  assert.deepEqual(await events(), [
    ['grow-chip', 'change', { value: 'film', selected: true }],
    ['grow-chip', 'remove', { value: 'film' }],
    ['grow-chip', 'remove', { value: 'film' }]
  ])
  const bubble = page.locator('grow-chat-bubble')
  await bubble.locator('[part=retry]').click()
  assert.equal((await events())[0][0], 'grow-chat-bubble')
  await bubble.evaluate((el) => (el.status = 'sent'))
  assert.equal(await bubble.locator('[part=status]').textContent(), '已发送')
  assert.equal(await bubble.locator('[part=retry]').isVisible(), false)
  assert.equal(await bubble.textContent(), '稍后见')
  const typing = page.locator('grow-typing')
  assert.equal(await typing.locator('i').count(), 25)
  await typing.evaluate((el) => {
    el.dots = true
    el.paused = true
  })
  assert.equal(await typing.locator('i').count(), 3)
  assert.equal(
    await typing
      .locator('i')
      .first()
      .evaluate((el) => getComputedStyle(el).animationPlayState),
    'paused'
  )

  const moreText = page.locator('grow-read-more')
  await button('展开全文').waitFor()
  const height = await moreText.evaluate((el) => el.offsetHeight)
  await button('展开全文').click()
  await page.waitForFunction(() => document.querySelector('grow-read-more').offsetHeight > 425)
  await page.locator('#scroll').evaluate((el) => (el.scrollTop = el.scrollHeight))
  await button('收起全文').click()
  await page.waitForFunction((h) => document.querySelector('grow-read-more').offsetHeight === h, height)
  assert.equal(await page.locator('#scroll').evaluate((el) => el.scrollTop), 0)
  assert.deepEqual(await events(), [
    ['grow-read-more', 'toggle', { expanded: true }],
    ['grow-read-more', 'toggle', { expanded: false }]
  ])
  await moreText.evaluate((el) => {
    el.append(document.createElement('button'))
  })
  await button('展开全文').waitFor({ state: 'hidden' })
  await moreText.evaluate((el) => {
    el.textContent = '短段落'
  })
  assert.equal(await moreText.evaluate((el) => el.collapsible), false)

  const image = page.locator('grow-image')
  await image.locator('[part=retry]').waitFor()
  const frame = await image.boundingBox()
  assert.ok(Math.abs(frame.width / frame.height - 2) < 0.02)
  await image.locator('[part=retry]').click()
  await page.waitForFunction(() => document.querySelector('grow-image').state === 'ready')
  assert.equal(requests, 2)
  assert.equal((await image.boundingBox()).height, frame.height)
  assert.equal(await page.getByRole('img', { name: '测试图片' }).count(), 1)
  await image.evaluate((el) => {
    el.src = 'data:image/gif;base64,AA=='
    el.src = './assets/tide.webp'
    el.alt = '海浪'
  })
  await page.waitForFunction(() => document.querySelector('grow-image').state === 'ready')
  assert.equal(await page.getByRole('img', { name: '海浪' }).count(), 1)
  assert.deepEqual(await events(), [['grow-image', 'retry', { src: './retry-test.svg' }]])

  const cell = page.locator('#settings')
  assert.equal(await page.getByRole('link', { name: '外观设置' }).count(), 1)
  await cell.evaluate((el) => {
    el.href = ''
    el.button = true
  })
  assert.equal(await button('外观设置').isVisible(), true)
  await cell.evaluate((el) => {
    el.disabled = true
  })
  assert.equal(await button('外观设置').isDisabled(), true)
  const toggle = page.getByRole('switch', { name: '每周提醒' })
  await toggle.press('Space')
  assert.equal(await toggle.isChecked(), true)

  const counter = page.locator('#count')
  assert.equal(await counter.evaluate((el) => el.formatted), '9,999')
  const reserved = await counter.evaluate((el) => el.offsetWidth)
  await counter.evaluate((el) => (el.value = 10000))
  assert.equal(await counter.locator('[part=value]').textContent(), '10,000')
  assert.equal(await counter.locator('[part=motion]').getAttribute('aria-hidden'), 'true')
  await counter.evaluate((el) => {
    el.value = 23999
    el.value = 7
  })
  await counter.locator('[part=motion]').waitFor({ state: 'hidden' })
  assert.equal(await counter.locator('[part=number]').evaluate((el) => el.textContent.trim()), '7')
  assert.equal(await counter.evaluate((el) => el.offsetWidth), reserved)
  await counter.evaluate((el) => {
    el.compact = true
    el.value = 10000
  })
  assert.equal(await counter.evaluate((el) => el.formatted), '10K')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await counter.locator('[part=motion]').waitFor({ state: 'hidden' })
  await counter.evaluate((el) => {
    el.compact = false
    el.digits = 2
    el.value = 31.25
  })
  assert.equal(await counter.evaluate((el) => el.formatted), '31.25')
  assert.equal(await counter.locator('[part=motion]').isVisible(), false)
  await typing.evaluate((el) => {
    el.paused = false
  })
  assert.equal(
    await typing
      .locator('i')
      .first()
      .evaluate((el) => getComputedStyle(el).animationName),
    'none'
  )

  // Firefox may send pointerdown/up without a click when the hit target
  // is the slot itself. Tap the visible text, not the button padding.
  const touch = await page
    .context()
    .browser()
    .newPage({ hasTouch: true, viewport: { width: 320, height: 720 } })
  try {
    touch.setDefaultTimeout(4000)
    await touch.goto(base + 'fixture.html')
    await touch.evaluate(async () => {
      await import('./social.js')
      document.body.innerHTML =
        '<grow-chip selectable removable>摄影</grow-chip><grow-cell button>查看作品</grow-cell>'
      document.querySelector('grow-cell').onclick = () => (document.body.dataset.visited = 'yes')
    })
    await touch.getByRole('button', { name: '摄影', exact: true }).tap()
    assert.equal(await touch.locator('grow-chip').evaluate((el) => el.selected), true)
    await touch.getByRole('button', { name: '查看作品' }).tap({ position: { x: 28, y: 26 } })
    assert.equal(await touch.locator('body').getAttribute('data-visited'), 'yes')
  } finally {
    await touch.close()
  }
}
