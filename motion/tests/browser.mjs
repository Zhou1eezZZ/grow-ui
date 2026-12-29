import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { chromium, firefox, webkit } from 'playwright'

const html =
  '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><style>*{box-sizing:border-box}body{margin:0}button{font:inherit} [hidden]{display:none!important} #pad{position:absolute;left:25px;top:165px;width:204px;height:110px;touch-action:pan-y pinch-zoom;user-select:none;-webkit-user-select:none}</style><body></body>'
const root = new URL('../dist/', import.meta.url)
const server = createServer(async (req, res) => {
  try {
    if (req.url === '/') return res.writeHead(200, { 'Content-Type': 'text/html;charset=utf-8' }).end(html)
    if (!/^\/[a-z]+\.js$/.test(req.url)) throw Error('Unknown path')
    const data = await readFile(new URL(req.url.slice(1), root))
    res.writeHead(200, { 'Content-Type': 'text/javascript' }).end(data)
  } catch {
    res.writeHead(404).end()
  }
})

async function transition(page) {
  const result = await page.evaluate(async () => {
    document.body.innerHTML =
      '<button id="a" style="position:absolute;left:20px;top:23px;width:84px;height:48px">A</button><section style="position:absolute;left:140px;top:220px;transform:scale(.9);transform-origin:top left"><button hidden id="b" style="width:178px;height:98px;transform:translate(4px,7px) scale(.92);transform-origin:25% 75%">B</button></section>'
    const a = document.querySelector('#a'),
      b = document.querySelector('#b')
    const style = b.getAttribute('style')
    const rect = (node) => {
      const { x, y, width, height } = node.getBoundingClientRect()
      return [x, y, width, height]
    }
    const start = rect(a)
    const first = api.shared(
      a,
      () => {
        a.hidden = true
        b.hidden = false
        b.focus()
        return b
      },
      { duration: 800 }
    )
    const forward = b.getAnimations()[0]
    if (!forward) throw Error('No forward motion')
    forward.pause()
    forward.currentTime = 0
    const inverted = rect(b)
    forward.currentTime = 290
    const mid = rect(b)
    const reverse = api.shared(
      b,
      () => {
        b.hidden = true
        a.hidden = false
        a.focus()
        return a
      },
      { duration: 800 }
    )
    const back = a.getAnimations()[0]
    if (!back) throw Error('No inverse motion')
    back.pause()
    back.currentTime = 0
    const fromMid = rect(a)
    back.finish()
    const statuses = await Promise.all([first, reverse])
    return {
      start,
      inverted,
      mid,
      fromMid,
      statuses,
      final: rect(a),
      restored: style === b.getAttribute('style') && document.activeElement === a,
      count: document.getAnimations().length,
      buttons: document.querySelectorAll('button').length
    }
  })
  assert.deepEqual(result.statuses, ['cancelled', 'finished'])
  assert.equal(result.restored, true)
  assert.equal(result.count, 0)
  assert.equal(result.buttons, 2)
  assert.ok(result.mid[1] > result.start[1] + 50)
  for (const [a, b] of [
    [result.start, result.inverted],
    [result.mid, result.fromMid],
    [result.start, result.final]
  ]) {
    assert.ok(
      a.every((n, i) => Math.abs(n - b[i]) < 1),
      JSON.stringify(result)
    )
  }

  const statuses = await page.evaluate(async () => {
    const a = document.querySelector('#a')
    const setX = (n) => {
      a.style.left = n + 'px'
    }
    const bySignal = new AbortController()
    const aborted = api.shared(a, () => setX(80), { signal: bySignal.signal })
    bySignal.abort()
    let yieldTarget
    const old = api.shared(
      a,
      () =>
        new Promise((resolve) => {
          yieldTarget = resolve
        })
    )
    const current = api.shared(a, () => setX(20), { duration: 0 })
    yieldTarget(a)
    const signal = new AbortController()
    signal.abort()
    const pre = api.shared(
      a,
      () => {
        throw Error('stale update')
      },
      { signal: signal.signal }
    )
    const committed = api.shared(
      a,
      async () => {
        await Promise.resolve()
        setX(65)
        return a
      },
      { duration: 32 }
    )
    const complete = await Promise.all([aborted, old, current, pre, committed])
    const detach = api.shared(a, () => setX(30), { duration: 900 })
    a.getAnimations()[0].pause()
    a.remove()
    const detached = await detach
    return [...complete, detached, document.getAnimations().length]
  })
  assert.deepEqual(statuses, ['cancelled', 'cancelled', 'finished', 'cancelled', 'finished', 'cancelled', 0])
}

