import assert from 'node:assert/strict'

const host = (page, id) => page.locator('main [data-block="' + id + '"]')
async function open(page, base, id) {
  await page.goto(base + '#blocks/' + id)
  const root = host(page, id)
  await root.waitFor()
  await root.locator('grow-card').first().waitFor()
  assert.ok(await root.evaluate((node) => node.scrollWidth <= node.clientWidth + 2), id + ' fits its host')
  assert.equal(await root.evaluate((node) => node.querySelectorAll('input,select,textarea,button').length), 0)
  return root
}

async function checkLogin(page, base) {
  const root = await open(page, base, 'login')
  const phone = root.locator('grow-input input')
  const pin = root.locator('grow-pin-input input')
  const send = root.locator('[data-send]')
  const resend = root.locator('[data-resend]')
  const timer = root.locator('grow-countdown')
  const code = root.locator('[data-demo-code] output')
  await phone.fill('123')
  await phone.press('Enter')
  assert.match(await root.locator('grow-input').getAttribute('error'), /11/)
  await root.locator('[data-example]').click()
  await send.click()
  await pin.waitFor()
  assert.equal(await phone.inputValue(), '')
  assert.equal(await root.locator('[data-number]').textContent(), '+86 138 **** 0000')
  assert.ok(await timer.evaluate((el) => el.remaining > 0 && el.remaining <= 30))
  assert.equal(await resend.evaluate((el) => el.disabled), true)
  const first = await code.textContent()
  await pin.fill('111111')
  await pin.press('Enter')
  await root.locator('grow-pin-input[error]:not([error=""])').waitFor()
  assert.ok(await pin.evaluate((el) => el.matches(':focus')))
  await timer.evaluate((el) => (el.target = Date.now() - 1))
  await resend.click()
  await root.locator('[data-resend]:not([loading])').waitFor()
  assert.notEqual(await code.textContent(), first)
  await pin.fill(first)
  await pin.press('Enter')
  await root.locator('grow-pin-input[error]:not([error=""])').waitFor()
  await root.locator('[data-change]').click()
  assert.equal(await pin.inputValue(), '')
  assert.equal(await timer.evaluate((el) => el.target), null)
  await phone.fill('+86 139-0000-0022')
  await phone.press('Enter')
  await pin.waitFor()
  await pin.fill(await code.textContent())
  await root.locator('[data-login-action]').click()
  await root.locator('[data-done]').waitFor()
  assert.equal(await pin.inputValue(), '')
  assert.equal(await code.textContent(), '')
  await root.locator('[data-again]').click()
  assert.ok(await phone.evaluate((el) => el.matches(':focus')))
}

async function checkMember(page, base) {
  const root = await open(page, base, 'member')
  const cost = () => root.locator('grow-price').evaluate((el) => el.amount)
  const primary = root.locator('[data-primary]')
  const accept = root.locator('[data-accept]')
  assert.equal(await cost(), 168)
  await root.getByRole('radio', { name: 'Plus 会员' }).press('ArrowRight')
  assert.equal(await cost(), 348)
  assert.equal(await root.locator('[data-capacity]').textContent(), '100 GB')
  await root.getByRole('radio', { name: '月付' }).click()
  assert.equal(await cost(), 38)
  await primary.click()
  assert.match(await root.locator('[data-plan]').innerText(), /Pro.*38/)
  await page.keyboard.press('Escape')
  await primary.click()
  await accept.click()
  await root.locator('[data-badge]').filter({ hasText: '订阅中' }).waitFor()
  assert.ok(await root.locator('[data-choices]').isHidden())
  await primary.click()
  await root.locator('[data-decline]').click()
  assert.equal(await root.locator('[data-badge]').innerText(), '订阅中')
  await primary.click()
  await accept.click()
  await root.locator('[data-badge]').filter({ hasText: '已取消续订' }).waitFor()
  assert.match(await root.locator('[data-summary]').innerText(), /保留至/)
  await primary.click()
  assert.equal(await cost(), 38)
}

