export default {
  id: 'login',
  title: '手机号登录',
  summary: '输入示例手机号，体验验证码重发、错误修正和更换号码。',
  category: '账户',
  imports: ['forms', 'commerce', 'feedback'],
  html: () => `<grow-card data-login pad="0">
  <grow-stack gap="23">
    <grow-stack row spread>
      <span data-mark><grow-icon name="sprout" size="27" duotone></grow-icon></span>
      <grow-badge tone="accent" dot data-demo-note>本地演示</grow-badge>
    </grow-stack>
    <grow-stack gap="8" data-intro>
      <h2>欢迎回来</h2>
      <p>用示例号码登录，不发送短信。</p>
    </grow-stack>
    <grow-stack data-phone-step gap="12">
      <grow-input data-phone label="手机号" type="tel" inputmode="tel" autocomplete="off"
        maxlength="21" placeholder="11 位手机号" required>
        <span slot="prefix">+86</span>
      </grow-input>
      <grow-button block data-send>获取验证码</grow-button>
      <grow-button block variant="ghost" data-example>填入示例号码</grow-button>
    </grow-stack>
    <grow-stack data-code-step hidden gap="13">
      <grow-stack row wrap spread gap="8">
        <b data-number></b>
        <grow-button variant="link" data-change>更换号码</grow-button>
      </grow-stack>
      <grow-stack row spread wrap data-demo-code gap="8">
        <span>本次演示码</span><output aria-live="polite"></output>
      </grow-stack>
      <grow-pin-input label="验证码" length="6" hint="可一次粘贴六位数字" required></grow-pin-input>
      <grow-button block data-login-action>登录</grow-button>
      <grow-stack row wrap spread gap="6">
        <grow-button data-resend variant="link">重新获取</grow-button>
        <grow-countdown hidden aria-label="重发倒计时"></grow-countdown>
      </grow-stack>
    </grow-stack>
    <grow-alert tone="error" urgent hidden></grow-alert>
    <grow-stack data-done hidden gap="20">
      <grow-result heading="登录成功" tone="success"></grow-result>
      <grow-button data-again block variant="secondary">重新体验</grow-button>
    </grow-stack>
  </grow-stack>
</grow-card>`,
  mount(root, signal, options = {}) {
    if (signal?.aborted) return
    const ui = (selector) => root.querySelector(selector)
    const lifetime = new AbortController()
    const on = (node, event, fn) => node.addEventListener(event, fn, { signal: lifetime.signal })
    const phone = ui('[data-phone]')
    const pin = ui('grow-pin-input')
    const send = ui('[data-send]')
    const resend = ui('[data-resend]')
    const verify = ui('[data-login-action]')
    const clock = ui('grow-countdown')
    const alert = ui('grow-alert')
    const local = !options.sendCode && !options.verifyCode
    let session,
      pending,
      current = 'phone',
      serial = 0

    // A fixed sample value is deliberately visible. It is never used with an adapter.
    function simulate(request) {
      return new Promise((resolve, reject) => {
        const task = setTimeout(resolve, 320)
        request.addEventListener(
          'abort',
          () => {
            clearTimeout(task)
            reject(request.reason)
          },
          { once: true }
        )
      })
    }

    function update() {
      const busy = !!pending
      phone.readOnly = busy
      pin.readOnly = busy
      send.loading = busy && current === 'phone'
      resend.loading = busy && current === 'resend'
      resend.disabled = !!clock.remaining || current === 'verify'
      verify.loading = current === 'verify'
      verify.disabled = current === 'resend'
      ui('[data-example]').disabled = busy
      clock.hidden = !clock.remaining
    }
    function show(view) {
      current = view
      ui('[data-phone-step]').hidden = view !== 'phone'
      ui('[data-code-step]').hidden = view !== 'code'
      ui('[data-done]').hidden = view !== 'done'
      ui('[data-intro]').hidden = view === 'done'
      ui('h2').textContent = view === 'phone' ? '欢迎回来' : '验证手机号'
      ui('[data-intro] p').textContent = local
        ? view === 'phone'
          ? '用示例号码登录，不发送短信。'
          : '请使用下方的六位演示码。'
        : view === 'phone'
          ? '使用手机号和验证码登录。'
          : '请输入收到的六位验证码。'
      update()
    }
    function clear() {
      pending?.abort()
      pending = null
      session = null
      clock.target = null
      phone.value = pin.value = ''
      phone.error = pin.error = ''
      ui('output').textContent = ''
      ui('[data-number]').textContent = ''
      alert.hidden = true
    }
    function start() {
      clear()
      show('phone')
      phone.focus()
    }
    async function requestCode(again) {
      if (pending || (again ? current !== 'code' || clock.remaining : current !== 'phone')) return
      const number = again ? session.phone : phone.value.replace(/[\s-]/g, '').replace(/^\+86/, '')
      if (!/^1[3-9]\d{9}$/.test(number)) {
        phone.error = '请填写 11 位大陆手机号'
        phone.focus()
        return
      }
      alert.hidden = true
      const job = new AbortController()
      pending = job
      if (again) current = 'resend'
      update()
      try {
        let reply
        if (local) {
          await simulate(job.signal)
          reply = { challengeId: 'local-' + ++serial, demoCode: serial % 2 ? '246810' : '135791' }
        } else reply = await options.sendCode({ phone: number }, { signal: job.signal })
        if (job.signal.aborted) return
        if (typeof reply?.challengeId !== 'string' || !reply.challengeId.trim()) throw Error()
        session = { phone: number, challengeId: reply.challengeId, demoCode: local ? reply.demoCode : null }
        ui('[data-number]').textContent = '+86 ' + number.slice(0, 3) + ' **** ' + number.slice(-4)
        ui('output').textContent = session.demoCode || ''
        phone.value = pin.value = ''
        pin.error = ''
        const seconds = Number.isFinite(reply.retryAfter) ? Math.max(0, reply.retryAfter) : 30
        clock.target = seconds ? Date.now() + seconds * 1000 : null
        pending = null
        show('code')
        pin.focus()
      } catch {
        if (job.signal.aborted) return
        pending = null
        current = again ? 'code' : 'phone'
        alert.textContent = '暂时无法获取验证码，请稍后重试。'
        alert.hidden = false
        update()
      }
    }
    async function confirm() {
      if (pending || current !== 'code') return
      if (!/^\d{6}$/.test(pin.value)) {
        pin.error = '请填完六位验证码'
        pin.focus()
        return
      }
      const job = new AbortController()
      pending = job
      current = 'verify'
      alert.hidden = true
      update()
      try {
        let verified
        if (local) {
          await simulate(job.signal)
          verified = pin.value === session.demoCode
        } else {
          const { phone, challengeId } = session
          verified = await options.verifyCode({ phone, challengeId, code: pin.value }, { signal: job.signal })
        }
        if (job.signal.aborted) return
        if (verified === true) {
          pending = null
          clear()
          show('done')
          ui('[data-again]').focus()
          return
        }
        pin.error = '验证码不正确，请重新输入'
      } catch {
        if (job.signal.aborted) return
        pin.error = '暂时无法验证，请重试'
      }
      pending = null
      current = 'code'
      update()
      pin.focus()
      pin.select()
    }

    ui('[data-example]').hidden = ui('[data-demo-note]').hidden = ui('[data-demo-code]').hidden = !local
    ui('[data-again]').textContent = local ? '重新体验' : '返回登录页'
    show('phone')
    if (!local && !(typeof options.sendCode === 'function' && typeof options.verifyCode === 'function')) {
      send.disabled = true
      alert.textContent = '登录服务未配置完整。'
      alert.hidden = false
    } else {
      on(send, 'click', () => requestCode(false))
      on(resend, 'click', () => requestCode(true))
      on(verify, 'click', confirm)
      for (const field of [phone, pin]) {
        on(field, 'input', () => {
          field.error = ''
          alert.hidden = true
        })
        on(field, 'keydown', (event) => {
          if (event.key !== 'Enter' || event.isComposing || event.repeat) return
          event.preventDefault()
          if (field === pin) confirm()
          else requestCode(false)
        })
      }
    }
    on(ui('[data-example]'), 'click', () => {
      phone.value = '13800000000'
      phone.error = ''
      send.focus()
    })
    on(ui('[data-change]'), 'click', start)
    on(ui('[data-again]'), 'click', start)
    on(clock, 'expire', update)
    function disconnect() {
      lifetime.abort()
      clear()
    }
    signal?.addEventListener('abort', disconnect, { once: true, signal: lifetime.signal })
    return disconnect
  }
}