async function livePreference(page) {
  const initial = await page.evaluate(async () => {
    const writes = []
    const normal = api.motionValue(0, (v) => writes.push(v))
    const done = await normal.to(18, { precision: 0.05, restSpeed: 3 })
    normal.destroy()
    const clock = { now: () => 30, request: () => 1, cancel: () => {} }
    window.counter = api.motionValue(0, () => {}, { clock })
    window.coast = api.motionValue(24, () => {}, { clock })
    const card = document.createElement('div')
    card.id = 'card'
    card.style = 'position:absolute;top:10px;width:80px;height:60px'
    document.body.append(card)
    window.jobs = [
      counter.tween(82),
      coast.glide(450),
      api.shared(card, () => {
        card.style.top = '175px'
      })
    ]
    card.getAnimations()[0].pause()
    return [done, writes[0], writes.at(-1), counter.active, coast.active]
  })
  assert.deepEqual(initial, ['finished', 0, 18, true, true])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForFunction(() => !counter.active && !coast.active && !document.getAnimations().length)
  const final = await page.evaluate(async () => {
    const output = [
      ...(await Promise.all(jobs)),
      counter.value,
      coast.value,
      document.querySelector('#card').getBoundingClientRect().top
    ]
    coast.set(38, 400)
    await coast.glide(400, { min: 0, max: 32 })
    output.push(coast.value)
    let changed = 0
    await api.shared(document.querySelector('#card'), () => {
      changed++
    })
    output.push(changed)
    return output
  })
  assert.deepEqual(final, ['finished', 'finished', 'finished', 82, 24, 175, 32, 1])
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  assert.deepEqual(
    await page.evaluate(() => [coast.active, counter.active, document.getAnimations().length]),
    [false, false, 0]
  )
}

async function gestures(page, engine) {
  await page.evaluate(() => {
    document.body.style.minHeight = '1800px'
    document.body.innerHTML = '<button id="pad" type="button">Drag me</button>'
    window.events = []
    window.clicks = 0
    const pad = document.querySelector('#pad')
    pad.addEventListener('click', () => clicks++)
    window.unbind = api.drag(pad, {
      axis: 'x',
      onStart: (p) => events.push(['start', p.axis]),
      onMove: (p) => events.push(['move', p.delta]),
      onEnd: (p) => events.push(['end', p.delta]),
      onCancel: (p) => events.push(['cancel', p.reason, p.velocity])
    })
  })
  const mouse = page.mouse
  const begin = async () => {
    await mouse.move(60, 205)
    await mouse.down()
  }
  await mouse.click(60, 205)
  assert.equal(await page.evaluate(() => clicks), 1)
  await begin()
  await mouse.move(63, 207)
  assert.deepEqual(await page.evaluate(() => events), [])
  await mouse.move(63, 260)
  await mouse.move(170, 260)
  await mouse.up()
  assert.deepEqual(await page.evaluate(() => events), [])
  const before = await page.evaluate(() => clicks)
  await begin()
  await mouse.move(125, 206)
  await mouse.move(311, 208)
  await mouse.up()
  const first = await page.evaluate(() => events.splice(0))
  assert.deepEqual(first[0], ['start', 'x'])
  assert.deepEqual(first.at(-1), ['end', 251])
  await begin()
  await mouse.move(140, 208)
  await mouse.move(60, 205)
  await mouse.up()
  assert.equal(await page.evaluate(() => clicks), before)
  await begin()
  await mouse.move(140, 205)
  await page.keyboard.press('Escape')
  await mouse.up()
  assert.deepEqual(await page.evaluate(() => events.at(-1)), ['cancel', 'escape', 0])
  await page.locator('#pad').focus()
  await page.keyboard.press('Enter')
  assert.equal(await page.evaluate(() => clicks), before + 1)

  if (engine === 'chromium') {
    const devtools = await page.context().newCDPSession(page)
    const send = (type, x, y) =>
      devtools.send('Input.dispatchTouchEvent', { type, touchPoints: x !== undefined ? [{ x, y }] : [] })
    await page.evaluate(() => {
      events.length = 0
    })
    await send('touchStart', 60, 224)
    await send('touchMove', 95, 225)
    await send('touchMove', 155, 225)
    await send('touchEnd')
    assert.equal(await page.evaluate(() => events.at(-1)?.[0]), 'end')
    assert.equal(await page.evaluate(() => scrollY), 0)
    await page.evaluate(() => {
      events.length = 0
    })
    await send('touchStart', 60, 244)
    for (const y of [210, 172, 130, 92]) await send('touchMove', 62, y)
    await send('touchEnd')
    await page.waitForFunction(() => scrollY > 20)
    assert.deepEqual(await page.evaluate(() => events), [])
    await devtools.detach()
  }

  const cleanup = await page.evaluate(async () => {
    unbind()
    unbind()
    const result = []
    const send = (target, type, pointerId = 17) =>
      target.dispatchEvent(
        new PointerEvent(type, {
          pointerId,
          isPrimary: true,
          button: 0,
          buttons: 1,
          bubbles: true,
          clientX: 48,
          clientY: 72
        })
      )
    for (const why of ['pointercancel', 'disposed', 'detached']) {
      const owner = document.createElement('div')
      const root = owner.attachShadow({ mode: 'open' })
      const child = document.createElement('span')
      root.append(child)
      document.body.append(owner)
      const controller = new AbortController()
      const destroy = api.drag(child, {
        threshold: 0,
        signal: controller.signal,
        onEnd: () => result.push('wrong pointer'),
        onCancel: (p) => result.push(p.reason)
      })
      send(child, 'pointerdown')
      send(document, 'pointerup', 22)
      if (why === 'pointercancel') send(document, 'pointercancel')
      if (why === 'disposed') controller.abort()
      if (why === 'detached') owner.remove()
      await new Promise((resolve) => requestAnimationFrame(resolve))
      send(document, 'pointerup')
      destroy()
      owner.remove()
    }
    return result
  })
  assert.deepEqual(cleanup, ['pointercancel', 'disposed', 'detached'])
}