async function checkProfile(page, base) {
  const root = await open(page, base, 'profile')
  const name = root.locator('grow-input input')
  const bio = root.locator('grow-textarea textarea')
  const save = root.locator('[data-save]')
  const online = root.locator('[data-online]')
  const state = () => online.evaluate((el) => [el.checked, el.disabled])
  await name.fill('  ')
  await save.click()
  assert.ok(await name.evaluate((el) => el.matches(':focus')))
  await name.fill('池声')
  await bio.fill('新的简介')
  await root.locator('[data-avatar=dune]').click()
  await root.locator('[data-digest]').click()
  await root.getByRole('radio', { name: '仅自己' }).click()
  assert.deepEqual(await state(), [false, true])
  await root.getByRole('radio', { name: '关注者' }).click()
  assert.deepEqual(await state(), [true, false])
  await save.click()
  await root.locator('output').filter({ hasText: '已保存' }).waitFor()
  assert.equal(await save.evaluate((el) => el.disabled), true)
  await name.fill('未保存')
  await root.locator('[data-avatar=initials]').click()
  await root.locator('[data-digest]').click()
  await root.locator('[data-reset]').click()
  assert.equal(await name.inputValue(), '池声')
  assert.equal(await bio.inputValue(), '新的简介')
  assert.equal(await root.locator('[data-digest]').evaluate((el) => el.checked), true)
  assert.equal(await root.locator('[data-avatar=dune]').getAttribute('aria-pressed'), 'true')
  assert.match(await root.locator('[data-face]').getAttribute('src'), /dune\.webp/)
}

async function checkComments(page, base) {
  const root = await open(page, base, 'comments')
  const count = () => root.locator('[data-count]').textContent()
  const heart = root.locator('grow-favorite').first()
  const like = () => heart.evaluate((el) => [el.count, el.checked])
  const composer = root.locator('textarea')
  const assigned = root.locator('[data-target]')
  const reply = root.locator('[data-reply]').first()
  assert.equal(await count(), '3')
  await heart.click()
  assert.deepEqual(await like(), [13, true])
  await heart.click()
  assert.deepEqual(await like(), [12, false])
  await composer.fill('原来的草稿')
  await reply.click()
  await composer.fill('海岸 <strong>纯文本</strong>')
  await composer.press('Escape')
  assert.equal(await composer.inputValue(), '原来的草稿')
  await reply.click()
  assert.equal(await composer.inputValue(), '海岸 <strong>纯文本</strong>')
  assert.match(await assigned.innerText(), /林初/)
  await root.locator('[data-fail]').click()
  await composer.press('Control+Enter')
  const item = root
    .locator('[data-entry]')
    .filter({ has: page.locator('[data-body]').filter({ hasText: '纯文本' }) })
    .last()
  await item.locator('[data-retry]').waitFor()
  assert.equal(await count(), '3')
  assert.equal(await composer.inputValue(), '原来的草稿')
  assert.equal(await item.locator('[data-body] strong').count(), 0)
  await item.locator('[data-retry]').click()
  await item.locator('[data-withdraw]').waitFor()
  assert.equal(await count(), '4')
  assert.equal(await root.locator('[data-body]').filter({ hasText: '纯文本' }).count(), 1)
  await item.locator('[data-withdraw]').click()
  await root.locator('[data-keep]').click()
  await item.locator('[data-withdraw]').click()
  await root.locator('[data-retract]').click()
  await root.locator('[data-entry][data-state=gone]').waitFor()
  assert.equal(await count(), '3')
  await root.locator('[data-send]').click()
  await root.locator('[data-entry][data-state=sent]').filter({ hasText: '原来的草稿' }).waitFor()
  assert.equal(await count(), '4')
}

