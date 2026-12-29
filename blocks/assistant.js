export default {
  id: 'assistant',
  title: 'AI 对话',
  summary: '与旅行助手一起规划周末。可随时停下回复、重新生成，或复制一段行程。',
  category: '智能',
  imports: ['forms', 'social', 'effects', 'reading'],
  html: () => `<grow-card data-assistant pad="0">
  <grow-stack row spread gap="10" data-head>
    <grow-stack row gap="11" data-name>
      <span data-emblem><grow-icon name="spark" size="24" duotone></grow-icon></span>
      <grow-stack gap="1">
        <h2>漫游助手</h2>
        <small data-mode>本地示例 · 不联网</small>
      </grow-stack>
    </grow-stack>
    <grow-button variant="ghost" size="sm" data-new>
      <grow-icon name="plus" size="17"></grow-icon>新对话
    </grow-button>
  </grow-stack>
  <div data-history>
    <section data-scroll tabindex="0" aria-label="对话记录">
      <grow-stack data-thread gap="22">
        <grow-stack data-intro gap="8">
          <h3>这个周末，想去哪儿？</h3>
          <p>说说你有多少时间，喜欢怎么逛。也可以从下面的灵感开始。</p>
        </grow-stack>
      </grow-stack>
    </section>
    <grow-button data-latest variant="secondary" size="sm" hidden>
      <grow-icon name="down" size="16"></grow-icon>回到最新
    </grow-button>
  </div>
  <grow-stack gap="10" data-compose>
    <grow-stack row wrap gap="7" data-prompts role="group" aria-label="快捷提问"></grow-stack>
    <grow-stack data-field gap="6">
      <grow-textarea aria-label="给漫游助手发消息" rows="1" max-rows="5" maxlength="640"
        autocomplete="off" autosize placeholder="说说你的旅行想法…"></grow-textarea>
      <grow-stack row spread gap="10">
        <grow-switch data-fail>模拟一次失败</grow-switch>
        <span data-shortcut>Enter 发送 · Shift + Enter 换行</span>
        <grow-button shape="pill" data-send disabled>
          <span>发送</span><grow-icon name="arrow" size="17"></grow-icon>
        </grow-button>
      </grow-stack>
    </grow-stack>
    <small data-note>行程仅供参考，出发前请核实开放时间。</small>
  </grow-stack>
  <grow-dialog heading="开始新对话？" data-confirm>
    <p>当前对话和草稿将被清空，正在生成的回复也会停止。</p>
    <grow-button slot="footer" variant="secondary" data-keep>保留对话</grow-button>
    <grow-button slot="footer" data-clear>清空并开始</grow-button>
  </grow-dialog>
</grow-card>`,
  mount(root, signal, options = {}) {
    if (signal?.aborted) return
    const ui = (selector) => root.querySelector(selector)
    const life = new AbortController()
    const on = (el, type, handler) => el.addEventListener(type, handler, { signal: life.signal })
    const thread = ui('[data-thread]'),
      log = ui('[data-scroll]'),
      follow = ui('[data-latest]')
    const input = ui('grow-textarea'),
      send = ui('[data-send]'),
      prompts = ui('[data-prompts]')
    const dialog = ui('[data-confirm]'),
      intro = ui('[data-intro]'),
      fail = ui('[data-fail]')
    const local = !options.reply
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const turns = []
    let pending = null,
      pinned = true

    function wait(ms, signal) {
      return new Promise((resolve) => {
        const end = () => {
          clearTimeout(timer)
          signal.removeEventListener('abort', end)
          resolve()
        }
        const timer = setTimeout(end, ms)
        signal.addEventListener('abort', end, { once: true })
      })
    }
    async function* preview({ messages, signal, attempt }) {
      const reject = fail.checked
      fail.checked = false
      await wait(reduced.matches ? 80 : 320, signal)
      if (signal.aborted) return
      if (reject) throw Error('Demo offline')
      const prompt = messages.at(-1).content
      const replies = /雨|室内|天气/.test(prompt)
        ? [
            '把海边行程换成一条室内散步线。上午去老码头的展馆，午后翻翻书，等雨小了再从骑楼下走回车站。',
            '雨天可以把半天留给海洋馆，另半天去老街找间能听雨的茶铺。两处之间选公交，少带一双湿鞋回家。'
          ]
        : /骑|自行车/.test(prompt)
          ? [
              '把骑行放在上午。沿海湾骑到灯塔再原路返回，往返约 8 公里。中间留一刻钟坐在堤岸上，下午仍然来得及去旧街。',
              '试试短一点的路线。先步行逛市场，再从码头骑到白色栈桥。还车后慢慢走回海边，把余下的时间留给日落。'
            ]
          : /日落|拍照|摄影/.test(prompt)
            ? [
                '日落前一小时到西侧栈桥。先拍有光的海面，等太阳落下再向后转身，看看沿岸窗户里的反光。别急着收起相机。',
                '把傍晚留给防波堤。用栏杆当引导线，让散步的人走进画面。太阳落下后再等 15 分钟，路灯会和蓝色海面一起亮起来。'
              ]
            : [
                '从早市开始，坐一趟慢车去海边。沿木栈道散步，到灯塔停一停。\n\n午后选一家街角小店，傍晚回到栈桥看日落。一天只留这三站，会从容得多。',
                '换个方向试试。上午先逛背街的书店，午后沿河走到入海口。找一张能看见渡轮的长椅，把最后一小时留给晚风。'
              ]
      const response = replies[(attempt - 1) % replies.length]
      if (reduced.matches) {
        yield response
        return
      }
      for (const chunk of response.match(/[\s\S]{1,5}/gu)) {
        if (signal.aborted) return
        yield chunk
        if (!reduced.matches) await wait(83, signal)
      }
    }

    function bottom() {
      pinned = true
      follow.hidden = true
      log.scrollTop = log.scrollHeight
    }
    const resize = new ResizeObserver(() => {
      if (pinned && !life.signal.aborted) bottom()
    })
    resize.observe(thread)
    on(log, 'scroll', () => {
      pinned = log.scrollHeight - log.scrollTop - log.clientHeight < 28
      follow.hidden = pinned
    })
    on(follow, 'click', () => {
      bottom()
      log.focus({ preventScroll: true })
    })

    const initial = ['海边一日游', '周末轻骑行', '雨天去哪儿']
    const more = ['加一段骑行', '哪里适合拍日落', '如果下雨呢']
    function tips() {
      prompts.replaceChildren()
      const suggestions = options.prompts ?? (turns.length ? more : initial)
      for (const text of suggestions) {
        const chip = document.createElement('grow-button')
        chip.setAttribute('size', 'sm')
        chip.setAttribute('variant', 'ghost')
        chip.setAttribute('shape', 'pill')
        chip.dataset.prompt = ''
        chip.textContent = text
        prompts.append(chip)
      }
    }
    function sync() {
      const running = !!pending
      send.disabled = !running && !input.value.trim()
      send.toggleAttribute('data-stop', running)
      send.querySelector('span').textContent = running ? '停止' : '发送'
      send.querySelector('grow-icon').name = running ? 'pause' : 'arrow'
      for (const chip of prompts.children) chip.disabled = running || !!input.value.trim()
      intro.hidden = turns.length > 0
    }
    function add(prompt) {
      const box = document.createElement('article')
      box.dataset.turn = ''
      box.innerHTML = `<grow-stack gap="18">
        <grow-chat-bubble mine animated name="我"></grow-chat-bubble>
        <grow-stack data-answer gap="6">
          <grow-stack row gap="8" data-author>
            <grow-icon name="spark" size="18" duotone></grow-icon><strong>漫游助手</strong>
            <grow-typing dots label="正在准备回复"></grow-typing>
          </grow-stack>
          <grow-stream speed="56" effect="soft"></grow-stream>
          <output role="status" hidden></output>
          <grow-stack data-tools row wrap gap="6">
            <grow-copy label="复制"></grow-copy>
            <grow-button data-regenerate variant="ghost" size="sm">
              <grow-icon name="replay" size="15"></grow-icon><span>重新生成</span>
            </grow-button>
          </grow-stack>
        </grow-stack>
      </grow-stack>`
      box.querySelector('grow-chat-bubble').textContent = prompt
      const find = (s) => box.querySelector(s)
      const turn = {
        box,
        prompt,
        answer: '',
        attempt: 0,
        stream: find('grow-stream'),
        typing: find('grow-typing'),
        status: find('output'),
        copy: find('grow-copy'),
        again: find('[data-regenerate]')
      }
      if (turns.length) {
        const last = turns.at(-1)
        last.again.hidden = true
        if (!last.answer) last.status.textContent = '这轮对话未完成。'
      }
      turns.push(turn)
      thread.append(box)
      return turn
    }
    function paint(turn, state, note = '') {
      const busy = state === 'waiting' || state === 'streaming'
      turn.box.dataset.state = state
      turn.typing.hidden = state !== 'waiting'
      turn.stream.hidden = state === 'waiting' || (!busy && !turn.stream.text)
      turn.status.hidden = !note
      turn.status.textContent = note
      turn.copy.hidden = busy || !turn.stream.text
      turn.copy.value = busy ? '' : turn.stream.text
      turn.again.hidden = busy
      turn.again.querySelector('span').textContent = state === 'complete' ? '重新生成' : '重试'
      sync()
    }
    function finish(op, state) {
      if (pending !== op) return
      pending = null
      const { turn } = op
      if (state === 'complete') turn.answer = turn.stream.text
      else {
        turn.stream.cancel()
        // Keep a successful answer if the replacement was interrupted.
        if (turn.answer) turn.stream.reset(turn.answer)
      }
      const note = state === 'failed' ? '回复中断，请重试。' : state === 'stopped' ? '已停止生成。' : ''
      paint(turn, state, note + (note && turn.answer ? ' 已恢复上一版。' : ''))
      if (pinned) bottom()
    }
    function stop() {
      if (!pending) return
      const op = pending
      op.controller.abort()
      finish(op, 'stopped')
    }
    async function generate(turn) {
      if (pending || life.signal.aborted || turn !== turns.at(-1)) return
      const messages = turns.flatMap((item) => {
        const question = { role: 'user', content: item.prompt }
        return item === turn
          ? [question]
          : item.answer
            ? [question, { role: 'assistant', content: item.answer }]
            : []
      })
      const op = (pending = { turn, controller: new AbortController() })
      const signal = op.controller.signal
      turn.stream.reset()
      paint(turn, 'waiting')
      bottom()
      try {
        const response = await (options.reply ?? preview)({
          messages,
          signal,
          attempt: ++turn.attempt
        })
        if (signal.aborted) return
        if (typeof response !== 'string' && !response?.[Symbol.asyncIterator]) throw TypeError()
        // Some transports expose an iterator cleanup hook as well as an abort signal.
        const iterator = typeof response === 'string' ? [response].values() : response[Symbol.asyncIterator]()
        const release = () => {
          Promise.resolve()
            .then(() => iterator.return?.())
            .catch(() => {})
        }
        signal.addEventListener('abort', release, { once: true })
        while (true) {
          const { value: text, done } = await iterator.next()
          if (done) break
          if (signal.aborted || pending !== op) return
          if (typeof text !== 'string') throw TypeError()
          if (!text) continue
          if (!turn.stream.streaming) paint(turn, 'streaming')
          turn.stream.write(text)
        }
        signal.removeEventListener('abort', release)
        if (signal.aborted || pending !== op) return
        if (!turn.stream.text.trim()) throw Error('Empty response')
        turn.stream.addEventListener('finish', () => finish(op, 'complete'), {
          once: true,
          signal
        })
        turn.stream.finish()
      } catch {
        if (!signal.aborted) {
          op.controller.abort()
          finish(op, 'failed')
        }
      }
    }
    function submit() {
      const prompt = input.value.trim()
      if (!prompt || pending || life.signal.aborted || !input.reportValidity()) return
      input.value = ''
      const turn = add(prompt)
      tips()
      generate(turn)
      input.focus({ preventScroll: true })
    }
    function clear() {
      stop()
      turns.length = 0
      thread.replaceChildren(intro)
      input.value = ''
      fail.checked = false
      tips()
      sync()
      bottom()
    }
    on(input, 'input', sync)
    on(input, 'keydown', (event) => {
      if (event.isComposing || event.keyCode === 229) return
      if (event.key === 'Escape' && pending) {
        event.preventDefault()
        stop()
      }
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault()
        if (!event.repeat) submit()
      }
    })
    on(prompts, 'click', (e) => {
      const chip = e.target.closest('[data-prompt]')
      if (!chip || pending || chip.disabled) return
      input.value = chip.textContent
      submit()
    })
    on(send, 'click', () => {
      if (pending) {
        stop()
        input.focus({ preventScroll: true })
      } else submit()
    })
    on(thread, 'click', (e) => {
      if (!e.target.closest('[data-regenerate]') || pending || !turns.length) return
      generate(turns.at(-1))
      input.focus({ preventScroll: true })
    })
    on(ui('[data-new]'), 'click', () => {
      if (input.value || turns.length) dialog.showModal()
      else input.focus()
    })
    on(ui('[data-keep]'), 'click', () => dialog.close())
    on(ui('[data-clear]'), 'click', () => {
      dialog.close()
      clear()
      input.focus({ preventScroll: true })
    })
    if (!local) {
      ui('[data-mode]').textContent = '旅行灵感助手'
      ui('[data-note]').textContent = '回复仅供参考，出行前请核实时间和路线。'
      fail.hidden = true
    }
    const seed =
      options.history ??
      (local
        ? [
            {
              prompt: '周末只有一天，想去海边走走。',
              answer:
                '去海湾走一条不用赶路的路线吧。\n\n上午沿木栈道去灯塔，午后在老码头喝杯咖啡，傍晚回到西侧栈桥看日落。三站之间都能步行，随时可以多停一会儿。'
            }
          ]
        : [])
    for (const { prompt, answer } of seed) {
      const turn = add(String(prompt))
      turn.answer = String(answer)
      turn.attempt = 1
      turn.stream.reset(turn.answer)
      paint(turn, 'complete')
    }
    tips()
    sync()
    bottom()
    function disconnect() {
      if (life.signal.aborted) return
      life.abort()
      resize.disconnect()
      dialog.close()
      pending?.controller.abort()
      pending?.turn.stream.cancel()
      pending = null
      turns.length = 0
      thread.replaceChildren()
      input.value = ''
    }
    signal?.addEventListener('abort', disconnect, {
      once: true,
      signal: life.signal
    })
    return disconnect
  }
}
