import assert from 'node:assert/strict'

export async function testFeedback(page, base) {
  await page.goto(base + 'fixture.html')
  await page.evaluate(async () => {
    document.body.innerHTML = `
      <button id="before">起点</button>
      <grow-alert heading="未同步" closable tone="error">
        检查网络
        <button slot="action" id="retry">重试</button>
      </grow-alert>
      <grow-progress label="照片" value="3" max="4" show-value></grow-progress>
      <grow-spinner label="同步" hidden delay="220"></grow-spinner>
      <grow-skeleton lines="2" avatar label="等待内容"><a href="#finish">内容链接</a></grow-skeleton>
      <grow-empty heading="没有匹配的地点">清空筛选后再试<button slot="action">清除条件</button></grow-empty>
      <grow-result>可以查看相册</grow-result>
      <grow-notice-bar label="消息" style="width:230px">海边摄影展本周六与周日均有导览，来访前请确认自己的预约时间。</grow-notice-bar>
    `
    document.querySelector('#before').focus()
    await import('./feedback.js')
    window.feedbackEvents = []
    for (const type of ['change', 'close', 'beforeclose']) {
      document.body.addEventListener(type, (e) => {
        if (e.composed) window.feedbackEvents.push([type, e.detail?.paused ?? null])
      })
    }
  })
  const events = () => page.evaluate(() => window.feedbackEvents.splice(0))
  const alert = page.locator('grow-alert')
  const close = page.getByRole('button', { name: '关闭提示' })
  assert.equal(await page.evaluate(() => document.activeElement.id), 'before')
  assert.equal(await alert.getByRole('status').count(), 1)
  await alert.evaluate((el) => {
    el.urgent = true
    el.heading = '<button>原样文字</button>'
    el.addEventListener('beforeclose', (e) => e.preventDefault(), { once: true })
  })
  assert.equal(await alert.getByRole('alert').count(), 1)
  assert.equal(await alert.locator('strong').textContent(), '<button>原样文字</button>')
  assert.equal(await alert.locator('strong button').count(), 0)
  assert.equal(await page.getByRole('button', { name: '重试' }).isVisible(), true)
  await close.click()
  assert.equal(await alert.isVisible(), true)
  await close.press('Space')
  assert.equal(await alert.isVisible(), false)
  assert.equal(await alert.evaluate((el) => el.close()), false)
  assert.deepEqual(await events(), [
    ['beforeclose', null],
    ['beforeclose', null],
    ['close', null]
  ])
  await alert.evaluate((el) => {
    el.show()
    el.closable = false
    el.urgent = false
  })
  assert.equal(await alert.isVisible(), true)
  assert.equal(await close.count(), 0)

  const progress = page.locator('grow-progress')
  const bar = page.getByRole('progressbar', { name: '照片' })
  assert.equal(await bar.getAttribute('aria-valuenow'), '3')
  assert.equal(await bar.getAttribute('aria-valuemax'), '4')
  assert.equal(await progress.locator('[part=value]').textContent(), '75%')
  await progress.evaluate((el) => {
    el.value = 9
    el.ring = true
    el.valueText = '4 张照片'
  })
  assert.equal(await bar.getAttribute('aria-valuenow'), '4')
  assert.equal(await bar.getAttribute('aria-valuetext'), '4 张照片')
  assert.equal(await progress.locator('svg').isVisible(), true)
  assert.equal(await progress.locator('[part=track]').isVisible(), false)
  assert.equal(await bar.evaluate((el) => el.style.getPropertyValue('--ratio')), '1')
  await progress.evaluate((el) => {
    el.max = 0
    el.value = -12
    el.valueText = ''
  })
  assert.deepEqual(await progress.evaluate((el) => [el.max, el.value]), [100, 0])
  await progress.evaluate((el) => {
    el.value = null
  })
  assert.equal(await bar.getAttribute('aria-valuenow'), null)
  assert.equal(await bar.getAttribute('aria-valuetext'), null)
  assert.equal(await bar.getAttribute('data-busy'), '')
  await progress.evaluate((el) => el.setAttribute('value', 'oops'))
  assert.equal(await progress.evaluate((el) => el.value), null)

  const spinner = page.locator('grow-spinner')
  await spinner.evaluate((el) => {
    el.hidden = false
  })
  assert.equal(
    await spinner.evaluate((el) => el.shadowRoot.querySelector('[part=base]').hasAttribute('data-wait')),
    true
  )
  await spinner.getByRole('status').waitFor()
  assert.equal(await spinner.getByRole('status').textContent(), '同步')
  await spinner.evaluate((el) => {
    el.decorative = true
    el.size = 500
  })
  assert.equal(await spinner.getByRole('status').count(), 0)
  assert.equal(await spinner.evaluate((el) => el.size), 96)
  assert.equal(
    await spinner.evaluate((el) => {
      const parent = el.parentElement
      el.hidden = true
      el.hidden = false
      el.remove()
      parent.append(el)
      return el.shadowRoot.querySelector('[part=base]').hasAttribute('data-wait')
    }),
    true
  )

  const skeleton = page.locator('grow-skeleton')
  assert.equal(await skeleton.locator('i').count(), 2)
  assert.equal(await skeleton.locator('[part=avatar]').isVisible(), true)
  assert.equal(
    await skeleton.locator('a').evaluate((el) => {
      el.focus()
      return el.matches(':focus')
    }),
    false
  )
  await skeleton.evaluate((el) => {
    el.loaded = true
  })
  assert.equal(await page.getByRole('link', { name: '内容链接' }).isVisible(), true)
  assert.equal(await skeleton.locator('[part=placeholder]').isVisible(), false)
  await skeleton.evaluate((el) => {
    el.loaded = false
    el.lines = 1000
  })
  assert.equal(await skeleton.locator('i').count(), 12)
  await skeleton.evaluate((el) => {
    el.setAttribute('shape', 'circle')
  })
  assert.equal(await skeleton.locator('i').count(), 1)
  assert.equal(await skeleton.locator('[part=avatar]').isVisible(), false)
  assert.equal(await page.getByRole('button', { name: '清除条件' }).count(), 1)
  const result = page.locator('grow-result')
  assert.equal(await result.locator('strong').textContent(), '操作成功')
  await result.evaluate((el) => {
    el.tone = 'error'
  })
  assert.equal(await result.locator('strong').textContent(), '操作失败')

  const notice = page.locator('grow-notice-bar')
  const pause = page.getByRole('button', { name: '暂停滚动' })
  const play = page.getByRole('button', { name: '继续滚动' })
  const message = notice.locator('[part=message]')
  await pause.waitFor()
  assert.equal(await page.getByRole('region', { name: '消息' }).count(), 1)
  await pause.press('Enter')
  assert.equal(await notice.evaluate((el) => el.paused), true)
  assert.equal(await message.evaluate((el) => getComputedStyle(el).animationPlayState), 'paused')
  await play.click()
  assert.equal(await notice.evaluate((el) => el.paused), false)
  assert.deepEqual(await events(), [
    ['change', true],
    ['change', false]
  ])
  await notice.evaluate((el) => {
    el.play()
    el.pause()
    el.play()
    el.textContent = '短消息'
  })
  await pause.waitFor({ state: 'hidden' })
  assert.deepEqual(await events(), [])
  await notice.evaluate((el) => {
    el.textContent = '阅读完整文字。'.repeat(20)
    el.speed = 999
  })
  await pause.waitFor()
  assert.equal(await notice.evaluate((el) => el.speed), 200)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await pause.waitFor({ state: 'hidden' })
  assert.equal(await message.evaluate((el) => getComputedStyle(el).whiteSpace), 'normal')
  assert.equal(await message.evaluate((el) => el.scrollWidth <= el.clientWidth + 1), true)
  for (const el of [message, spinner.locator('i'), progress.locator('svg')]) {
    assert.equal(await el.evaluate((node) => getComputedStyle(node).animationName), 'none')
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await pause.waitFor()
  await page.evaluate(() => (document.documentElement.dataset.growTheme = 'dark'))
  assert.equal(
    await alert.evaluate((el) => getComputedStyle(el).getPropertyValue('--grow-fg').trim()),
    await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--grow-fg').trim())
  )
}
