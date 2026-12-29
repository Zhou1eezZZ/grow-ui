import assert from 'node:assert/strict'

// White and pink have the same red channel. If the hover fill paints over
// a dark edge, that channel rises. Invert the probe for the dark scheme.
// Compare the browser's actual pixels, including partially covered edge pixels,
// rather than depending on a particular engine's radius rasterization.
async function compare(page, idle, hovered) {
  return page.evaluate(
    async ([before, after]) => {
      async function pixels(png) {
        const image = new Image()
        image.src = 'data:image/png;base64,' + png
        await image.decode()
        const canvas = document.createElement('canvas')
        canvas.width = image.width
        canvas.height = image.height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(image, 0, 0)
        return ctx.getImageData(0, 0, image.width, image.height)
      }
      const [a, b] = await Promise.all([pixels(before), pixels(after)])
      if (a.width !== b.width || a.height !== b.height) throw Error('Hover moved the frame')
      let fill = 0,
        edge = 0
      for (let i = 0; i < a.data.length; i += 4) {
        const delta = Math.abs(a.data[i + 1] - b.data[i + 1])
        if (delta < 40) continue
        fill++
        const x = (i / 4) % a.width
        const y = Math.floor(i / 4 / a.width)
        if (
          Math.min(x, a.width - x - 1, y, a.height - y - 1) < 12 * devicePixelRatio &&
          Math.abs(a.data[i] - b.data[i]) > 24
        )
          edge++
      }
      return { fill, edge }
    },
    [idle, hovered]
  )
}

async function inspect(page, frame, parts, name) {
  const snapshot = async () => (await frame.screenshot()).toString('base64')
  await page.mouse.move(1, 1)
  const idle = await snapshot()
  for (const part of parts) {
    const action = frame.locator('[part="' + part + '"]')
    const label = name + ' / ' + part
    await action.hover()
    const { width, height } = await action.boundingBox()
    assert.ok(width >= 43.9 && height >= 43.9, label + ' keeps its hit area')
    const { fill, edge } = await compare(page, idle, await snapshot())
    assert.ok(fill > 100, label + ' shows hover feedback')
    assert.equal(edge, 0, label + ' keeps the painted border intact')
  }
}

const fields = [
  ['<grow-date-picker value="2028-02-29"></grow-date-picker>', 'control', 'clear'],
  ['<grow-date-picker></grow-date-picker>', 'control'],
  ['<grow-date-picker mode="range" value="2028-02-28/2028-03-06"></grow-date-picker>', 'control', 'clear'],
  ['<grow-time-picker value="09:30"></grow-time-picker>', 'clear'],
  ['<grow-search value="夏日"></grow-search>', 'search', 'clear'],
  ['<grow-stepper value="2" min="1" max="10"></grow-stepper>', 'decrement', 'increment'],
  ['<grow-tag-input></grow-tag-input>', 'add'],
  ['<grow-color-picker value="#7755dd" presets="[]"></grow-color-picker>', 'copy'],
  ['<grow-password value="demo"></grow-password>', 'toggle'],
  ['<grow-autocomplete clearable value="杭州"></grow-autocomplete>', 'clear']
]

