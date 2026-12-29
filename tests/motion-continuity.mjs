import assert from 'node:assert/strict'
import { spring } from '../motion/src/physics.js'

export async function testMotionContinuity(page, base) {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(base + 'fixture.html')
  const result = await page.evaluate(async () => {
    await Promise.all([import('./effects.js'), import('./mobile.js'), import('./social.js')])
    async function mount(html) {
      document.body.innerHTML = '<main style="width:300px">' + html + '</main>'
      await Promise.resolve()
      await Promise.resolve()
      return document.querySelector('main').firstElementChild
    }
    const outputs = { gestures: [], pages: [] }
    for (const type of ['carousel', 'orbit']) {
      const slides =
        type === 'carousel'
          ? '<img alt="一"><img alt="二"><img alt="三">'
          : '<div>一</div><div>二</div><div>三</div>'
      async function release(last, extraMove, upTime = 37) {
        const el = await mount('<grow-' + type + '>' + slides + '</grow-' + type + '>')
        const surface = el.shadowRoot.querySelector(type === 'carousel' ? '[part=viewport]' : '[part=stage]')
        function dispatch(kind, x, t) {
          const event = new PointerEvent('pointer' + kind, {
            pointerId: 17,
            isPrimary: true,
            button: 0,
            buttons: kind === 'up' ? 0 : 1,
            clientX: 210 + x,
            clientY: 100,
            pointerType: 'touch',
            bubbles: true,
            composed: true,
            cancelable: true
          })
          Object.defineProperty(event, 'timeStamp', { value: 5000 + t })
          surface.dispatchEvent(event)
        }
        dispatch('down', 0, 0)
        dispatch('move', -8, 18)
        if (extraMove) dispatch('move', last, 37)
        dispatch('up', last, upTime)
        const index = el.index
        el.remove()
        return index
      }
      outputs.gestures.push([
        type,
        await release(-33, false),
        await release(-33, true),
        await release(-33, true, 180)
      ])
    }
    const pull = await mount('<grow-pull-refresh threshold="72">内容</grow-pull-refresh>')
    const surface = pull.shadowRoot.querySelector('[part=content]')
    function touch(type, y) {
      const event = new Event(type, { bubbles: true, composed: true, cancelable: true })
      const point = { identifier: 2, clientX: 60, clientY: y }
      Object.assign(event, { touches: type === 'touchend' ? [] : [point], changedTouches: [point] })
      surface.dispatchEvent(event)
    }
    touch('touchstart', 0)
    touch('touchmove', 52)
    touch('touchend', 82)
    outputs.refresh = pull.refreshing
    pull.remove()

    // Drive every device to exactly 100 ms, including a partial last frame.
    const request = window.requestAnimationFrame,
      cancel = window.cancelAnimationFrame
    const queue = new Map()
    let now = 5000,
      id = 0
    function step(ms) {
      now += ms
      const callbacks = [...queue.values()]
      queue.clear()
      callbacks.forEach((fn) => fn(now))
    }
    try {
      Object.defineProperty(performance, 'now', { configurable: true, value: () => now })
      window.requestAnimationFrame = (fn) => {
        queue.set(++id, fn)
        return id
      }
      window.cancelAnimationFrame = (key) => queue.delete(key)
      for (const fps of [24, 30, 60, 90, 120, 144]) {
        const book = await mount('<grow-book-card>海岸手记</grow-book-card>')
        step(2)
        book.open = true
        let t = 0
        while (t < 100 - 1e-5) {
          const dt = Math.min(1000 / fps, 100 - t)
          step(dt)
          t += dt
        }
        const angles = Array.from(book.shadowRoot.querySelectorAll('[part=page]'), (p) =>
          parseFloat(p.style.transform.split('rotateY(')[1])
        ).reverse()
        outputs.pages.push([fps, angles])
        book.remove()
      }
      const stream = await mount('<grow-stream speed="20" effect="plain"></grow-stream>')
      step(20)
      stream.addEventListener('finish', () => stream.write('12345678901234567890'), { once: true })
      stream.write('A')
      stream.finish()
      step(320)
      step(16)
      outputs.streaming = [stream.displayedText, stream.pending, queue.size]
      stream.remove()

      const count = await mount('<grow-number value="0" duration="300" digits="2"></grow-number>')
      const face = count.shadowRoot.querySelector('[part=motion]')
      count.value = 100
      step(85)
      const before = face.dataset.first
      count.value = 0
      outputs.reverse = [before, face.dataset.first]
      step(1000)
      count.remove()
      outputs.cleanup = [face.hidden, queue.size]
      return outputs
    } finally {
      window.requestAnimationFrame = request
      window.cancelAnimationFrame = cancel
      delete performance.now
    }
  })
  assert.deepEqual(result.gestures, [
    ['carousel', 1, 1, 0],
    ['orbit', 1, 1, 0]
  ])
  assert.ok(result.refresh, 'The final changedTouch crossed the refresh threshold')
  const reference = spring(0, 1, { stiffness: 240, damping: 26.6 })
  for (const [fps, angles] of result.pages) {
    assert.equal(angles.length, 4)
    for (const [index, value] of angles.entries()) {
      const page = index + 1
      const expected = -42 * 0.7 ** page * reference.at(Math.max(0, 100 - page * 28)).value
      assert.ok(
        Math.abs(value - expected) < 0.001,
        fps + ' Hz, page ' + page + ' ' + value + ' vs ' + expected
      )
    }
  }
  assert.deepEqual(result.streaming, ['A', 20, 1])
  assert.equal(result.reverse[0], result.reverse[1])
  assert.deepEqual(result.cleanup, [true, 0])
}