export async function testBlockAccount(page, base) {
  const sent = []
  page.on('request', (request) => {
    if (request.method() !== 'GET' || (request.url().startsWith('http') && !request.url().startsWith(base)))
      sent.push([request.method(), request.url()])
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1240, height: 870 })
  await checkLogin(page, base)
  await checkMember(page, base)
  await checkProfile(page, base)
  await checkComments(page, base)
  await checkPublish(page, base)
  await adapters(page, base)
  await imageAdapter(page, base)
  await touch(page.context().browser(), base)
  assert.deepEqual(sent, [])
}

// Exercise the public mount contract, including multiple instances per document.
async function adapters(page, base) {
  await page.goto(base + 'bare.html')
  const results = await page.evaluate(async () => {
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve))
    await import('./grow-ui.js')
    async function mount(id, options) {
      const { default: block } = await import('./blocks/' + id + '.js')
      await Promise.all(block.imports.map((group) => import('./' + group + '.js')))
      const root = document.createElement('section')
      root.dataset.block = id
      root.innerHTML = block.html()
      document.body.append(root)
      const scope = new AbortController()
      const release = block.mount(root, scope.signal, options)
      await frame()
      return { find: (selector) => root.querySelector(selector), abort: () => scope.abort(), release }
    }
    const out = {}
    let releaseVerify, verifySignal
    const login = await mount('login', {
      sendCode: () => ({ challengeId: 'test', retryAfter: 0 }),
      verifyCode: ({ challengeId }, { signal }) =>
        new Promise((resolve) => {
          if (challengeId === 'test') verifySignal = signal
          releaseVerify = resolve
        })
    })
    const form = login.find
    form('grow-input').value = '13800000000'
    form('[data-send]').click()
    await frame()
    form('grow-pin-input').value = '123456'
    form('[data-login-action]').click()
    form('[data-change]').click()
    releaseVerify(true)
    await frame()
    out.login = [
      verifySignal.aborted,
      form('[data-done]').hidden,
      form('[data-demo-code]').hidden,
      form('grow-pin-input').value
    ]
    login.abort()

    let subscriptions = 0,
      cancelId
    const membership = await mount('member', {
      subscribe: () => (++subscriptions === 1 ? null : { id: 'pass-2' }),
      cancelSubscription: ({ id }) => {
        cancelId = id
        return true
      }
    })
    const pick = membership.find
    pick('[data-primary]').click()
    pick('[data-accept]').click()
    await frame()
    const failed = !pick('grow-alert').hidden
    pick('[data-accept]').click()
    await frame()
    pick('[data-primary]').click()
    pick('[data-accept]').click()
    await frame()
    out.member = [subscriptions, failed, cancelId, pick('[data-badge]').textContent]
    membership.release()

    let attempts = 0,
      resolveSave,
      saveSignal,
      privateStatus
    const profile = await mount('profile', {
      profile: { name: '测试昵称', audience: 'private', online: true },
      saveProfile: (value, { signal }) => {
        privateStatus = value.online
        if (++attempts === 1) return false
        saveSignal = signal
        return new Promise((resolve) => (resolveSave = resolve))
      }
    })
    const field = profile.find
    field('grow-input').value = '仍在编辑'
    field('grow-input').dispatchEvent(new Event('input'))
    field('[data-save]').click()
    await frame()
    const held = !field('grow-alert').hidden && field('grow-input').value === '仍在编辑'
    field('[data-save]').click()
    field('[data-save]').click()
    profile.abort()
    resolveSave(true)
    await frame()
    out.profile = [
      held,
      attempts,
      privateStatus,
      saveSignal.aborted,
      !field('output').textContent.includes('已保存')
    ]

    const ids = []
    let removal = 0
    const comments = await mount('comments', {
      comments: [],
      publish: ({ clientId }) => {
        ids.push(clientId)
        if (ids.length === 1) throw Error()
        return { id: 'p1' }
      },
      toggleLike: () => false,
      retract: () => ++removal === 2
    })
    const thread = comments.find
    const composer = thread('grow-textarea')
    composer.value = '仅供本地测试'
    composer.dispatchEvent(new Event('input'))
    thread('[data-send]').click()
    await frame()
    thread('[data-retry]').click()
    await frame()
    thread('grow-favorite').click()
    await frame()
    const rolledBack = !thread('grow-favorite').checked && thread('grow-favorite').count === 0
    thread('[data-withdraw]').click()
    thread('[data-retract]').click()
    await frame()
    const preserved = thread('[data-body]').textContent === '仅供本地测试'
    thread('[data-withdraw]').click()
    thread('[data-retract]').click()
    await frame()
    out.comments = [ids.length, ids[0] === ids[1], rolledBack, preserved, thread('[data-count]').textContent]
    comments.abort()
    return out
  })
  assert.deepEqual(results, {
    login: [true, true, true, ''],
    member: [2, true, 'pass-2', '已取消续订'],
    profile: [true, 2, false, true, true],
    comments: [2, true, true, true, '0']
  })
}

