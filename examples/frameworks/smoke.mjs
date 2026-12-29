import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fixtures, targets } from './harness.mjs'

// Read the actual code snippets from the public guide.
const open = await fixtures('../../docs/platforms.md', 'grow-ui.js')

for (const [lang, title] of Object.entries(targets)) {
  test(`${title} · 开关、恢复默认、键盘和事件计数`, async (t) => {
    const { page, errors } = await open(t, lang, () => {
      window.switchEvents = []
      window.resetClicks = 0
      document.addEventListener('click', (event) => {
        if (event.target.localName === 'grow-button') window.resetClicks++
      })
      for (const type of ['input', 'change']) {
        document.addEventListener(type, (event) => {
          if (event.target.localName === 'grow-switch') {
            window.switchEvents.push([type, event.target.checked, event.composed])
          }
        })
      }
    })
    const alerts = page.getByRole('switch', { name: '消息提醒' })
    const reset = page.getByRole('button', { name: '恢复默认' })
    async function check(enabled, action = 'initial') {
      await page.getByText(enabled ? '已开启' : '已关闭', { exact: true }).waitFor()
      assert.equal(await alerts.isChecked(), enabled)
      assert.equal(await page.locator('grow-switch').evaluate((el) => el.checked), enabled)
      const [events, clicks] = await page.evaluate(() => {
        const count = window.resetClicks
        window.resetClicks = 0
        return [window.switchEvents.splice(0), count]
      })
      assert.deepEqual(
        events,
        action === 'switch'
          ? [
              ['input', enabled, true],
              ['change', enabled, true]
            ]
          : []
      )
      assert.equal(clicks, action === 'reset' ? 1 : 0)
      assert.deepEqual(errors, [])
    }
    await check(true)
    await alerts.click()
    await check(false, 'switch')
    await reset.click()
    await check(true, 'reset')
    await alerts.press('Space')
    await check(false, 'switch')
    await reset.press('Enter')
    await check(true, 'reset')
    await alerts.press('Space')
    await check(false, 'switch')
    await reset.press('Space')
    await check(true, 'reset')
  })
}
