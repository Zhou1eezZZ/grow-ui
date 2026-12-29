import assert from 'node:assert/strict'
import { createServer } from 'node:http'

// The fixture image is deliberately asymmetric. Decode the returned PNGs to
// verify source coordinates, alpha and ink, independently of the screen UI.
async function prepare(page) {
  return page.evaluate(async () => {
    await import('./canvas.js')
    window.paintEvents = []
    const objects = (window.paintURLs = new Set())
    const create = URL.createObjectURL
    const revoke = URL.revokeObjectURL
    URL.createObjectURL = (value) => {
      const url = create(value)
      objects.add(url)
      return url
    }
    URL.revokeObjectURL = (url) => {
      objects.delete(url)
      revoke(url)
    }
    window.restoreURLs = () => {
      URL.createObjectURL = create
      URL.revokeObjectURL = revoke
    }
    const tile = document.createElement('canvas')
    tile.width = 160
    tile.height = 80
    const ctx = tile.getContext('2d')
    ctx.fillStyle = '#ed1310'
    ctx.fillRect(0, 0, 80, 80)
    ctx.fillStyle = '#1240db'
    ctx.fillRect(80, 0, 80, 80)
    window.paintSource = await new Promise((resolve) => tile.toBlob(resolve, 'image/png'))
    window.inspectPNG = async (blob) => {
      const url = URL.createObjectURL(blob)
      try {
        const img = new Image()
        img.src = url
        await img.decode()
        const canvas = document.createElement('canvas')
        const w = (canvas.width = img.naturalWidth),
          h = (canvas.height = img.naturalHeight)
        const context = canvas.getContext('2d')
        context.drawImage(img, 0, 0)
        const { data } = context.getImageData(0, 0, w, h)
        const color = (x, y) => {
          const i = (Math.floor(y * h) * w + Math.floor(x * w)) * 4
          return Array.from(data.subarray(i, i + 4))
        }
        let top = 0,
          bottom = 0
        for (let i = 3; i < data.length; i += 4)
          if (data[i] > 76) {
            if (i < data.length * 0.5) top++
            else bottom++
          }
        return {
          w,
          h,
          mime: blob.type,
          corner: color(0, 0),
          edges: [color(0, 0), color(0.999, 0), color(0, 0.999), color(0.999, 0.999)].map((c) => c[3]),
          left: color(0.2, 0.5),
          right: color(0.8, 0.5),
          top,
          bottom
        }
      } finally {
        URL.revokeObjectURL(url)
      }
    }
    for (const kind of ['input', 'change', 'ready', 'grow-error', 'reveal']) {
      document.body.addEventListener(kind, (event) =>
        window.paintEvents.push([event.target.id, kind, event.detail])
      )
    }
    return Array.from(new Uint8Array(await window.paintSource.arrayBuffer()))
  })
}

async function render(page, html) {
  await page.evaluate((html) => {
    window.paintEvents.length = 0
    document.body.innerHTML = '<main style="max-width:230px">' + html + '</main>'
    scrollTo(0, 0)
  }, html)
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  )
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  assert.ok(overflow <= 1, 'No page overflow in a narrow layout')
}

async function stroke(page, canvas, x0, y0, x1, y1, abort = false) {
  const r = await canvas.boundingBox()
  assert.ok(r)
  await page.mouse.move(r.x + r.width * x0, r.y + r.height * y0)
  await page.mouse.down()
  await page.mouse.move(r.x + r.width * x1, r.y + r.height * y1, { steps: 9 })
  if (abort) await page.keyboard.press('Escape')
  await page.mouse.up()
}

