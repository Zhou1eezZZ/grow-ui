import assert from 'node:assert/strict'
export async function testReactions(page, base) {
  await page.goto(base + 'fixture.html')
  await page.evaluate(async () => {
    const row = document.createElement('grow-reactions')
    row.items = [
      { icon: 'heart', label: '喜欢', count: 9 },
      { icon: 'wow', label: '惊喜', count: 3 },
      { value: 'saved', label: '已读', disabled: true }
    ]
    row.style.width = '250px'
    document.body.append(row)
    await import('./reactions.js')
    window.feedback = []
    for (const name of ['beforechange', 'input', 'change']) {
      row.addEventListener(name, (e) => {
        window.feedback.push([e.type, e.detail.value, ...e.detail.values])
        e.detail.items.length = 0
      })
    }
  })
  const row = page.locator('grow-reactions')
  const buttons = row.locator('button')
  const state = () => row.evaluate((el) => [el.values, el.items.map((x) => x.count)])
  assert.equal(await buttons.count(), 3)
  assert.ok(await buttons.last().isDisabled())
  assert.equal(
    await buttons
      .last()
      .innerText()
      .then((s) => s.includes('已读')),
    true
  )
  await buttons.first().press('Enter')
  assert.deepEqual(await state(), [['heart'], [10, 3, 0]])
  assert.ok(await buttons.first().evaluate((el) => el.matches(':focus')))
  assert.deepEqual(await page.evaluate(() => window.feedback.map((x) => x[0])), [
    'beforechange',
    'input',
    'change'
  ])
  await buttons.nth(1).click()
  assert.deepEqual(await state(), [['wow'], [9, 4, 0]])
  await row.evaluate((el) => {
    el.multiple = true
  })
  await buttons.first().press('Space')
  assert.deepEqual(await state(), [
    ['heart', 'wow'],
    [10, 4, 0]
  ])
  await row.evaluate((el) => el.addEventListener('beforechange', (e) => e.preventDefault(), { once: true }))
  await buttons.first().click()
  assert.deepEqual(await state(), [
    ['heart', 'wow'],
    [10, 4, 0]
  ])
  await row.evaluate((el) => {
    el.multiple = false
  })
  assert.deepEqual(await state(), [['heart'], [10, 3, 0]])
  await buttons.first().click()
  assert.deepEqual(await state(), [[], [9, 3, 0]])
  await page.evaluate(async () => {
    await Promise.all([import('./commerce.js'), import('./social.js')])
    document.body.insertAdjacentHTML(
      'beforeend',
      '<grow-price amount="9"></grow-price><grow-favorite></grow-favorite><grow-icon name="cart"></grow-icon>'
    )
    document.querySelector('grow-price').amount = 10
    document.querySelector('grow-favorite').click()
    document.querySelector('grow-icon').play()
    document.querySelector('grow-reactions').shadowRoot.querySelector('button').click()
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForFunction(() =>
    ['grow-price', 'grow-favorite', 'grow-icon', 'grow-reactions'].every((name) =>
      [...document.querySelector(name).shadowRoot.querySelectorAll('*')].every(
        (el) => el.getAnimations().length === 0
      )
    )
  )
  await buttons.nth(1).click()
  assert.equal(await buttons.nth(1).evaluate((el) => el.querySelector('grow-icon').getAnimations().length), 0)
  const count = await row.evaluate((el) => {
    const before = window.feedback.length
    el.value = 'heart'
    el.disabled = true
    el.items = el.items
    return window.feedback.length - before
  })
  assert.equal(count, 0)
  assert.deepEqual(await state(), [['heart'], [10, 3, 0]])
  assert.ok(await buttons.first().isDisabled())
  assert.ok(await row.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
}
