import assert from 'node:assert/strict'

const tilt = `<grow-tilt-card label="会员卡">
  <strong slot="front">正面</strong>
  <strong slot="back">背面</strong>
</grow-tilt-card>`
const orbit = `<grow-orbit label="风景">
  <div data-label="极光">一</div><div data-label="潮汐">二</div><div data-label="沙丘">三</div>
</grow-orbit>`
const sortable = `<grow-sortable label="播放列表">
  <span>A</span><span>B</span><span>C</span>
</grow-sortable>`

async function render(page, html) {
  await page.evaluate((html) => {
    document.body.innerHTML = '<main style="width:100%;max-width:300px">' + html + '</main>'
    window.events = []
    for (const type of ['change', 'finish', 'cancel']) {
      document.querySelector('main').addEventListener(type, (e) => {
        const v = e.detail
        window.events.push([type, v.flipped ?? v.open ?? v.index ?? v.text ?? [v.from, v.to]])
      })
    }
  }, html)
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  )
}
async function drag(page, el, dx, dy, cancel = false) {
  const rect = await el.boundingBox()
  assert.ok(rect)
  const x = rect.x + rect.width / 2,
    y = rect.y + rect.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + dx, y + dy, { steps: 9 })
  if (cancel) await page.keyboard.press('Escape')
  await page.mouse.up()
}

async function preference(page, mode) {
  await page.emulateMedia({ reducedMotion: mode })
  await page.waitForFunction(
    (value) => matchMedia('(prefers-reduced-motion: reduce)').matches === (value === 'reduce'),
    mode
  )
}