async function cropper(page, bytes) {
  await render(
    page,
    '<grow-cropper id="crop" label="照片"></grow-cropper><grow-cropper id="other" disabled></grow-cropper>'
  )
  const crop = page.locator('#crop')
  const pad = crop.locator('canvas')
  const button = (name) => crop.getByRole('button', { name, exact: true })
  const exportPNG = () => crop.evaluate(async (item) => window.inspectPNG(await item.toBlob(120)))
  assert.equal(await crop.evaluate((el) => el.toBlob().catch((err) => err.name)), 'InvalidStateError')
  const chooser = page.waitForEvent('filechooser')
  await button('选择图片').click()
  await (
    await chooser
  ).setFiles({ name: 'two-colors.png', mimeType: 'image/png', buffer: Buffer.from(bytes) })
  await page.waitForFunction(() => document.querySelector('#crop').ready)
  assert.equal(await page.evaluate(() => window.paintURLs.size), 0)
  assert.equal(await page.locator('#other').evaluate((el) => el.ready), false)
  const initial = await exportPNG()
  assert.deepEqual([initial.w, initial.h, initial.mime, initial.corner[3]], [120, 120, 'image/png', 255])
  assert.ok(initial.left[0] > 200 && initial.right[2] > 180)
  await crop.evaluate((el) => {
    el.shape = 'circle'
    el.setCenter(0, 0.5)
  })
  const left = await exportPNG()
  assert.ok(left.left[0] > 200 && left.right[0] > 200)
  assert.deepEqual(left.edges, [0, 0, 0, 0], 'The exported circle has genuinely transparent corners')
  await pad.press('ArrowRight')
  assert.ok(await crop.evaluate((el) => el.center.x > 0.25))
  await pad.press('+')
  assert.ok(await crop.evaluate((el) => el.zoom > 1))
  await crop.getByRole('slider').press('End')
  assert.equal(await crop.evaluate((el) => el.zoom), 5)
  await pad.press('0')
  assert.deepEqual(await crop.evaluate((el) => [el.zoom, el.center]), [1, { x: 0.5, y: 0.5 }])
  await stroke(page, pad, 0.62, 0.5, 0.25, 0.5, true)
  assert.equal(await crop.evaluate((el) => el.center.x), 0.5)
  assert.equal(await page.evaluate(() => window.paintEvents.at(-1)[2].center.x), 0.5)
  await stroke(page, pad, 0.76, 0.5, 0.2, 0.5)
  assert.equal(await crop.evaluate((el) => el.center.x), 0.75)
  assert.ok((await exportPNG()).left[2] > 180)
  await button('重置').click()
  assert.equal(await crop.evaluate((el) => el.center.x), 0.5)
  await pad.click({ position: { x: 30, y: 110 } })
  assert.ok(await crop.evaluate((el) => el.center.x < 0.4), 'One tap can adjust the image without dragging')
  await crop.evaluate((el) => el.reset())
  assert.deepEqual(
    await crop.evaluate(async (el) => {
      const first = el.load(window.paintSource)
      const latest = el.load(window.paintSource)
      return [await first, await latest, el.loading, window.paintURLs.size]
    }),
    [false, true, false, 0]
  )
  assert.deepEqual(
    await crop.evaluate(async (el) => {
      const ok = await el.load(new Blob(['not a PNG'], { type: 'image/png' }))
      return [ok, el.ready, !!el.error, window.paintURLs.size]
    }),
    [false, false, true, 0]
  )

  // A different loopback port gives us a real CORS boundary without external
  // requests. Only an anonymous image GET is necessary, never a file upload.
  const requests = []
  const server = createServer((req, res) => {
    requests.push(req.method)
    if (req.url === '/allowed') res.setHeader('Access-Control-Allow-Origin', '*')
    res.writeHead(200, { 'Content-Type': 'image/png' })
    res.end(Buffer.from(bytes))
  })
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve))
  try {
    const url = 'http://127.0.0.1:' + server.address().port
    const result = await crop.evaluate(async (el, url) => {
      const denied = await el.load(url + '/denied')
      const message = el.error
      const allowed = await el.load(url + '/allowed')
      const blob = await el.toBlob(64)
      return [denied, !!message, allowed, el.ready, el.error, blob.type]
    }, url)
    assert.deepEqual(result, [false, true, true, true, '', 'image/png'])
    assert.deepEqual(requests, ['GET', 'GET'])
  } finally {
    server.close()
  }
  assert.deepEqual(
    await crop.evaluate(async (el) => {
      const parent = el.parentElement
      const job = el.load(window.paintSource)
      el.remove()
      const flags = [await job, el.loading, window.paintURLs.size]
      parent.prepend(el)
      return flags
    }),
    [false, false, 0]
  )
  await page.waitForFunction(() => document.querySelector('#crop').ready)
  assert.deepEqual(
    await crop.evaluate((el) => {
      el.clear()
      return [el.ready, el.error, el.src, window.paintURLs.size]
    }),
    [false, '', '', 0]
  )
}