export async function testCorners(page, base) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(base + 'bare.html')
  await page.evaluate(async () => {
    await Promise.all([import('./forms.js'), import('./pickers.js'), import('./feedback.js')])
    document.body.innerHTML = '<main style="width:310px;margin:30px"></main>'
  })
  const host = page.locator('main')
  const render = (html) => host.evaluate((el, source) => (el.innerHTML = source), html)
  for (const mode of ['light', 'dark']) {
    await page.evaluate((mode) => {
      const dark = mode === 'dark'
      const fg = dark ? '#fff' : '#000'
      const bg = dark ? '#000' : '#fff'
      document.documentElement.dataset.growTheme = mode
      document.documentElement.dir = dark ? 'rtl' : 'ltr'
      const style = document.body.style
      for (const key of ['border', 'line', 'fg', 'muted', 'info', 'focus'])
        style.setProperty('--grow-' + key, fg)
      style.setProperty('--grow-surface', bg)
      style.backgroundColor = bg
      style.setProperty('--grow-soft', dark ? '#00ffcc' : '#ff0044')
      style.setProperty('--grow-radius-control', dark ? '22px' : '13px')
      style.setProperty('--grow-radius-panel', dark ? '30px' : '20px')
    }, mode)
    for (const [html, ...parts] of fields) {
      await render(html)
      if (html.includes('tag-input')) await host.locator('input').fill('夏日')
      await inspect(page, host.locator('[part=frame]'), parts, mode + ' ' + html)
    }
    await render('<grow-alert heading="状态" closable>已就绪</grow-alert>')
    await inspect(page, host.locator('[part=base]'), ['close'], mode + ' alert')
    await render('<grow-calendar value="2028-02-29"></grow-calendar>')
    await inspect(page, host.locator('[part=control]'), ['previous', 'next', 'clear'], mode + ' calendar')
    await render(fields[0][0])
    await host.locator('grow-date-picker [part=control]').first().click()
    const popup = host.locator('[part=panel]')
    await popup.waitFor()
    await inspect(page, popup, ['cancel'], mode + ' date popup')
    await popup.locator('[part=cancel]').click()
    assert.equal(await host.locator('grow-date-picker').evaluate((el) => el.value), '2028-02-29')
    await host.locator('[part=clear]').first().click()
    assert.equal(await host.locator('grow-date-picker').evaluate((el) => el.value), '')
  }
}

export async function testCornerPress(page, base) {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(base + 'bare.html')
  await page.evaluate(async () => {
    await Promise.all([import('./forms.js'), import('./pickers.js')])
    document.body.style.cssText = 'margin:40px;width:350px;display:grid;gap:12px'
    document.body.innerHTML = `
      <grow-date-picker value="2028-02-29" label="日期"></grow-date-picker>
      <grow-stepper value="8" label="数量"></grow-stepper>
      <grow-password value="demo" label="密码"></grow-password>
      <grow-date-picker value="2028-02-29" label="只读日期" readonly></grow-date-picker>`
  })
  const press = async (button, edge = -1) => {
    const box = await button.boundingBox()
    const x = box.x + (edge > 0 ? edge : box.width + edge),
      y = box.y + box.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    try {
      // Let the pressed state settle before release, including the glyph.
      await button.evaluate(async (el) => {
        await Promise.allSettled(el.getAnimations({ subtree: true }).map((a) => a.finished))
      })
      assert.deepEqual(await button.boundingBox(), box, 'A held button must not shrink its hit area')
      assert.ok(
        await button.evaluate((el, [x, y]) => el.contains(el.getRootNode().elementFromPoint(x, y)), [x, y])
      )
    } finally {
      await page.mouse.up()
    }
  }
  const date = page.locator('grow-date-picker').first()
  await press(date.locator('[part=control]').first(), 4)
  await date.locator('grow-calendar').waitFor()
  await page.keyboard.press('Escape')
  await press(date.locator('[part=clear]').first())
  assert.equal(await date.evaluate((el) => el.value), '')
  await press(page.locator('grow-stepper [part=increment]'))
  assert.equal(await page.locator('grow-stepper').evaluate((el) => el.value), '9')
  await press(page.locator('grow-password [part=toggle]'))
  assert.equal(await page.locator('grow-password').evaluate((el) => el.visible), true)
  const locked = page.locator('grow-date-picker[readonly]')
  const frame = locked.locator('[part=frame]')
  const color = () => frame.evaluate((el) => getComputedStyle(el).backgroundColor)
  const before = await color()
  await locked.locator('button[part=control]').hover()
  await frame.evaluate((el) => Promise.allSettled(el.getAnimations().map((animation) => animation.finished)))
  assert.equal(await color(), before)
}