async function touch(browser, base) {
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 320, height: 744 },
    colorScheme: 'dark'
  })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.setDefaultTimeout(8500)
  try {
    const login = await open(page, base, 'login')
    await login.locator('[data-example]').tap()
    await login.locator('[data-send]').tap()
    await login.locator('grow-pin-input').waitFor()
    await login.locator('[data-change]').tap()
    const member = await open(page, base, 'member')
    await member.getByRole('radio', { name: 'Pro 会员' }).tap()
    await member.locator('[data-primary]').tap()
    await member.locator('[data-decline]').tap()
    await page.setViewportSize({ width: 390, height: 844 })
    const profile = await open(page, base, 'profile')
    await profile.locator('[data-replies]').tap()
    await profile.locator('[data-avatar=aurora]').tap()
    await profile.locator('[data-save]').tap()
    await profile.locator('output').filter({ hasText: '已保存' }).waitFor()
    const comments = await open(page, base, 'comments')
    await comments.locator('[data-reply]').first().tap()
    await comments.locator('textarea').fill('一起看海')
    await comments.locator('[data-send]').tap()
    await comments.locator('[data-count]').filter({ hasText: '4' }).waitFor()
    assert.equal(await comments.locator('[data-body]').filter({ hasText: '一起看海' }).count(), 1)
    const post = await open(page, base, 'publish')
    await post.locator('[data-samples]').tap()
    await post.locator('[data-open-photo]').first().tap()
    await post.locator('grow-dialog[open]').waitFor()
    await post.locator('[data-close]').tap()
    await post.locator('[data-remove-photo]').last().tap()
    assert.equal(await post.locator('[data-photo]').count(), 2)
    await post.locator('[data-clear]').tap()
    assert.equal(await post.locator('[data-photo]').count(), 0)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
}

async function checkPublish(page, base) {
  const root = await open(page, base, 'publish')
  const queue = root.locator('grow-uploader')
  const submit = root.locator('[data-send]')
  const caption = root.locator('textarea')
  const tiles = root.locator('[data-photo]')
  await root.locator('[data-fail]').click()
  await root.locator('[data-samples]').click()
  await queue.locator('li[data-state=failed]').waitFor()
  assert.equal(await tiles.count(), 3)
  assert.equal(await submit.evaluate((el) => el.disabled), true)
  await queue.locator('[part=retry]:visible').click()
  await page.waitForFunction(() =>
    document.querySelector('[data-block=publish] grow-uploader').items.every((item) => item.state === 'done')
  )
  await queue.locator('[part=remove]').first().click()
  assert.equal(await tiles.count(), 2)
  await root.locator('[data-remove-photo]').last().click()
  assert.equal(await tiles.count(), 1)
  const input = queue.locator('input[type=file]')
  await input.setInputFiles({
    name: 'private-note.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('sample')
  })
  await root.locator('[data-warning]').waitFor()
  assert.equal(await tiles.count(), 1)
  await caption.fill('   ')
  assert.equal(await submit.evaluate((el) => el.disabled), true)
  const body = '相册 <strong>正文</strong>'
  await caption.fill(body)
  await submit.click()
  await root.locator('[data-cancel]').click()
  assert.equal(await caption.inputValue(), body)
  assert.equal(await queue.evaluate((el) => el.items.length), 1)
  await caption.press('Control+Enter')
  await root.locator('[data-result]').waitFor()
  assert.equal(await root.locator('[data-published-text]').innerText(), body)
  assert.equal(await root.locator('[data-published-text] strong').count(), 0)
  assert.equal(await queue.evaluate((el) => el.items.length), 0)
  await root.locator('[data-open-photo]').click()
  await root.locator('[data-viewer] grow-image [data-ready]').waitFor()
  await page.keyboard.press('Escape')
  await root.locator('[data-again]').click()
  assert.equal(await tiles.count(), 0)
  assert.equal(await caption.inputValue(), '')
}