async function cues(page) {
  // Verify browser trust gates without producing real sound or vibration.
  await page.evaluate(() => {
    document.body.innerHTML =
      '<button id="grant">Enable</button><button id="play">Play</button><button id="key">Key</button>'
    window.stats = { opened: 0, closed: 0, played: 0, disconnected: 0, vibration: [], accepted: [] }
    const param = { setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} }
    class Audio {
      constructor() {
        stats.opened++
      }
      currentTime = 0
      state = 'running'
      createOscillator() {
        return {
          frequency: param,
          connect() {},
          start() {
            stats.played++
          },
          stop() {},
          disconnect() {
            stats.disconnected++
          }
        }
      }
      createGain() {
        return {
          gain: param,
          connect() {},
          disconnect() {
            stats.disconnected++
          }
        }
      }
      close() {
        stats.closed++
        return Promise.resolve()
      }
    }
    Object.defineProperty(window, 'AudioContext', { configurable: true, value: Audio })
    Object.defineProperty(navigator, 'vibrate', {
      configurable: true,
      value: (n) => {
        stats.vibration.push(n)
        return true
      }
    })
    window.cues = api.feedback()
    document.querySelector('#grant').onclick = (e) => {
      window.stale = e
      stats.accepted.push(cues.enable(e, { sound: true, haptics: true }))
    }
    document.querySelector('#play').onclick = (e) => stats.accepted.push(cues.play(e, 'snap'))
    document.querySelector('#key').onkeydown = (e) => {
      e.preventDefault()
      stats.accepted.push(cues.play(e))
    }
    document.querySelector('#grant').click()
  })
  await page.locator('#play').click()
  assert.deepEqual(await page.evaluate(() => [stats.accepted, stats.opened, stats.vibration]), [
    [false, false],
    0,
    []
  ])
  await page.locator('#grant').click()
  assert.deepEqual(await page.evaluate(() => [cues.enabled, stats.opened, cues.play(stale)]), [
    true,
    0,
    false
  ])
  await page.evaluate(() => document.querySelector('#play').click())
  assert.deepEqual(await page.evaluate(() => [stats.accepted.at(-1), stats.opened, stats.vibration]), [
    false,
    0,
    []
  ])
  await page.locator('#play').click()
  assert.deepEqual(await page.evaluate(() => [stats.played, stats.vibration]), [1, [9]])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForFunction(() => stats.closed === 1)
  await page.locator('#play').click()
  assert.deepEqual(await page.evaluate(() => [stats.played, stats.disconnected, stats.accepted.at(-1)]), [
    1,
    2,
    false
  ])
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.waitForFunction(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  await page.locator('#key').press('Enter')
  assert.equal(await page.evaluate(() => stats.played), 2)
  await page.evaluate(() => {
    cues.disable()
    cues.destroy()
  })
  await page.locator('#grant').click()
  assert.deepEqual(await page.evaluate(() => [stats.closed, cues.enabled, stats.accepted.at(-1)]), [
    2,
    false,
    false
  ])
}

await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve))
const url = 'http://127.0.0.1:' + server.address().port + '/'
let failures = 0
try {
  for (const engine of (process.env.GROW_BROWSERS || 'chromium,webkit,firefox').split(',')) {
    const api = { chromium, webkit, firefox }[engine]
    const channel =
      engine === 'chromium'
        ? process.env.GROW_BROWSER_CHANNEL || (!existsSync(api.executablePath()) ? 'chrome' : undefined)
        : undefined
    const browser = await api.launch({ channel })
    try {
      for (const job of [transition, livePreference, gestures, cues]) {
        const page = await browser.newPage({
          viewport: { width: 390, height: 760 },
          hasTouch: true,
          reducedMotion: 'no-preference'
        })
        const errors = []
        page.setDefaultTimeout(5000)
        page.on('pageerror', (e) => errors.push(e.message))
        page.on('response', (r) => {
          if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
        })
        let timeout
        try {
          await page.goto(url)
          await page.evaluate(async () => {
            window.api = await import('/index.js')
          })
          const limit = new Promise((_, reject) => {
            timeout = setTimeout(() => reject(Error('Timed out')), 12000)
          })
          await Promise.race([job(page, engine), limit])
          assert.deepEqual(errors, [])
          console.log(engine, browser.version(), job.name, 'ok')
        } catch (error) {
          console.error(engine, job.name, error, errors)
          failures++
        } finally {
          clearTimeout(timeout)
          await page.close()
        }
      }
    } finally {
      await browser.close()
    }
  }
} finally {
  server.close()
}
if (failures) process.exitCode = 1
