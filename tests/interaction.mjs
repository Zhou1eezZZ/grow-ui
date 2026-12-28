import assert from 'node:assert/strict'

export async function testInteraction(page, base) {
  await page.goto(base + 'fixture.html')
  await page.evaluate(() => {
    document.body.innerHTML = `
      <form id="box">
        <grow-button id="plain">点击</grow-button>
        <grow-button id="send" type="submit" name="cmd" value="send">提交</grow-button>
        <grow-button type="reset">重置</grow-button>
        <grow-button href="#target">页面链接</grow-button>
        <grow-segmented style="margin-left:61px" name="cycle" value="week" label="周期">
          <grow-option value="day">日</grow-option>
          <grow-option value="week">一周</grow-option>
          <grow-option value="year" disabled>整年</grow-option>
        </grow-segmented>
        <grow-code language="html">&lt;b&gt;内容&lt;/b&gt;</grow-code>
      </form>`
    window.actions = []
    document.querySelector('#plain').onclick = () => actions.push('plain')
    document.querySelector('grow-segmented').onchange = (e) => actions.push(e.currentTarget.value)
    document.querySelector('#box').onsubmit = (e) => {
      e.preventDefault()
      actions.push(e.submitter.name + ' ' + e.submitter.value)
    }
  })
  const button = page.locator('#plain')
  const width = (await button.boundingBox()).width
  await button.getByRole('button').click()
  await button.evaluate((b) => {
    b.loading = true
    b.click()
  })
  assert.equal((await button.boundingBox()).width, width)
  await button.evaluate((b) => {
    b.loading = false
    b.disabled = true
    b.click()
  })
  assert.deepEqual(await page.evaluate(() => actions), ['plain'])
  const group = page.locator('grow-segmented')
  const data = () => page.evaluate(() => new FormData(document.querySelector('form')).get('cycle'))
  assert.equal(await data(), 'week')
  const week = page.getByRole('radio', { name: '一周', checked: true })
  await week.waitFor()
  const pos = await week.boundingBox()
  const baseRect = await group.locator('i').boundingBox()
  assert.ok(
    Math.abs(pos.x - baseRect.x) < 1 && Math.abs(pos.width - baseRect.width) < 1,
    'selected indicator follows shadow layout'
  )
  await week.focus()
  await page.keyboard.press('ArrowRight')
  assert.equal(await data(), 'day')
  await page.keyboard.press('End')
  assert.equal(await data(), 'week')
  await page.locator('grow-option').first().click()
  assert.equal(await data(), 'day')
  await page.getByRole('button', { name: '重置' }).click()
  await page.waitForFunction(() => document.querySelector('grow-segmented').value === 'week')
  assert.deepEqual(await page.evaluate(() => actions), ['plain', 'day', 'week', 'day'])
  await page.locator('#send').click()
  await page.waitForFunction(() => actions.at(-1) === 'cmd send')
  await page.locator('#send').evaluate((el) => {
    el.addEventListener('click', (e) => e.preventDefault(), { once: true })
    el.click()
  })
  await page.waitForTimeout(30)
  assert.equal(await page.evaluate(() => actions.filter((x) => x === 'cmd send').length), 1)
  await page.locator('#box').evaluate((el) => {
    el.insertAdjacentHTML('afterbegin', '<grow-input label="名字" name="name"></grow-input>')
  })
  const name = page.getByRole('textbox', { name: '名字' })
  await name.fill('Lin')
  await name.press('Enter')
  await page.waitForFunction(() => actions.filter((s) => s === 'cmd send').length === 2)
  await name.evaluate((el) =>
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true }))
  )
  await name.evaluate((el) => el.addEventListener('keydown', (e) => e.preventDefault(), { once: true }))
  await name.press('Enter')
  await page.waitForTimeout(50)
  assert.equal(await page.evaluate(() => actions.filter((s) => s === 'cmd send').length), 2)
  const href = page.getByRole('link', { name: '页面链接' })
  await href.click()
  assert.ok(page.url().endsWith('#target'))
  assert.equal(await page.locator('grow-code code').textContent(), '<b>内容</b>')
  assert.deepEqual(
    await page.evaluate(async () => {
      const lib = await import('./grow-ui.js')
      const changes = []
      window.addEventListener('grow-theme-change', (e) => changes.push(e.detail.mode))
      await lib.setTheme('dark', { animate: false })
      await lib.setTheme('light', { animate: false })
      await lib.setTheme('system', { animate: false })
      try {
        await lib.setTheme('invalid')
      } catch (e) {
        changes.push(e.name)
      }
      await Promise.all([lib.setTheme('dark'), lib.setTheme('light'), lib.setTheme('dark')])
      return [
        changes.slice(0, 4),
        lib.getTheme(),
        lib.resolvedTheme(),
        document.querySelectorAll('#grow-ui-tokens').length
      ]
    }),
    [['dark', 'light', 'system', 'TypeError'], 'dark', 'dark', 1]
  )
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const sample = await page.evaluate(async () => {
    const lib = await import('./grow-ui.js')
    await lib.setTheme('light')
    return [document.documentElement.dataset.growTheme, document.getAnimations().length]
  })
  assert.deepEqual(sample, ['light', 0])
}
