import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fixtures, targets } from './harness.mjs'

const open = await fixtures('./README.md', 'choices.js')
for (const [lang, title] of Object.entries(targets)) {
  test(`${title} · 级联选择、父级换选项、原生表单和重置`, async (t) => {
    const { page, errors } = await open(t, lang, () => {
      window.choiceEvents = []
      for (const type of ['input', 'change']) {
        document.addEventListener(type, (e) => {
          if (e.target.localName !== 'grow-cascader') return
          const { value, path, labels } = e.detail
          window.choiceEvents.push([type, value, path, labels, e.composed, e.bubbles])
        })
      }
    })
    const area = page.locator('grow-cascader')
    const trigger = area.locator('[part=trigger]')
    const choose = (label) => area.getByText(label, { exact: true }).click()
    const parent = page.getByRole('button', { name: '使用常用地址' })
    const reset = page.getByRole('button', { name: '重置' })
    const log = () => page.evaluate(() => window.choiceEvents.splice(0))
    const initial = { path: [], labels: [] }
    const hangzhou = { path: ['zj', 'hz'], labels: ['浙江', '杭州'] }
    const ningbo = { path: ['zj', 'nb'], labels: ['浙江', '宁波'] }
    const nanjing = { path: ['js', 'nj'], labels: ['江苏', '南京'] }

    async function check({ path, labels }, branches, changed = false) {
      const value = path.at(-1) ?? ''
      const caption = labels.join(' / ') || '未选择'
      await page.locator('[data-path]', { hasText: caption }).waitFor()
      const actual = await area.evaluate((el) => {
        const form = el.form
        const output = form.querySelector('[data-path]')
        return {
          options: el.options.map((item) => item.value),
          value: el.value,
          path: el.path,
          labels: el.labels,
          valid: form.checkValidity(),
          fields: [...new FormData(form)],
          open: el.open,
          result: [output.dataset.path, output.textContent.trim()],
          hasCore: !!customElements.get('grow-button')
        }
      })
      assert.deepEqual(actual, {
        options: branches,
        value,
        path,
        labels,
        valid: !!value,
        fields: value ? [['area', value]] : [],
        open: false,
        result: [path.join('/'), caption],
        hasCore: false
      })
      assert.deepEqual(
        await log(),
        changed ? ['input', 'change'].map((type) => [type, value, path, labels, true, true]) : []
      )
      assert.deepEqual(errors, [])
    }

    await check(initial, ['zj'])
    await trigger.click()
    await choose('浙江')
    assert.deepEqual(await log(), [])
    assert.equal(await area.evaluate((el) => new FormData(el.form).has('area')), false)
    await choose('宁波')
    await check(ningbo, ['zj'], true)
    await parent.click()
    await check(nanjing, ['zj', 'js'])
    await reset.click()
    await check(initial, ['zj'])
    // Keep the previous pointer selection out of the keyboard exercise.
    await page.mouse.move(1140, 620)
    await trigger.press('ArrowDown')
    await area.locator('[part=item]:focus').filter({ hasText: '浙江' }).waitFor()
    await page.keyboard.press('ArrowRight')
    await area.locator('[part=item]:focus').filter({ hasText: '杭州' }).waitFor()
    await page.keyboard.press('Home')
    await page.keyboard.press('Enter')
    await check(hangzhou, ['zj'], true)
    await area.locator('[part=clear]').click()
    await check(initial, ['zj'], true)
    await parent.click()
    await check(nanjing, ['zj', 'js'])
    await page.locator('form').evaluate((form) => form.reset())
    await check(initial, ['zj'])
  })
}
