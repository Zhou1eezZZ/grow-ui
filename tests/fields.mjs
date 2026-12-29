import assert from 'node:assert/strict'

export async function testFields(page, baseURL) {
  await page.goto(baseURL + 'fixture.html')
  assert.equal(
    await page.evaluate(() => {
      const host = document.createElement('div')
      document.body.append(host)
      host.innerHTML =
        '<grow-segmented value="24"><grow-option value="16">16 px</grow-option><grow-option value="24">24 px</grow-option></grow-segmented>'
      const selected = host.firstElementChild.value
      host.remove()
      return selected
    }),
    '24',
    'Selected value is available directly after rendering a segmented control'
  )
  await page.evaluate(() => {
    document.body.innerHTML = `
      <form id="settings">
        <fieldset style="max-width:340px;min-width:0">
          <grow-input id="email" name="email" label="邮箱" type="email" placeholder="填写邮箱" required hint="用于接收提醒">
            <span slot="prefix">@</span>
          </grow-input>
          <grow-switch id="alerts" name="alerts" value="yes" checked>消息提醒</grow-switch>
          <grow-checkbox id="consent" name="consent" label="同意条款" required></grow-checkbox>
          <grow-slider id="level" name="level" label="亮度" value="40" min="10" max="90" step="5"></grow-slider>
        </fieldset>
      </form>`
    window.fieldEvents = []
    for (const type of ['input', 'change']) {
      document.querySelector('form').addEventListener(type, (event) => {
        const target = event.target
        window.fieldEvents.push([
          type,
          target.id,
          target.checked ?? target.value,
          event.composed && event.bubbles
        ])
      })
    }
  })
  const form = page.locator('#settings')
  const data = () => form.evaluate((node) => Object.fromEntries(new FormData(node)))
  const events = () => page.evaluate(() => window.fieldEvents.splice(0))
  const edit = (id, value) => [
    ['input', id, value, true],
    ['change', id, value, true]
  ]
  const email = page.getByRole('textbox', { name: '邮箱' })
  const alerts = page.getByRole('switch', { name: '消息提醒' })
  const consent = page.getByRole('checkbox', { name: '同意条款' })
  const level = page.getByRole('slider', { name: '亮度' })
  for (const target of [email, alerts, consent, level]) assert.equal(await target.count(), 1)
  assert.deepEqual(await data(), { email: '', alerts: 'yes', level: '40' })
  assert.deepEqual(
    await form.evaluate((node) =>
      [...node.elements].slice(1).map((el) => [el.form === node, el.validity.valueMissing])
    ),
    [
      [true, true],
      [true, false],
      [true, true],
      [true, false]
    ]
  )
  assert.equal(await form.evaluate((el) => el.checkValidity()), false)
  assert.equal(await alerts.isChecked(), true)
  assert.deepEqual(
    await page.locator('#alerts').evaluate((el) => {
      const track = el.shadowRoot.querySelector('[part=track]')
      const thumb = el.shadowRoot.querySelector('[part=thumb]')
      return [
        track.offsetWidth,
        track.offsetHeight,
        thumb.offsetWidth,
        thumb.offsetHeight,
        el.offsetHeight >= 44
      ]
    }),
    [46, 28, 22, 22, true]
  )
  assert.equal(await email.getAttribute('placeholder'), '填写邮箱')
  assert.equal(
    await page
      .locator('#email')
      .evaluate((el) => el.shadowRoot.querySelector('slot[name=prefix]').assignedElements()[0].textContent),
    '@'
  )

  await email.fill('user@example.org')
  await page.locator('#email').evaluate((el) => el.blur())
  assert.deepEqual(await events(), edit('email', 'user@example.org'))
  await alerts.click()
  assert.deepEqual(await events(), edit('alerts', false))
  assert.equal(await page.locator('#alerts').getAttribute('checked'), null)
  await consent.press('Space')
  assert.deepEqual(await events(), edit('consent', true))
  assert.equal(await form.evaluate((el) => el.checkValidity()), true)
  await level.press('ArrowRight')
  assert.deepEqual(await events(), edit('level', '45'))
  assert.deepEqual(await data(), { email: 'user@example.org', consent: 'on', level: '45' })
  await level.press('Home')
  await level.press('End')
  assert.deepEqual(await events(), [...edit('level', '10'), ...edit('level', '90')])
  // Native range keeps a point-and-click alternative to dragging.
  await level.click({ position: { x: 3, y: 22 } })
  assert.deepEqual(await events(), edit('level', '10'))

  // Runtime errors share the helper row, including when the original hint was empty.
  assert.deepEqual(
    await page.locator('#email').evaluate((el) => {
      const control = el.shadowRoot.querySelector('input')
      const hint = el.shadowRoot.querySelector('[part=hint]')
      el.focus()
      el.hint = ''
      const height = el.offsetHeight
      el.error = '<b>请检查地址</b>'
      const visible = [
        hint.textContent,
        hint.childElementCount,
        el.offsetHeight === height,
        control === el.shadowRoot.activeElement,
        document.activeElement === el,
        control.getAttribute('aria-invalid'),
        el.validity.customError,
        el.form.checkValidity()
      ]
      el.hint = '接收提醒'
      el.error = ''
      return [...visible, hint.textContent, el.checkValidity()]
    }),
    ['<b>请检查地址</b>', 0, true, true, true, 'true', true, false, '接收提醒', true]
  )

  await page.evaluate(() => {
    document.querySelector('#alerts').checked = true
    document.querySelector('#consent').checked = false
    document.querySelector('#level').value = -100
    document.querySelector('#email').value = 'reader@example.org'
  })
  assert.deepEqual(await data(), { email: 'reader@example.org', alerts: 'yes', level: '10' })
  assert.equal(await page.locator('#alerts').getAttribute('checked'), '')
  await form.evaluate((el) => el.reset())
  assert.deepEqual(await data(), { email: '', alerts: 'yes', level: '40' })
  assert.deepEqual(await events(), [])

  await page.locator('fieldset').evaluate((el) => {
    el.disabled = true
  })
  for (const target of [email, alerts, consent, level]) assert.equal(await target.isDisabled(), true)
  // Disabled controls must not reveal a second, unstyled native checkbox.
  assert.equal(await alerts.evaluate((el) => getComputedStyle(el).opacity), '0')
  assert.equal(await consent.evaluate((el) => getComputedStyle(el).opacity), '0')
  assert.deepEqual(await data(), {})
  await page.locator('#alerts').evaluate((el) => el.click())
  assert.deepEqual(await events(), [])
  await page.locator('fieldset').evaluate((el) => {
    el.disabled = false
  })

  // Reconnect and reverse before the spring has finished. No deferred commit.
  await page.locator('#alerts').evaluate((el) => {
    el.parentElement.append(el)
    el.click()
    el.click()
    el.click()
  })
  assert.deepEqual(await events(), [
    ...edit('alerts', false),
    ...edit('alerts', true),
    ...edit('alerts', false)
  ])
  await form.evaluate((el) => el.reset())
  assert.equal(await alerts.isChecked(), true)
  assert.equal(await page.locator('#alerts').evaluate((el) => el.hasAttribute('checked')), true)
  assert.deepEqual(await events(), [])

  assert.deepEqual(
    await page.evaluate(() => {
      const slider = document.createElement('grow-slider')
      slider.setAttribute('aria-label', '偏移')
      slider.setAttribute('value', '0.4')
      slider.min = '-1'
      slider.max = '1'
      slider.step = '0.1'
      document.body.append(slider)
      slider.focus()
      return [
        slider.value,
        slider.shadowRoot.querySelector('[part=fill]').style.width,
        document.activeElement === slider,
        slider.shadowRoot.activeElement.type
      ]
    }),
    ['0.4', '70%', true, 'range']
  )
  assert.equal(await page.getByRole('slider', { name: '偏移' }).count(), 1)

  await page.evaluate(() =>
    document.body.insertAdjacentHTML(
      'beforeend',
      '<label for="extra">独立标签</label><grow-checkbox id="extra" name="extra" form="settings"></grow-checkbox>'
    )
  )
  const extra = page.getByRole('checkbox', { name: '独立标签' })
  await page.locator('label[for=extra]').click()
  assert.equal(await extra.isChecked(), true)
  assert.equal((await data()).extra, 'on')
  await page.locator('#extra').evaluate((el) => {
    el.disabled = true
    el.click()
  })
  assert.equal(await extra.isDisabled(), true)
  assert.equal((await data()).extra, undefined)
}