export async function testEffects(page, base) {
  await page.goto(base + 'fixture.html')
  await page.evaluate(() => import('./effects.js').then(() => undefined))
  const size = page.viewportSize()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference', colorScheme: 'light' })
  const button = (name) => page.getByRole('button', { name, exact: true })
  const events = () => page.evaluate(() => window.events.splice(0))
  try {
    await render(page, tilt)
    const card = page.locator('grow-tilt-card')
    assert.deepEqual(
      await card.evaluate((el) => {
        const body = el.shadowRoot.querySelector('[part=body]')
        return [
          body.firstElementChild.localName,
          getComputedStyle(body.querySelector('#front')).visibility,
          getComputedStyle(body.querySelector('#back')).visibility
        ]
      }),
      ['i', 'visible', 'hidden']
    )
    await page.mouse.move(287, 64)
    await page.waitForFunction(
      () =>
        parseFloat(
          document
            .querySelector('grow-tilt-card')
            .shadowRoot.querySelector('[part=body]')
            .style.getPropertyValue('--x')
        ) > 55
    )
    await page.mouse.move(4, 4)
    await button('会员卡').press('Enter')
    await page.waitForFunction(() => {
      const value = document.querySelector('grow-tilt-card').shadowRoot.querySelector('[part=body]')
        .style.transform
      return /rotateY\((-?\d+)/.test(value) && parseFloat(value.split('rotateY(')[1]) > 10
    })
    await button('会员卡').press('Space')
    await button('会员卡').press('Enter')
    assert.equal(await button('会员卡').getAttribute('aria-pressed'), 'true')
    assert.equal(await card.locator('[part=front]').getAttribute('aria-hidden'), 'true')
    assert.equal(await card.locator('[part=back]').getAttribute('aria-hidden'), 'false')
    assert.deepEqual(await events(), [
      ['change', true],
      ['change', false],
      ['change', true]
    ])
    await preference(page, 'reduce')
    await page.waitForFunction(() =>
      document
        .querySelector('grow-tilt-card')
        .shadowRoot.querySelector('[part=body]')
        .style.transform.includes('rotateY(180deg)')
    )
    assert.equal(await card.locator('[part=back]').isVisible(), true)
    assert.equal(await card.locator('[part=front]').isVisible(), false)
    assert.deepEqual(
      await card.evaluate((el) => {
        el.material = 'pearl'
        el.disabled = true
        el.flip()
        return [el.flipped, el.material]
      }),
      [true, 'pearl']
    )

    await preference(page, 'no-preference')
    await render(page, '<grow-book-card variant="linen">海岸手记</grow-book-card><p id="next">下一章</p>')
    const book = page.locator('grow-book-card')
    const anchor = await page.locator('#next').boundingBox()
    await button('海岸手记').hover()
    await page.waitForFunction(
      () =>
        parseFloat(
          document
            .querySelector('grow-book-card')
            .shadowRoot.querySelector('[part=stage]')
            .style.getPropertyValue('--o')
        ) > 0.84
    )
    const angles = await book.evaluate((el) =>
      ['[part=cover]', '[part=page]'].map((sel) => {
        const node = el.shadowRoot.querySelector(sel)
        return Math.abs(parseFloat(node.style.transform.split('rotateY(')[1]))
      })
    )
    assert.ok(angles[0] > angles[1])
    assert.deepEqual(await page.locator('#next').boundingBox(), anchor)
    await button('海岸手记').click()
    await page.mouse.move(4, 4)
    assert.equal(await book.evaluate((el) => el.open), true)
    await button('海岸手记').press('Escape')
    assert.equal(await book.evaluate((el) => el.open), false)
    await book.evaluate((el) => {
      el.href = '#next'
    })
    assert.equal(await page.getByRole('link', { name: '海岸手记' }).getAttribute('href'), '#next')

    await render(page, orbit)
    const ring = page.locator('grow-orbit')
    const track = ring.locator('[part=stage]')
    const selected = () => ring.evaluate((el) => el.index)
    await track.press('ArrowLeft')
    assert.equal(await selected(), 2, 'Wrap from the first to the last')
    await button('下一张').click()
    assert.equal(await selected(), 0)
    await track.press('End')
    assert.equal(await selected(), 2)
    assert.deepEqual(await events(), [
      ['change', 2],
      ['change', 0],
      ['change', 2]
    ])
    await ring.evaluate((el) => {
      el.mode = 'inside'
    })
    await preference(page, 'reduce')
    await ring.evaluate((el) => el.goTo(0))
    assert.deepEqual(await ring.evaluate((el) => Array.from(el.children, (n) => n.inert)), [
      false,
      true,
      true
    ])
    await drag(page, track, -112, 2, true)
    assert.equal(await selected(), 0)
    await drag(page, track, -118, 1)
    assert.notEqual(await selected(), 0)
    assert.deepEqual(
      await ring.evaluate((el) => {
        el.remove()
        return Array.from(el.children, (n) => [n.inert, n.style.getPropertyValue('--g-orbit-pose')])
      }),
      [
        [false, ''],
        [false, ''],
        [false, '']
      ]
    )

    await preference(page, 'no-preference')
    await render(page, sortable)
    const list = page.locator('grow-sortable')
    const order = () => list.evaluate((el) => el.items.map((item) => item.textContent).join(''))
    const grip = button('调整 A 的顺序')
    await grip.press('Space')
    await page.keyboard.press('End')
    assert.equal(await order(), 'ABC', 'Preview must not mutate the committed DOM')
    await list.locator('[part=line]').waitFor({ state: 'visible' })
    await page.keyboard.press('Escape')
    assert.equal(await order(), 'ABC')
    assert.deepEqual(await events(), [])
    await grip.press('Space')
    await page.keyboard.press('End')
    await page.keyboard.press('Space')
    assert.equal(await order(), 'BCA')
    assert.equal(await grip.evaluate((el) => el.matches(':focus')), true)
    await grip.press('Home')
    assert.equal(await order(), 'ABC')
    await button('下移 A').click()
    assert.equal(await order(), 'BAC')
    assert.deepEqual(await events(), [
      ['change', [0, 2]],
      ['change', [2, 0]],
      ['change', [0, 1]]
    ])
    assert.equal(
      await list.evaluate((el) => {
        el.addEventListener('beforechange', (e) => e.preventDefault(), { once: true })
        return el.move(0, 2)
      }),
      false
    )
    assert.equal(await order(), 'BAC')
    await page.waitForTimeout(275)
    await drag(page, button('调整 B 的顺序'), 0, 126)
    assert.equal(await order(), 'ACB')
    await page.waitForTimeout(275)
    await drag(page, grip, 0, 123, true)
    assert.equal(await order(), 'ACB')
    await page.waitForTimeout(275)
    await drag(page, grip, 0, 245)
    assert.equal(await order(), 'ACB')
    assert.deepEqual(await events(), [['change', [0, 2]]])
    await list.evaluate((el) => {
      el.horizontal = true
    })
    await grip.press('ArrowRight')
    assert.equal(await order(), 'CAB')
    await list.evaluate((el) => {
      el.disabled = true
    })
    assert.equal(await list.evaluate((el) => el.move(0, 2)), false)
    assert.deepEqual(
      await list.evaluate((el) => {
        el.remove()
        return el.items.map((item) => item.hasAttribute('slot'))
      }),
      [false, false, false]
    )

    await render(page, '<grow-stream speed="15"></grow-stream>')
    const stream = page.locator('grow-stream')
    const markup = '<img src="missing" alt="文本"> & <strong>内容</strong>'
    await stream.evaluate((el) => el.write('👩‍🚀'.slice(0, 1)))
    await page.waitForTimeout(150)
    assert.equal(await stream.evaluate((el) => el.displayedText), '', 'A split surrogate is not a character')
    await stream.evaluate((el, payload) => {
      el.reset()
      const text = '你好👩‍🚀é。\n' + payload
      for (let i = 0; i < text.length; i++) el.write(text[i])
      el.finish()
      el.finish()
    }, markup)
    await page.waitForFunction(() => !document.querySelector('grow-stream').streaming)
    const expected = '你好👩‍🚀é。\n' + markup
    assert.deepEqual(
      await stream.evaluate((el) => [
        el.text,
        el.displayedText,
        el.pending,
        el.shadowRoot.querySelector('[part=output]').textContent
      ]),
      [expected, expected, 0, expected]
    )
    assert.equal(await stream.locator('img,strong').count(), 0)
    assert.deepEqual(await events(), [['finish', expected]])
    await stream.evaluate((el) => {
      el.reset()
      el.effect = 'rise'
      el.write('持续输出'.repeat(300))
    })
    await page.waitForFunction(() => document.querySelector('grow-stream').displayedText.length > 0)
    const partial = await stream.evaluate((el) => {
      el.cancel()
      return el.displayedText
    })
    assert.ok(partial.length > 0 && partial.length < 1200)
    await page.waitForTimeout(350)
    assert.deepEqual(await stream.evaluate((el) => [el.displayedText, el.text, el.pending]), [
      partial,
      partial,
      0
    ])
    assert.deepEqual(await events(), [['cancel', partial]])
    await preference(page, 'reduce')
    assert.deepEqual(
      await stream.evaluate((el) => {
        el.reset()
        el.write('🌊')
        el.finish()
        return [el.displayedText, el.streaming]
      }),
      ['🌊', false]
    )

    await preference(page, 'no-preference')
    await render(page, '<grow-loader state="thinking" size="36"></grow-loader>')
    const loader = page.locator('grow-loader')
    const head = loader.locator('[part=head]')
    const phase = () => head.evaluate((el) => el.style.strokeDashoffset)
    const initial = await phase()
    await page.waitForFunction(
      (p) =>
        document.querySelector('grow-loader').shadowRoot.querySelector('[part=head]').style
          .strokeDashoffset !== p,
      initial
    )
    const curve = await head.getAttribute('d')
    await loader.evaluate((el) => {
      el.state = 'working'
      el.shape = 'knot'
    })
    await page.waitForFunction(
      (d) =>
        document.querySelector('grow-loader').shadowRoot.querySelector('[part=head]').getAttribute('d') !== d,
      curve
    )
    await loader.evaluate((el) => {
      el.state = 'waiting'
      el.paused = true
    })
    assert.equal((await loader.getByRole('status').textContent()).trim(), '等待确认')
    const frozen = await phase()
    await page.waitForTimeout(120)
    assert.equal(await phase(), frozen)
    await loader.evaluate((el) => {
      el.paused = false
      el.state = 'done'
    })
    await page.waitForFunction(
      () =>
        parseFloat(
          document.querySelector('grow-loader').shadowRoot.querySelector('[part=result]').style
            .strokeDashoffset
        ) === 0
    )
    assert.equal((await loader.getByRole('status').textContent()).trim(), '已完成')
    await preference(page, 'reduce')
    const stop = await loader.evaluate((el) => {
      el.state = 'error'
      const mark = el.shadowRoot.querySelector('[part=result]')
      return [mark.style.opacity, parseFloat(mark.style.strokeDashoffset)]
    })
    assert.deepEqual(stop, ['1', 0])
    assert.equal((await loader.getByRole('status').textContent()).trim(), '处理失败')
    if (page.context().browser()?.browserType().name() === 'chromium') await touch(page)
  } finally {
    await page.evaluate(() => {
      document.body.replaceChildren()
      delete window.events
    })
    await page.emulateMedia({ reducedMotion: null, colorScheme: null })
    if (size) await page.setViewportSize(size)
  }
}

async function touch(page) {
  const session = await page.context().newCDPSession(page)
  const previous = await page.evaluate(() => navigator.maxTouchPoints)
  const send = (type, x, y) =>
    session.send('Input.dispatchTouchEvent', { type, touchPoints: x == null ? [] : [{ x, y, id: 1 }] })
  const drag = async (x, y, dx, dy) => {
    await send('touchStart', x, y)
    for (let i = 1; i <= 8; i++) await send('touchMove', x + (i * dx) / 8, y + (i * dy) / 8)
    await send('touchEnd')
  }
  try {
    await session.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
    await render(page, tilt)
    await send('touchStart', 120, 92)
    await send('touchEnd')
    assert.equal(await page.locator('grow-tilt-card').evaluate((el) => el.flipped), true)
    await drag(210, 102, -120, 3)
    assert.equal(
      await page.locator('grow-tilt-card').evaluate((el) => el.flipped),
      true,
      'Dragging must not trigger a tap'
    )
    await render(page, sortable)
    await drag(45, 52, 1, 130)
    assert.equal(
      await page.locator('grow-sortable').evaluate((el) => el.items.map((node) => node.textContent).join('')),
      'BCA'
    )
    await render(page, orbit)
    await drag(223, 112, -168, 2)
    assert.notEqual(await page.locator('grow-orbit').evaluate((el) => el.index), 0)
  } finally {
    await session.send('Emulation.setTouchEmulationEnabled', {
      enabled: previous > 0,
      maxTouchPoints: previous || 1
    })
    await session.detach()
  }
}
