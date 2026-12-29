import assert from 'node:assert/strict'
export async function testMedia(page, base) {
  await page.goto(base + 'fixture.html')
  await page.evaluate(async () => {
    await import('./media.js')
    document.body.innerHTML = `
      <grow-audio muted heading="漂流" src="./assets/drift.mp3" preload="metadata"></grow-audio>
      <grow-video muted label="光点生长" src="./assets/signal.mp4" poster="./assets/signal.webp"></grow-video>
      <grow-image-compare label="对比" before="./assets/tide.webp" after="./assets/dune.webp" value="40"></grow-image-compare>`
    document
      .querySelectorAll('grow-audio,grow-video,grow-image-compare')
      .forEach((el) => (el.style.width = '315px'))
  })
  const anchored = await page.evaluate(() => {
    const host = document.createElement('div')
    host.innerHTML =
      '<grow-audio heading="测试" src="./assets/drift.mp3"></grow-audio><grow-switch>循环</grow-switch>'
    document.body.append(host)
    const player = host.firstElementChild,
      toggle = host.lastElementChild
    const values = []
    for (const width of [190, 260, 420]) {
      host.style.width = width + 'px'
      const top = () => toggle.getBoundingClientRect().top
      const before = top()
      player.media.dispatchEvent(new Event('error'))
      const during = top()
      player.media.dispatchEvent(new Event('playing'))
      values.push([before === during, before === top()])
    }
    host.remove()
    return values
  })
  assert.deepEqual(
    anchored,
    [
      [true, true],
      [true, true],
      [true, true]
    ],
    'An audio retry hint never moves the next control'
  )
  const compare = page.locator('grow-image-compare')
  await compare.locator('input').press('ArrowRight')
  assert.equal(await compare.evaluate((el) => el.value), 41)
  await compare.evaluate((el) => (el.value = 200))
  assert.equal(await compare.evaluate((el) => el.value), 100)
  const audio = page.locator('grow-audio')
  await audio.evaluate((el) => {
    el.setAttribute('cover', './assets/aurora.webp')
    el.setAttribute('artist', '极光漂流 · 冬季合辑 · 试听 20 秒')
    el.setAttribute('heading', 'Polar Drift / 09 · 特别版')
  })
  for (const width of [190, 230, 246, 315]) {
    const overflow = await audio.evaluate((el, width) => {
      el.style.width = width + 'px'
      const panel = el.shadowRoot.querySelector('section')
      return panel.scrollWidth - panel.clientWidth
    }, width)
    assert.ok(overflow <= 1, 'audio controls must fit a ' + width + 'px slot')
  }
  await page.waitForFunction(() => document.querySelector('grow-audio').duration > 19)
  assert.ok((await audio.evaluate((el) => el.duration)) < 21)
  async function verifyNativeError(player, kind) {
    const result = await player.evaluate(async (el, kind) => {
      const native = document.createElement(kind)
      native.muted = true
      native.src = el.src
      document.body.append(native)
      try {
        await Promise.race([native.play(), new Promise((resolve) => setTimeout(resolve, 1500))])
        return { native: native.error?.code, component: el.media.error?.code }
      } catch {
        return { native: native.error?.code, component: el.media.error?.code }
      } finally {
        native.pause()
        native.remove()
      }
    }, kind)
    assert.ok(result.native && result.component, 'Decoding failures must also reproduce on a native element')
    assert.equal(result.native, result.component)
    assert.ok(await player.locator('[role=status]').isVisible())
    assert.equal(await player.locator('[part=play]').getAttribute('aria-label'), '播放')
    await player.evaluate((el) => {
      el.addEventListener('error', () => (el.dataset.retried = 'true'), { once: true })
    })
    await player.locator('[part=play]').click()
    await page.locator('grow-' + kind + '[data-retried]').waitFor()
    await player.locator('[part=error]').waitFor()
    console.log('   ' + kind + ': native playback unavailable. Verified matching error and retry.')
  }
  await audio.locator('[part=play]').click()
  await page.waitForFunction(() => {
    const a = document.querySelector('grow-audio')
    return a.currentTime > 0.03 || a.media.error
  })
  const audioError = await audio.evaluate((el) => !!el.media.error)
  if (audioError) await verifyNativeError(audio, 'audio')
  else {
    await audio.locator('[part=play]').click()
    assert.ok(await audio.evaluate((el) => el.paused))
    await audio.locator('[part=speed]').click()
    assert.equal(await audio.evaluate((el) => el.playbackRate), 1.25)
    await audio.locator('[part=seek]').press('End')
    await page.waitForFunction(() => document.querySelector('grow-audio').currentTime > 19)
  }
  await audio.evaluate((el) => {
    el.currentTime = 1
    el.disabled = true
  })
  assert.ok(await audio.locator('[part=play]').isDisabled())
  const video = page.locator('grow-video')
  assert.equal(await video.evaluate((el) => el.paused), true)
  await video.locator('[part=play]').click()
  await page.waitForFunction(() => {
    const el = document.querySelector('grow-video')
    return el.currentTime > 0 || el.media.error
  })
  if (!(await video.evaluate((el) => !!el.media.error))) {
    assert.ok(await video.evaluate((el) => el.duration > 9 && !el.paused))
    await video.evaluate((el) => {
      el.pause()
      el.currentTime = 5
    })
    assert.ok(await video.evaluate((el) => el.paused && Math.abs(el.currentTime - 5) < 0.1))
  } else {
    await verifyNativeError(video, 'video')
  }
  if (!audioError)
    await audio.evaluate(async (el) => {
      el.disabled = false
      el.muted = true
      await el.play()
    })
  assert.ok(
    await audio.evaluate((el) => {
      el.remove()
      return el.paused
    })
  )
}