async function signature(page) {
  await render(
    page,
    '<grow-signature id="sig" pressure></grow-signature><grow-signature id="blank"></grow-signature>'
  )
  const pad = page.locator('#sig')
  const canvas = pad.locator('canvas')
  const count = () => pad.evaluate((el) => el.strokeCount)
  const button = (name) => pad.getByRole('button', { name, exact: true })
  const exportPNG = () => pad.evaluate(async (el) => window.inspectPNG(await el.toBlob(512)))
  assert.equal(await pad.evaluate((el) => el.toBlob().catch((e) => e.name)), 'InvalidStateError')
  await stroke(page, canvas, 0.1, 0.25, 0.84, 0.35, true)
  assert.equal(await count(), 0)
  await stroke(page, canvas, 0.1, 0.25, 0.84, 0.35)
  await stroke(page, canvas, 0.1, 0.65, 0.84, 0.75)
  assert.equal(await count(), 2)
  assert.equal(await page.locator('#blank').evaluate((el) => el.empty), true)
  const both = await exportPNG()
  assert.deepEqual([both.w, both.h, both.corner[3], both.mime], [512, 256, 0, 'image/png'])
  assert.ok(both.top > 800 && both.bottom > 800)
  await button('撤销').press('Enter')
  assert.equal(await count(), 1)
  const once = await exportPNG()
  assert.ok(once.top > 800 && once.bottom === 0)
  await page.evaluate(() => (document.documentElement.dataset.growTheme = 'dark'))
  assert.deepEqual(await exportPNG(), once, 'Theme changes do not alter exported ink')
  await canvas.press('Control+z')
  assert.equal(await pad.evaluate((el) => el.empty), true)

  // Two synthetic pen traces with identical length and distinct pressure.
  await canvas.evaluate((el) => {
    const r = el.getBoundingClientRect()
    for (const [y, p] of [
      [0.25, 0.1],
      [0.75, 0.95]
    ])
      for (const [type, x] of [
        ['pointerdown', 0.1],
        ['pointermove', 0.84],
        ['pointerup', 0.84]
      ]) {
        el.dispatchEvent(
          new PointerEvent(type, {
            pointerType: 'pen',
            button: 0,
            pointerId: 12,
            isPrimary: true,
            clientX: r.left + r.width * x,
            clientY: r.top + r.height * y,
            pressure: p,
            bubbles: true
          })
        )
      }
  })
  const pen = await exportPNG()
  assert.ok(pen.bottom > pen.top * 1.75, 'Higher pressure creates a wider line')
  await button('输入姓名').press('Enter')
  const field = pad.getByRole('textbox', { name: '姓名' })
  assert.equal(await field.evaluate((node) => node.matches(':focus')), true)
  await field.fill('山海')
  const typed = await exportPNG()
  assert.ok(typed.top + typed.bottom > 100)
  assert.equal(await count(), 2, 'Switching modes preserves the drawing')
  await button('手写').click()
  assert.deepEqual(await exportPNG(), pen)
  await button('清空').click()
  assert.deepEqual(await pad.evaluate((el) => [el.empty, el.text, el.strokeCount, el.canUndo]), [
    true,
    '',
    0,
    false
  ])
  await canvas.click()
  assert.equal(await count(), 1, 'A tap is a valid single-dot stroke')
  await pad.evaluate((el) => {
    const parent = el.parentElement
    el.remove()
    parent.prepend(el)
  })
  assert.equal(await count(), 1)
  await page.evaluate(() => delete document.documentElement.dataset.growTheme)
}

