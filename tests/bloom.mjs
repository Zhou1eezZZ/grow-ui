import assert from 'node:assert/strict'

// Test rendering behavior, not a fixed FPS or a pixel-perfect image. Hardware,
// color management and antialiasing differ between engines and CI runners.
export async function testBloom(page, baseURL) {
  await page.goto(baseURL + 'fixture.html')
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })
  try {
    assert.equal(await page.evaluate(() => !!customElements.get('grow-bloom')), false)
    const config = await page.evaluate(async () => {
      const { GrowBloom } = await import('./bloom.js')
      const stage = document.createElement('div')
      stage.style.cssText = 'width:min(300px,100%);min-height:350vh'
      stage.dataset.growTheme = 'dark'
      document.body.append(stage)
      const root = stage.attachShadow({ mode: 'open' })
      const plant = document.createElement('grow-bloom')
      const canvas = plant.shadowRoot.querySelector('canvas')
      const ctx = canvas.getContext('2d')
      const test = (window.bloomCase = { stage, root, plant, canvas, count: 0 })
      // Count clears on this canvas only, without patching rAF or other components.
      const clear = ctx.clearRect.bind(ctx)
      ctx.clearRect = (...args) => {
        test.count++
        clear(...args)
      }
      test.sample = () => {
        const { width: w, height: h } = canvas
        const pixels = ctx.getImageData(0, 0, w, h).data
        let ink = 0,
          leaves = 0,
          light = 0
        for (let i = 0; i < pixels.length; i += 16) {
          const a = pixels[i + 3]
          ink += a
          if (i < pixels.length * 0.45) leaves += a
          light += (pixels[i] + pixels[i + 1] + pixels[i + 2]) * a
        }
        return { w, h, ink, leaves, brightness: light / ink }
      }
      const speeds = [plant.speed]
      for (const speed of [-1, 10, 1]) {
        plant.speed = speed
        speeds.push(plant.speed)
      }
      plant.paused = true
      root.append(plant)
      return [
        plant instanceof GrowBloom,
        canvas.getAttribute('aria-hidden'),
        speeds,
        plant.hasAttribute('paused')
      ]
    })
    assert.deepEqual(config, [true, 'true', [1, 0.1, 3, 1], true])

    const count = () => page.evaluate(() => window.bloomCase.count)
    const sample = () => page.evaluate(() => window.bloomCase.sample())
    const active = async () => {
      const before = await count()
      await page.waitForFunction((n) => window.bloomCase.count >= n + 3, before, { timeout: 5000 })
    }
    const idle = async (reason) => {
      // The initial draw and resize/intersection observations may still be pending.
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve)))
          )
      )
      const before = await count()
      await page.waitForTimeout(180)
      assert.equal(await count(), before, reason)
    }

    await idle('A paused element must not loop')
    const dark = await sample()
    assert.ok(dark.w > 0 && dark.h > 0 && Math.abs(dark.w / dark.h - 600 / 448) < 0.02)
    assert.ok(dark.ink > 0 && dark.leaves > 0, 'Initially paused bloom shows developed leaves')
    await page.evaluate(() => {
      window.bloomCase.stage.dataset.growTheme = 'light'
    })
    await idle('Changing an ancestor theme only repaints the paused frame')
    const light = await sample()
    assert.ok(dark.brightness > light.brightness + 20, 'Theme crosses the host shadow root')
    await page.evaluate(() => window.bloomCase.plant.setAttribute('tone', 'dark'))
    assert.ok((await sample()).brightness > (dark.brightness + light.brightness) / 2, 'Explicit tone wins')

    // Keep the sprout small even when the test machine is busy.
    await page.evaluate(() => {
      const { plant } = window.bloomCase
      plant.removeAttribute('tone')
      plant.speed = 0.1
      plant.replay()
    })
    await active()
    assert.equal(await page.evaluate(() => window.bloomCase.plant.paused), false)
    await page.evaluate(() => {
      window.bloomCase.plant.paused = true
    })
    await idle('Pausing during growth cancels the pending redraw')
    assert.ok((await sample()).leaves < light.leaves * 0.3, 'Replay returns to the sprout')
    await page.evaluate(() => {
      window.bloomCase.stage.dataset.growTheme = 'dark'
    })
    await idle('A paused sprout stays paused across theme changes')
    assert.ok(
      (await sample()).leaves < dark.leaves * 0.3,
      'Changing theme must not finish a paused animation'
    )
    await page.evaluate(() => {
      window.bloomCase.stage.style.width = '180px'
    })
    await idle('Resize while paused')
    assert.ok((await sample()).w < dark.w)

    await page.evaluate(() => {
      window.bloomCase.plant.paused = false
    })
    await active()
    await page.evaluate(() => scrollTo(0, innerHeight * 2))
    await page.waitForFunction(() => window.bloomCase.plant.getBoundingClientRect().bottom < 0)
    await idle('Off-screen bloom must not loop')
    await page.evaluate(() => scrollTo(0, 0))
    await active()

    // Headless browsers can keep every tab visible. Exercise the visibility
    // event explicitly, then put the original document getter back.
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    try {
      await idle('A hidden document must not keep painting')
    } finally {
      await page.evaluate(() => {
        delete document.hidden
        document.dispatchEvent(new Event('visibilitychange'))
      })
    }
    await active()

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await idle('Reduced motion must stop an active bloom')
    const still = await sample()
    assert.ok(still.ink > 0 && still.leaves > 0)
    await page.evaluate(() => window.bloomCase.plant.replay())
    await idle('Replay respects reduced motion')
    assert.deepEqual(await sample(), still)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await active()

    await page.evaluate(() => window.bloomCase.plant.remove())
    const removed = await count()
    await page.evaluate(() => {
      window.bloomCase.stage.dataset.growTheme = 'light'
    })
    await idle('Removing the host releases observers and animation callbacks')
    assert.equal(await count(), removed)
    await page.evaluate(() => {
      const { root, plant } = window.bloomCase
      root.append(plant)
    })
    await active()
  } finally {
    await page.evaluate(() => {
      window.bloomCase?.stage.remove()
      delete window.bloomCase
    })
    await page.emulateMedia({ colorScheme: null, reducedMotion: null })
  }
}
