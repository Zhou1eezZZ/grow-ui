export default {
  id: 'comments',
  title: '评论与回复',
  summary: '在同一条讨论下回复和点赞，支持撤回、发送失败和原地重试。',
  category: '社区',
  imports: ['social', 'forms'],
  html: () => `<grow-card data-comments pad="0">
  <grow-stack gap="16">
    <grow-stack row spread wrap gap="10">
      <grow-stack row gap="8"><h2>评论</h2><grow-badge data-count></grow-badge></grow-stack>
      <grow-switch data-fail>下次发送失败</grow-switch>
    </grow-stack>
    <p data-empty hidden>还没有评论，写下你的看法。</p>
    <grow-stack data-thread role="list" aria-label="评论列表" gap="0"></grow-stack>
    <grow-stack data-composer gap="10">
      <grow-stack row spread wrap gap="8" hidden data-target>
        <span></span><grow-button variant="link" data-clear-target>取消回复</grow-button>
      </grow-stack>
      <grow-textarea label="写评论" placeholder="写下你的想法…" maxlength="180" count autosize rows="2" max-rows="5" autocomplete="off"></grow-textarea>
      <grow-stack row spread wrap gap="8">
        <output data-feedback aria-live="polite"></output>
        <grow-button data-send disabled>发布评论</grow-button>
      </grow-stack>
    </grow-stack>
  </grow-stack>
  <grow-dialog data-confirm heading="撤回这条评论？">
    <p>评论正文将被移除，已有回复会保留。</p>
    <grow-button slot="footer" data-keep variant="secondary">保留</grow-button>
    <grow-button slot="footer" data-retract variant="danger">确认撤回</grow-button>
  </grow-dialog>
</grow-card>`,
  mount(root, signal, options = {}) {
    if (signal?.aborted) return
    const ui = (selector) => root.querySelector(selector)
    const life = new AbortController()
    const on = (node, type, fn) => node.addEventListener(type, fn, { signal: life.signal })
    const thread = ui('[data-thread]')
    const composer = ui('grow-textarea')
    const send = ui('[data-send]')
    const note = ui('[data-feedback]')
    const fail = ui('[data-fail]')
    const dialog = ui('[data-confirm]')
    const rows = new Map()
    const drafts = new Map()
    const user = String(options.author || '我')
    const seed = options.comments ?? [
      {
        id: 'shore',
        author: '林初',
        time: '8 分钟前',
        text: '潮水退下去的时候，礁石之间像藏着另一片天空。',
        likes: 12,
        replies: [
          {
            id: 'light',
            author: '阿渡',
            time: '5 分钟前',
            text: '我也拍到了那一刻，海面是很浅的蓝。',
            likes: 3
          }
        ]
      },
      { id: 'route', author: '叶朔', time: '3 分钟前', text: '这段海岸步道从哪里走过去最方便？', likes: 2 }
    ]
    let target = null,
      withdrawing = null,
      sequence = 0,
      publishing = false
    function wait(ms) {
      return new Promise((resolve) => {
        const done = () => {
          clearTimeout(timer)
          life.signal.removeEventListener('abort', done)
          resolve()
        }
        const timer = setTimeout(done, ms)
        life.signal.addEventListener('abort', done, { once: true })
      })
    }
    function count() {
      const settled = [...rows.values()].filter((item) => item.state === 'sent' || item.state === 'removing')
      ui('[data-count]').textContent = String(settled.length)
      ui('[data-empty]').hidden = !!rows.size
      thread.hidden = !rows.size
    }
    function update(item) {
      const { row, state, mine } = item
      const sent = state === 'sent'
      row.dataset.state = state
      row.querySelector('[data-body]').textContent = state === 'gone' ? '这条评论已撤回' : item.text
      row.querySelector('[data-like]').hidden = !sent
      row.querySelector('[data-reply]').hidden = !sent
      row.querySelector('[data-withdraw]').hidden = !sent || !mine
      row.querySelector('[data-retry]').hidden = state !== 'failed'
      row.querySelector('[data-remove]').hidden = state !== 'failed'
      row.querySelector('[data-row-state]').textContent =
        { sending: '发送中…', failed: '发送失败', removing: '撤回中…' }[state] || ''
      count()
    }
    function append(data, parent = null) {
      const row = document.createElement('article')
      row.dataset.entry = ''
      row.setAttribute('role', 'listitem')
      row.tabIndex = -1
      row.innerHTML = `<grow-stack row gap="11" data-message>
        <grow-avatar size="38" decorative></grow-avatar>
        <grow-stack data-content gap="5">
          <grow-stack row wrap gap="9" data-meta><strong></strong><small></small></grow-stack>
          <p data-body></p>
          <grow-stack row wrap gap="12" data-tools>
            <grow-favorite data-like label="赞"></grow-favorite>
            <grow-button variant="link" data-reply>回复</grow-button>
            <grow-button variant="link" data-withdraw>撤回</grow-button>
            <span data-row-state role="status"></span>
            <grow-button variant="link" data-retry>重试</grow-button>
            <grow-button variant="link" data-remove>移除</grow-button>
          </grow-stack>
        </grow-stack>
      </grow-stack>
      <grow-stack data-replies gap="0" hidden role="list" aria-label="回复列表"></grow-stack>`
      const item = {
        ...data,
        row,
        parent,
        state: data.state || 'sent',
        liked: !!data.liked,
        likes: data.likes ?? 0
      }
      rows.set(row, item)
      const list = parent ? parent.row.querySelector('[data-replies]') : thread
      list.hidden = false
      list.append(row)
      row.querySelector('grow-avatar').name = Array.from(item.author)[0] || ''
      if (item.mine) row.querySelector('grow-avatar').color = 'peach'
      else if (parent) row.querySelector('grow-avatar').color = 'mint'
      row.querySelector('strong').textContent = item.author
      row.querySelector('small').textContent = item.time || '刚刚'
      const reaction = row.querySelector('grow-favorite')
      reaction.checked = item.liked
      reaction.count = item.likes
      if (parent) row.querySelector('grow-avatar').size = 30
      update(item)
      return item
    }
    function enable() {
      send.disabled = publishing || !composer.value.trim()
    }
    function replyTo(item) {
      if (composer.value) drafts.set(target, composer.value)
      else drafts.delete(target)
      target = item
      composer.value = drafts.get(item) || ''
      ui('[data-target]').hidden = !item
      ui('[data-target] span').textContent = item ? '回复 ' + item.author : ''
      send.textContent = item ? '发布回复' : '发布评论'
      enable()
      // Keep a visible reply action under the pointer. Centering the editor
      // while it resizes can move the target between pointerdown and click.
      composer.focus({ preventScroll: true })
      composer.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    }
    async function publish(item) {
      if (item.state !== 'sending' && item.state !== 'failed') return
      item.state = 'sending'
      update(item)
      const shouldFail = !options.publish && fail.checked
      if (shouldFail) fail.checked = false
      try {
        let result
        if (options.publish) result = await options.publish(item.payload, { signal: life.signal })
        else {
          await wait(480)
          if (!shouldFail) result = { id: item.payload.clientId }
        }
        if (life.signal.aborted) return
        if (typeof result?.id !== 'string' || !result.id.trim()) throw Error()
        item.id = result.id
        item.state = 'sent'
        note.textContent = item.parent ? '已回复' : '评论已发布'
      } catch {
        if (life.signal.aborted) return
        item.state = 'failed'
        note.textContent = '发送失败，可以在原处重试。'
      }
      update(item)
    }
    function create() {
      const text = composer.value.trim()
      if (publishing || !text || (target && target.state !== 'sent')) return
      // Nested replies stay in the original thread while retaining the exact target ID.
      const parent = target?.parent || target
      const payload = Object.freeze({
        clientId: 'comment-' + ++sequence,
        parentId: parent?.id ?? null,
        replyTo: target?.id ?? null,
        text
      })
      const body = target?.parent ? '回复 ' + target.author + ' · ' + text : text
      const item = append({ author: user, text: body, state: 'sending', mine: true, payload }, parent)
      publishing = true
      composer.value = ''
      replyTo(null)
      item.row.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      publish(item).finally(() => {
        if (life.signal.aborted) return
        publishing = false
        enable()
      })
    }
    async function like(item, control) {
      if (item.state !== 'sent' || control.disabled) return
      const { checked, count } = control
      if (!options.toggleLike) {
        item.liked = checked
        item.likes = count
        return
      }
      control.disabled = true
      try {
        const ok = await options.toggleLike({ id: item.id, checked }, { signal: life.signal })
        if (life.signal.aborted) return
        if (ok !== true) throw Error()
        item.liked = checked
        item.likes = count
      } catch {
        if (life.signal.aborted) return
        control.checked = item.liked
        control.count = item.likes
        note.textContent = '点赞未更新，请重试。'
      } finally {
        if (!life.signal.aborted) control.disabled = false
      }
    }
    async function retract() {
      const item = withdrawing
      if (!item?.mine || item.state !== 'sent') return
      dialog.close()
      item.state = 'removing'
      if (target === item) replyTo(null)
      update(item)
      item.row.focus({ preventScroll: true })
      try {
        const ok = options.retract ? await options.retract({ id: item.id }, { signal: life.signal }) : true
        if (life.signal.aborted) return
        if (ok !== true) throw Error()
        item.state = 'gone'
        item.text = ''
        item.payload = null
        drafts.delete(item)
        note.textContent = '已撤回评论'
      } catch {
        if (life.signal.aborted) return
        item.state = 'sent'
        note.textContent = '撤回失败，原评论已保留。'
      }
      update(item)
    }
    on(thread, 'click', (event) => {
      const control = event.target.closest('grow-button')
      const item = rows.get(control?.closest('[data-entry]'))
      if (!item) return
      if (control.hasAttribute('data-reply') && item.state === 'sent') replyTo(item)
      if (control.hasAttribute('data-retry') && item.state === 'failed') {
        item.row.focus({ preventScroll: true })
        publish(item)
      }
      if (control.hasAttribute('data-remove') && item.state === 'failed') {
        const list = item.row.parentElement
        rows.delete(item.row)
        item.row.remove()
        list.hidden = !list.children.length
        count()
        note.textContent = '已移除未发布的评论'
        composer.focus()
      }
      if (control.hasAttribute('data-withdraw') && item.mine && item.state === 'sent') {
        withdrawing = item
        dialog.showModal()
        ui('[data-keep]').focus()
      }
    })
    on(thread, 'change', (event) => {
      if (!event.target.matches('grow-favorite')) return
      const item = rows.get(event.target.closest('[data-entry]'))
      if (item) like(item, event.target)
    })
    on(ui('[data-clear-target]'), 'click', () => replyTo(null))
    on(ui('[data-keep]'), 'click', () => dialog.close())
    on(ui('[data-retract]'), 'click', retract)
    on(dialog, 'close', () => {
      withdrawing = null
    })
    on(composer, 'input', enable)
    on(composer, 'keydown', (event) => {
      if (event.isComposing || event.repeat) return
      if (event.key === 'Escape' && target) {
        event.preventDefault()
        replyTo(null)
      }
      if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        create()
      }
    })
    on(send, 'click', create)
    fail.hidden = !!options.publish
    note.textContent = options.publish ? '' : '仅在本页模拟'
    for (const data of seed) {
      const item = append(data)
      for (const child of data.replies || []) append(child, item)
    }
    count()
    function disconnect() {
      life.abort()
      dialog.close()
      drafts.clear()
      rows.clear()
      composer.value = ''
    }
    signal?.addEventListener('abort', disconnect, { once: true, signal: life.signal })
    return disconnect
  }
}
