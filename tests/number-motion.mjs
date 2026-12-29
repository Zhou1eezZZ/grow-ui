import assert from 'node:assert/strict'

export async function testNumberMotion(page, base) {
  const url = base + 'number-motion.js'
  const requests = []
  const record = (req) => {
    if (req.url() === url) requests.push(req.url())
  }
  page.on('request', record)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  try {
    await page.goto(base + 'fixture.html')
    const basic = await page.evaluate(async () => {
      await import('./social.js')
      const n = (window.counter = document.createElement('grow-number'))
      n.value = 1
      document.body.append(n)
      const initial = [n.effect, n.duration, n.formatted]
      n.value = 2
      n.effect = 'count'
      initial.push(n.duration)
      n.value = 3
      n.effect = 'none'
      n.duration = 650
      n.value = 4
      initial.push(n.shadowRoot.querySelector('[part=motion]').hidden, n.formatted)
      n.duration = 0
      n.effect = 'roll'
      n.value = 5
      return initial
    })
    assert.deepEqual(basic, ['auto', 380, '1', 1200, true, '4'])
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.evaluate(() => {
      counter.duration = 1500
      counter.value = 6
    })
    assert.equal(requests.length, 0, 'static, default, count and reduced displays stay self-contained')

    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.waitForFunction(() => !matchMedia('(prefers-reduced-motion:reduce)').matches)
    await page.route(url, (route) => route.abort('failed'), { times: 1 })
    await page.evaluate(() => {
      counter.value = 7
    })
    await page.waitForFunction(() => counter.shadowRoot.querySelector('[part=motion]').hidden)
    assert.equal(requests.length, 1)
    assert.equal(
      await page.evaluate(() => counter.shadowRoot.querySelector('[part=number]').textContent.trim()),
      '7'
    )

    // An earlier import cannot take ownership after the caller changes mode.
    let release
    const pending = new Promise((resolve) => {
      release = resolve
    })
    await page.route(
      url,
      async (route) => {
        await pending
        await route.continue()
      },
      { times: 1 }
    )
    const retried = page.waitForRequest(url)
    try {
      await page.evaluate(() => {
        counter.value = 8
      })
      await retried
      await page.evaluate(() => {
        counter.effect = 'none'
        counter.value = 9
      })
    } finally {
      release()
    }
    await page.evaluate(async () => {
      await import('./number-motion.js')
    })
    assert.deepEqual(
      await page.evaluate(() => [
        counter.formatted,
        counter.shadowRoot.querySelector('[part=motion]').hidden
      ]),
      ['9', true]
    )
    await page.evaluate(() => {
      counter.effect = 'flip'
      counter.value = 10
    })
    await page.waitForFunction(() => !!counter.shadowRoot.querySelector('[data-column]'))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForFunction(() => !counter.shadowRoot.querySelector('[data-number-layer]'))
    assert.equal(await page.evaluate(() => counter.formatted), '10')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.waitForFunction(() => !matchMedia('(prefers-reduced-motion:reduce)').matches)

    const defects = await page.evaluate(async () => {
      counter.remove()
      const request = window.requestAnimationFrame,
        cancel = window.cancelAnimationFrame
      let now = 5000,
        seq = 0
      const queue = new Map(),
        errors = []
      const check = (ok, why) => {
        if (!ok) errors.push(why)
      }
      const tick = (ms) => {
        now += ms
        const frames = [...queue.values()]
        queue.clear()
        frames.forEach((fn) => fn(now))
      }
      function make(effect, start, locale = 'en-US', digits = 0) {
        const el = document.createElement('grow-number')
        el.style.cssText = 'font: 600 24px/1.4 system-ui; font-variant-numeric:tabular-nums'
        el.effect = effect
        el.locale = locale
        el.digits = digits
        el.value = start
        document.body.append(el)
        const face = el.shadowRoot.querySelector('[part=motion]')
        const actual = el.shadowRoot.querySelector('[part=value]')
        const box = el.shadowRoot.querySelector('[part=number]')
        const col = (key) => face.querySelector('[data-column="' + key + '"]')
        const checkText = () => {
          check(box.textContent === el.formatted && actual.textContent === el.formatted, effect + ' copy')
          check(face.getAttribute('aria-hidden') === 'true' && !face.textContent, effect + ' accessibility')
        }
        const ready = async (target) => {
          el.value = target
          const previous = face.firstElementChild
          for (let i = 0; i < 60; i++) {
            if (face.firstElementChild && face.firstElementChild !== previous) break
            await new Promise((resolve) => setTimeout(resolve, 4))
          }
          check(!face.hidden && face.firstElementChild, effect + ' effect loaded')
          checkText()
        }
        const done = () => {
          tick(3000)
          checkText()
          check(face.hidden && !face.children.length && !queue.size && !box.style.width, effect + ' settled')
          el.remove()
        }
        return { el, face, actual, box, col, ready, done }
      }
      try {
        Object.defineProperty(performance, 'now', { configurable: true, value: () => now })
        window.requestAnimationFrame = (fn) => {
          queue.set(++seq, fn)
          return seq
        }
        window.cancelAnimationFrame = (id) => queue.delete(id)
        const count = make('count', 0)
        count.el.value = 100
        tick(300)
        check(count.face.dataset.first === '58', 'count decelerates from the first frame')
        const intermediate = count.face.dataset.first
        count.el.value = 50
        check(count.face.dataset.first === intermediate, 'retarget a running count')
        count.done()
        const roll = make('roll', 12480.5, 'en-US', 2)
        roll.el.minDigits = 11
        check(roll.el.duration === 700, 'roll timing')
        await roll.ready(15080.5)
        const stable = roll.col('fraction0')
        const anchor = stable.getBoundingClientRect().left
        tick(25)
        const r = (key) => getComputedStyle(roll.col(key).firstElementChild).transform
        check(r('integer2') !== r('integer3'), 'the lower reel leads the next')
        check(r('integer0') === 'none' && r('fraction1') === 'none', 'unchanged positions')
        tick(330)
        check(stable.getBoundingClientRect().left === anchor, 'fraction alignment')
        const layer = roll.face.firstElementChild
        await roll.ready(13781.5)
        check(roll.face.contains(layer) && queue.size === 1, 'retain the displayed layer on interruption')
        tick(100)
        check(!roll.face.contains(layer), 'release the interrupted layer')
        roll.done()

        for (const locale of ['en-US', 'de-DE', 'hi-IN', 'ar-EG', 'fa-IR', 'en-u-nu-mathbold']) {
          const item = make('roll', -999.25, locale, 2)
          item.el.dir = locale === 'ar-EG' || locale === 'fa-IR' ? 'rtl' : 'ltr'
          item.el.style.transform = 'scale(.8)'
          item.el.minDigits = 11
          const width = item.box.getBoundingClientRect().width
          await item.ready(-1000.25)
          const expected = new Intl.NumberFormat(locale, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          }).format(-1000.25)
          check(
            item.el.formatted === expected && item.col('integer3') && item.col('decimal0'),
            locale + ' grouping'
          )
          tick(240)
          check(Math.abs(width - item.box.getBoundingClientRect().width) < 1, locale + ' width')
          check(!/NaN|Infinity/.test(item.face.innerHTML), locale + ' finite')
          item.done()
        }
        for (const mode of ['flip', 'roll', 'morph']) {
          const item = make(mode, 9999, 'zh-CN')
          item.el.compact = true
          await item.ready(10000)
          tick(item.el.duration / 2)
          check(!item.col('integer0') && item.el.formatted === '1万', mode + ' unit boundary')
          check(item.face.querySelector('[data-glyph]').style.filter.startsWith('blur('), mode + ' crossfade')
          item.done()
        }

        const flip = make('flip', 59)
        await flip.ready(58)
        check(flip.el.duration === 560 && flip.col('integer1').children.length === 1, 'flip holds tens')
        const page = flip.col('integer0').lastElementChild
        tick(140)
        check(page.dataset.glyph === '9' && page.style.transform.includes('-45deg'), 'top half folds')
        tick(280)
        check(
          page.dataset.glyph === '8' &&
            page.style.transform.includes('45deg') &&
            !page.style.transform.includes('-45deg'),
          'bottom half lands'
        )
        flip.done()

        for (const dir of [1, -1]) {
          const slide = make('slide', 48)
          await slide.ready(48 + dir)
          tick(190)
          const values = Array.from(
            slide.face.querySelectorAll('[data-glyph]'),
            (n) => new DOMMatrix(getComputedStyle(n).transform).m42
          )
          check(values[0] * dir > 0 && values[1] * dir < 0, 'slide ' + dir)
          slide.done()
        }
        const pop = make('pop', 128)
        await pop.ready(129)
        tick(123)
        const peak = new DOMMatrix(getComputedStyle(pop.face.querySelector('[data-glyph]')).transform).a
        check(peak > 1.19 && peak <= 1.211, 'pop peak')
        pop.done()

        const busy = make('roll', 0)
        for (const next of [1, 2, 3]) {
          await busy.ready(next)
          tick(100)
        }
        busy.el.value = 4
        check(
          busy.face.hidden && busy.actual.getAttribute('aria-live') === 'off' && !queue.size,
          'high-rate fallback'
        )
        tick(200)
        await busy.ready(5)
        check(busy.actual.getAttribute('aria-live') === 'polite', 'restore after burst')
        busy.el.remove()
        check(!queue.size && !busy.face.children.length, 'disconnected cleanup')
      } finally {
        window.requestAnimationFrame = request
        window.cancelAnimationFrame = cancel
        delete performance.now
      }
      return errors
    })
    assert.deepEqual(defects, [])

    // Exercise the exact registered helper through the other flat loaders.
    for (const entry of ['all', 'auto', 'register/number']) {
      const before = requests.length
      await page.goto(base + 'bare.html')
      await page.evaluate(async (name) => {
        document.body.innerHTML = '<grow-number value="58" effect="flip" duration="1300"></grow-number>'
        await import('./' + name + '.js')
        await customElements.whenDefined('grow-number')
      }, entry)
      assert.equal(requests.length, before, entry + ' loaded motion before interaction')
      await page.evaluate(() => {
        document.querySelector('grow-number').value = 57
      })
      await page.waitForFunction(() =>
        document.querySelector('grow-number').shadowRoot.querySelector('[data-column]')
      )
      assert.equal(await page.locator('grow-number').evaluate((n) => n.formatted), '57')
      assert.equal(requests.length, before + 1, entry + ' did not request the shared module')
    }
  } finally {
    page.off('request', record)
    await page.emulateMedia({ reducedMotion: null })
  }
}