async function scratch(page) {
  await render(
    page,
    `<grow-scratch id="card" threshold="95"><grow-button>打开来信</grow-button></grow-scratch>
    <grow-scratch id="second" progress="18" disabled>另一张明信片</grow-scratch>`
  )
  const item = page.locator('#card'),
    film = item.locator('canvas')
  const progress = () => item.evaluate((el) => el.progress)
  const reveal = () =>
    page.evaluate(() => window.paintEvents.filter(([id, type]) => id === 'card' && type === 'reveal').length)
  assert.equal(await item.locator('#postcard').evaluate((el) => el.inert), true)
  await stroke(page, film, 0.1, 0.25, 0.92, 0.25)
  const first = await progress()
  assert.ok(first > 5 && first < 40)
  await stroke(page, film, 0.1, 0.25, 0.92, 0.25)
  assert.ok(Math.abs((await progress()) - first) < 2, 'Retracing must not double the measured area')
  const saved = await progress()
  await stroke(page, film, 0.1, 0.7, 0.92, 0.7, true)
  assert.equal(await progress(), saved)
  assert.equal(await page.locator('#second').evaluate((el) => el.progress), 18)
  await item.evaluate((el) => {
    el.reset()
    el.threshold = 15
  })
  await stroke(page, film, 0.1, 0.25, 0.92, 0.25)
  await stroke(page, film, 0.1, 0.72, 0.92, 0.72)
  assert.equal(await progress(), 100)
  assert.equal(await reveal(), 1)
  assert.equal(await item.locator('#postcard').evaluate((el) => el.inert), false)
  await item.getByRole('button', { name: '重新覆盖' }).press('Enter')
  assert.equal(await progress(), 0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await item.getByRole('button', { name: '直接揭晓' }).press('Space')
  assert.equal(await reveal(), 2)
  assert.equal(await film.evaluate((el) => el.getAnimations().length), 0)
  assert.deepEqual(
    await item.evaluate((el) => {
      el.reset()
      el.threshold = 60
      el.progress = 20
      const parent = el.parentElement
      el.remove()
      parent.prepend(el)
      return [el.progress, el.revealed]
    }),
    [20, false]
  )
}

async function touch(page) {
  const session = await page.context().newCDPSession(page)
  const prior = await page.evaluate(() => navigator.maxTouchPoints)
  const send = (type, ...points) =>
    session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: points.map(([x, y], id) => ({ x, y, id }))
    })
  try {
    await session.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
    await render(page, '<grow-cropper id="photo"></grow-cropper>')
    await page.locator('#photo').evaluate((el) => el.load(window.paintSource))
    const r = await page.locator('#photo canvas').boundingBox()
    const x = r.x + r.width / 2,
      y = r.y + r.height / 2
    await send('touchStart', [x - 30, y], [x + 30, y])
    for (let i = 1; i <= 6; i++) await send('touchMove', [x - 30 - i * 6, y], [x + 30 + i * 6, y])
    await send('touchEnd')
    assert.ok(await page.locator('#photo').evaluate((el) => el.zoom > 1.9))
    await render(
      page,
      '<grow-signature id="ink"></grow-signature><grow-scratch id="letter">明信片</grow-scratch>'
    )
    for (const id of ['ink', 'letter']) {
      const box = await page.locator('#' + id + ' canvas').boundingBox()
      await send('touchStart', [box.x + 40, box.y + 40])
      for (let i = 1; i <= 7; i++) await send('touchMove', [box.x + 40 + i * 19, box.y + 40 + i * 5])
      await send('touchEnd')
    }
    assert.equal(await page.locator('#ink').evaluate((el) => el.strokeCount), 1)
    assert.ok(await page.locator('#letter').evaluate((el) => el.progress > 0))
  } finally {
    await session.send('Emulation.setTouchEmulationEnabled', {
      enabled: prior > 0,
      maxTouchPoints: prior || 1
    })
    await session.detach()
  }
}

export async function testCanvas(page, base) {
  await page.goto(base + 'fixture.html')
  const size = page.viewportSize()
  await page.setViewportSize({ width: 320, height: 760 })
  try {
    const bytes = await prepare(page)
    await cropper(page, bytes)
    await signature(page)
    await scratch(page)
    if (page.context().browser()?.browserType().name() === 'chromium') await touch(page)
    assert.equal(await page.evaluate(() => window.paintURLs.size), 0)
  } finally {
    await page.evaluate(() => {
      document.body.replaceChildren()
      window.restoreURLs?.()
    })
    if (size) await page.setViewportSize(size)
    await page.emulateMedia({ reducedMotion: null })
  }
}
