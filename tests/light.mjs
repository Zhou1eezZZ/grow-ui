import assert from 'node:assert/strict'

// Observe the card's own paint calls and pixels. The exact bitmap depends on the GPU.
export async function testLight(page, base) {
  await page.goto(base + 'fixture.html')
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })
  const setup = await page.evaluate(async () => {
    const { GrowGlowCard } = await import('./light.js')
    const host = document.createElement('div')
    host.style.cssText = 'width:320px;min-height:320vh'
    host.dataset.growTheme = 'dark'
    document.body.append(host)
    const testRoot = host.attachShadow({ mode: 'open' })
    testRoot.innerHTML =
      '<grow-glow-card active paused dots><p>计划</p><grow-switch>提醒</grow-switch></grow-glow-card>'
    const card = testRoot.querySelector('grow-glow-card')
    const canvas = card.shadowRoot.querySelector('canvas')
    const ctx = canvas.getContext('2d')
    const state = (window.tour = { card, host, canvas, count: 0 })
    const clear = ctx.clearRect.bind(ctx)
    ctx.clearRect = (...v) => {
      state.count++
      clear(...v)
    }
    state.pixels = () => {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
      let alpha = 0,
        red = 0
      for (let i = 0; i < data.length; i += 16) {
        alpha += data[i + 3]
        red += data[i] * data[i + 3]
      }
      return { alpha, red }
    }
    const data = [
      card instanceof GrowGlowCard,
      card.tone,
      card.intensity,
      card.paused,
      canvas.getAttribute('aria-hidden')
    ]
    card.tone = 'unknown'
    card.intensity = 300
    data.push(card.tone, card.intensity)
    return data
  })
  assert.deepEqual(setup, [true, 'theme', 75, true, 'true', 'tide', 100])
  const count = () => page.evaluate(() => window.tour.count)
  const sample = () => page.evaluate(() => window.tour.pixels())
  const idle = async (why) => {
    await page.waitForTimeout(170)
    const n = await count()
    await page.waitForTimeout(185)
    assert.equal(await count(), n, why)
  }
  const live = async () => page.waitForFunction((n) => window.tour.count >= n + 3, await count())
  await page.waitForFunction(() => window.tour.pixels().alpha > 0)
  await idle('Static frame')
  const dark = await sample()
  await page.evaluate(() => (window.tour.host.dataset.growTheme = 'light'))
  await page.waitForFunction((n) => window.tour.pixels().alpha !== n, dark.alpha)
  const light = await sample()
  assert.ok(light.alpha < dark.alpha)
  await page.evaluate(() => (window.tour.card.tone = 'ember'))
  assert.ok((await sample()).red > light.red)
  await page.evaluate(() => (window.tour.card.active = false))
  assert.equal((await sample()).alpha, 0)
  // WebKit follows the host's keyboard navigation policy for Tab on checkboxes.
  await page.locator('grow-switch input').focus()
  await page.waitForFunction(() => window.tour.pixels().alpha > 0)
  await page.keyboard.press('Space')
  assert.equal(await page.locator('grow-switch').evaluate((el) => el.checked), true)
  await page.evaluate(() => {
    window.tour.card.paused = false
    window.tour.card.active = true
  })
  await live()
  await page.evaluate(() => scrollTo(0, innerHeight * 2))
  await idle('Off screen')
  await page.evaluate(() => scrollTo(0, 0))
  await live()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await idle('Reduced motion')
  assert.ok((await sample()).alpha > 0)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await live()
  await page.evaluate(() => window.tour.card.setAttribute('speed', '0'))
  await idle('Zero speed')
  await page.evaluate(() => {
    window.tour.card.removeAttribute('speed')
    window.tour.card.remove()
  })
  const n = await count()
  await idle('No callbacks after disconnect')
  assert.equal(await count(), n)
  await page.evaluate(() => window.tour.host.shadowRoot.append(window.tour.card))
  await live()
}
