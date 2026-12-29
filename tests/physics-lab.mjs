import assert from 'node:assert/strict'

export async function testPhysicsLab(page, base) {
  await page.emulateMedia({
    reducedMotion: 'no-preference',
    colorScheme: 'light'
  })
  const assets = []
  const requested = (r) => {
    if (new URL(r.url()).pathname.includes('/motion/')) assets.push(r.url())
  }
  page.on('request', requested)
  try {
    await page.goto(base + '#guide')
    await page.locator('main[data-route="guide"]').waitFor()
    assert.equal(assets.length, 0, 'reading a guide should not load physics')
    // No real audio or vibration during a test, even on supported devices.
    await page.evaluate(() => {
      window.labOutputs = { audio: 0, vibrate: [], closed: 0 }
      const control = {
        setValueAtTime() {},
        exponentialRampToValueAtTime() {},
        linearRampToValueAtTime() {}
      }
      class SilentAudio {
        state = 'running'
        currentTime = 0
        createOscillator() {
          return {
            frequency: control,
            connect() {},
            start() {
              labOutputs.audio++
            },
            stop() {},
            disconnect() {}
          }
        }
        createGain() {
          return { gain: control, connect() {}, disconnect() {} }
        }
        close() {
          labOutputs.closed++
          return Promise.resolve()
        }
      }
      Object.defineProperty(window, 'AudioContext', {
        configurable: true,
        value: SilentAudio
      })
      Object.defineProperty(navigator, 'vibrate', {
        configurable: true,
        value: (ms) => {
          labOutputs.vibrate.push(ms)
          return true
        }
      })
      location.hash = 'motion'
    })
    const lab = page.locator('#lab')
    await lab.waitFor()
    assert.ok(assets.some((a) => a.endsWith('/motion/index.js')))
    const find = (id) => lab.locator('#' + id)
    const select = (id, value) =>
      find(id)
        .locator('grow-option[value="' + value + '"]')
        .click()
    const code = () => find('snippet').evaluate((el) => el.code)
    const state = (label) =>
      page.waitForFunction(
        (expected) => document.querySelector('#dragState')?.textContent === expected,
        label
      )

    assert.equal(await find('ratio').textContent(), '0.75')
    assert.equal(await find('duration').textContent(), '240 ms')
    assert.ok((await code()).includes('--grow-spring: linear('))
    await select('presets', 'bounce')
    assert.equal(await find('damping').locator('input').inputValue(), '19')
    await find('damping').locator('input').press('ArrowRight')
    assert.equal(await find('presets').evaluate((el) => el.value), 'custom')
    await select('sourceMode', 'js')
    assert.match(await code(), /damping: 20/)
    await find('restore').click()
    assert.equal(await find('ratio').textContent(), '0.75')

    // Pause visual time enough to reverse before the crest, checking the
    // inherited velocity as well as the drawn position on either side.
    const reverse = await page.evaluate(async () => {
      const get = (id) => document.getElementById(id)
      const slow = get('slow')
      slow.checked = true
      slow.dispatchEvent(new Event('change'))
      get('replay').click()
      for (let i = 0; i < 90; i++) {
        await new Promise((resolve) => requestAnimationFrame(resolve))
        const left = parseFloat(get('orb').style.left)
        if (left > 35 && left < 65) {
          const speed = parseFloat(get('springSpeed').textContent)
          get('reverse').click()
          return [
            left,
            parseFloat(get('orb').style.left),
            speed,
            parseFloat(get('springSpeed').textContent),
            get('trace').getAttribute('d')
          ]
        }
      }
      throw Error('Missing running curve')
    })
    assert.ok(Math.abs(reverse[0] - reverse[1]) < 5, JSON.stringify(reverse.slice(0, 4)))
    assert.ok(reverse[2] > 0 && reverse[3] > 0)
    assert.ok(!/Infinity|NaN/.test(reverse[4]))
    await page.waitForFunction(() => !document.querySelector('#runway').hasAttribute('data-running'))
    assert.equal(await find('springPosition').textContent(), '0.0 px')
    assert.equal(await find('springSpeed').textContent(), '0 px/s')
    assert.deepEqual(await page.evaluate(() => labOutputs), {
      audio: 0,
      vibrate: [],
      closed: 0
    })
    await find('labSound').evaluate((el) => el.click())
    assert.equal(await find('labSound').evaluate((el) => el.checked), false)
    await find('labSound').locator('input').press('Space')
    await find('labHaptics').locator('input').click()
    assert.deepEqual(await page.evaluate(() => labOutputs), {
      audio: 0,
      vibrate: [],
      closed: 0
    })
    await find('replay').click()
    assert.deepEqual(await page.evaluate(() => [labOutputs.audio, labOutputs.vibrate]), [1, [6]])

    await select('labModes', 'drag')
    await state('第 3 档')
    const puck = find('puck')
    const activate = (key) => puck.locator('button').press(key)
    await activate('ArrowRight')
    await state('第 4 档')
    await activate('Home')
    await state('第 1 档')
    await activate('End')
    await state('第 5 档')
    await activate('Enter')
    await state('第 1 档')
    await find('dragReset').click()
    await state('第 3 档')
    const box = await puck.boundingBox()
    const x = box.x + box.width / 2,
      y = box.y + box.height / 2
    const pull = async () => {
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x + 110, y + 5, { steps: 6 })
      await state('跟手中')
    }
    await pull()
    assert.ok((await puck.boundingBox()).x > box.x + 80)
    await page.keyboard.press('Escape')
    await page.mouse.up()
    await state('第 3 档')
    await pull()
    await page.mouse.up()
    await page.waitForFunction(() => /第 [45] 档/.test(document.querySelector('#dragState').textContent))
    await select('releaseMode', 'free')
    await activate('Home')
    await state('停在 0%')
    await find('flick').click()
    await state('停在 34%')
    assert.match(await code(), /\.glide\(/)
    await find('friction').locator('input').press('End')
    assert.match(await code(), /friction: 14/)
    assert.equal(await find('dragSpeed').textContent(), '0 px/s')

    await select('labModes', 'shared')
    await select('photoChoice', 'tide')
    await select('photoEase', 'bouncy')
    await find('photoDuration').locator('input').press('End')
    assert.match(await code(), /duration: 900/)
    const photo = find('sharedPhoto')
    await find('motionPhoto').evaluate((img) => img.decode())
    const frames = await photo.evaluate(async (tile) => {
      tile.focus()
      const width = () => tile.getBoundingClientRect().width
      const before = width()
      tile.click()
      const animation = tile.getAnimations()[0]
      animation.pause()
      animation.currentTime = 0
      const start = width()
      animation.currentTime = 255
      const mid = width()
      tile.click()
      const reverse = tile.getAnimations()[0]
      reverse.pause()
      reverse.currentTime = 0
      const back = width()
      reverse.finish()
      await new Promise((resolve) => requestAnimationFrame(resolve))
      return [
        before,
        start,
        mid,
        back,
        width(),
        tile.getAttribute('aria-expanded'),
        document.activeElement === tile
      ]
    })
    assert.ok(Math.abs(frames[0] - frames[1]) < 1 && frames[2] > frames[0] + 10, JSON.stringify(frames))
    assert.ok(
      Math.abs(frames[2] - frames[3]) < 1 && Math.abs(frames[0] - frames[4]) < 1,
      JSON.stringify(frames)
    )
    assert.deepEqual(frames.slice(5), ['false', true])
    await photo.evaluate((tile) => {
      tile.click()
      tile.getAnimations()[0].pause()
    })
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' })
    await page.waitForFunction(() => !document.querySelector('#sharedPhoto').getAnimations().length)
    assert.equal(await photo.getAttribute('aria-expanded'), 'true')
    assert.ok(await find('labSound').locator('input').isDisabled())
    await select('labModes', 'spring')
    assert.ok(await find('playActions').isHidden())
    assert.ok((await find('explain').textContent()).includes('减少动态'))
    await select('presets', 'bounce')
    assert.equal(await find('damping').locator('input').inputValue(), '19')
    await page.setViewportSize({ width: 320, height: 744 })
    for (const mode of ['spring', 'drag', 'shared']) {
      await select('labModes', mode)
      const fits = await lab.evaluate((root) => [
        document.documentElement.scrollWidth <= innerWidth + 1,
        root.querySelectorAll('button,input,textarea,select').length,
        root.querySelectorAll('[data-lab-panel]:not([hidden])').length,
        [...root.querySelectorAll('grow-segmented')]
          .filter((el) => el.offsetWidth)
          .every((el) => el.shadowRoot.querySelector('[part=track]').scrollWidth <= el.clientWidth + 1)
      ])
      assert.deepEqual(fits, [true, 0, 2, true], mode)
      if (mode === 'drag') {
        // Mode-specific tuning persists across tabs. Re-establish snapping.
        await find('dragReset').click()
        await state('第 3 档')
        await find('flick').click()
        await state('第 4 档')
        assert.equal(await find('dragSpeed').textContent(), '0 px/s')
        if (page.context().browser()?.browserType().name() === 'chromium') {
          const session = await page.context().newCDPSession(page)
          const send = (type, x, y) =>
            session.send('Input.dispatchTouchEvent', {
              type,
              touchPoints: x === undefined ? [] : [{ x, y }]
            })
          const locate = async () => {
            await find('dragReset').click()
            await state('第 3 档')
            await find('dockField').evaluate((el) =>
              el.scrollIntoView({ block: 'center', behavior: 'instant' })
            )
            const { x, y, width, height } = await puck.boundingBox()
            return {
              cx: x + width / 2,
              cy: y + height / 2,
              scroll: await page.evaluate(() => scrollY)
            }
          }
          try {
            await session.send('Emulation.setTouchEmulationEnabled', {
              enabled: true,
              maxTouchPoints: 2
            })
            const start = await locate()
            await send('touchStart', start.cx, start.cy)
            for (const dx of [26, 56, 71]) await send('touchMove', start.cx + dx, start.cy)
            await send('touchEnd')
            await state('第 5 档')
            assert.equal(await page.evaluate(() => scrollY), start.scroll)
            const next = await locate()
            await send('touchStart', next.cx, next.cy)
            for (const dy of [30, 60, 90, 120]) await send('touchMove', next.cx + 1, next.cy - dy)
            await send('touchEnd')
            await page.waitForFunction((y) => scrollY > y + 10, next.scroll)
            await state('第 3 档')
          } finally {
            await session.send('Emulation.setTouchEmulationEnabled', {
              enabled: false
            })
            await session.detach()
            await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
          }
        }
      }
      if (mode === 'shared') {
        await find('togglePhoto').click()
        assert.equal(await photo.getAttribute('aria-expanded'), 'true')
        assert.equal(await photo.evaluate((el) => el.getAnimations().length), 0)
      }
    }
    await page.evaluate(() => {
      location.hash = 'guide'
    })
    await page.locator('main[data-route="guide"]').waitFor()
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.evaluate(() => {
      location.hash = 'motion'
    })
    await lab.waitFor()
    assert.equal(await find('labSound').evaluate((el) => el.checked), false)
    assert.equal(await find('labHaptics').evaluate((el) => el.checked), false)
    assert.equal(await page.locator('link[href$="/motion.css"]').count(), 1)
  } finally {
    page.off('request', requested)
    await page.emulateMedia({ reducedMotion: null, colorScheme: null })
  }
}