// This host is separate from the website. Instrument its file URLs only.
async function imageAdapter(page, base) {
  await page.goto(base + 'bare.html')
  const report = await page.evaluate(async () => {
    const { default: block } = await import('./blocks/publish.js')
    await Promise.all(['grow-ui', ...block.imports].map((id) => import('./' + id + '.js')))
    const blob = await fetch('./assets/dune.webp').then((response) => response.blob())
    const file = new File([blob], 'local-preview.webp', { type: 'image/webp' })
    const urls = new Set()
    const create = URL.createObjectURL,
      revoke = URL.revokeObjectURL
    URL.createObjectURL = (blob) => {
      const url = create.call(URL, blob)
      if (blob instanceof File) urls.add(url)
      return url
    }
    URL.revokeObjectURL = (url) => {
      urls.delete(url)
      revoke.call(URL, url)
    }
    const host = document.createElement('section')
    host.dataset.block = block.id
    host.innerHTML = block.html()
    document.body.append(host)
    const queue = host.querySelector('grow-uploader')
    const caption = host.querySelector('grow-textarea')
    const ctl = new AbortController()
    let count = 0,
      release,
      cancelled,
      detail
    const wait = () => new Promise((resolve) => requestAnimationFrame(resolve))
    try {
      block.mount(host, ctl.signal, {
        async upload(file, { id, progress }) {
          progress(0.7)
          return { image: 'ref-' + id }
        },
        publish(post, { signal }) {
          detail = post
          if (++count === 1) {
            cancelled = signal
            return new Promise((resolve) => (release = resolve))
          }
          return true
        }
      })
      const completed = new Promise((resolve) =>
        queue.addEventListener('grow-upload', resolve, { once: true })
      )
      const ids = queue.add([file, file])
      const allocated = urls.size
      queue.removeFile(ids[1])
      const removed = urls.size
      await completed
      const ready = queue.items[0].state === 'done'
      caption.value = 'unsaved-private-post'
      caption.dispatchEvent(new Event('input'))
      const send = host.querySelector('[data-send]')
      send.click()
      send.click()
      host.querySelector('[data-cancel]').click()
      release(true)
      await wait()
      const stopped = host.querySelector('[data-result]').hidden && cancelled.aborted
      send.click()
      await wait()
      const clean = !block.html().includes('unsaved-private-post') && !block.html().includes('blob:')
      const published = !host.querySelector('[data-result]').hidden
      host.querySelector('[data-again]').click()
      const restarted = urls.size
      queue.add([file])
      ctl.abort()
      return {
        allocated,
        removed,
        ready,
        stopped,
        published,
        clean,
        count,
        images: detail.images,
        restarted,
        remaining: urls.size
      }
    } finally {
      ctl.abort()
      URL.createObjectURL = create
      URL.revokeObjectURL = revoke
      host.remove()
    }
  })
  assert.deepEqual(report, {
    allocated: 2,
    removed: 1,
    ready: true,
    stopped: true,
    published: true,
    clean: true,
    count: 2,
    images: [{ image: 'ref-1' }],
    restarted: 0,
    remaining: 0
  })
}
