export default {
  id: 'profile',
  title: '个人资料与偏好',
  summary: '换头像、编辑简介和通知偏好，限制主页与在线状态的可见范围。',
  category: '账户',
  imports: ['social', 'forms', 'feedback'],
  html: () => `<grow-card data-profile pad="0">
  <grow-stack gap="20">
    <grow-stack row wrap spread gap="14" data-topline>
      <grow-stack row gap="14">
        <grow-avatar data-face decorative size="64"></grow-avatar>
        <grow-stack gap="5">
          <h2 data-name-preview></h2>
          <span data-audience-preview></span>
        </grow-stack>
      </grow-stack>
      <grow-stack row wrap gap="8" role="group" aria-label="选择头像">
        <grow-button variant="ghost" shape="circle" data-avatar="initials" aria-label="文字头像">
          <grow-avatar decorative aria-hidden="true" size="32" name="许遥"></grow-avatar>
        </grow-button>
        <grow-button variant="ghost" shape="circle" data-avatar="aurora" aria-label="极光头像">
          <grow-avatar decorative size="32" name="极光" src="./assets/aurora.webp"></grow-avatar>
        </grow-button>
        <grow-button variant="ghost" shape="circle" data-avatar="tide" aria-label="海浪头像">
          <grow-avatar decorative size="32" name="海浪" src="./assets/tide.webp"></grow-avatar>
        </grow-button>
        <grow-button variant="ghost" shape="circle" data-avatar="dune" aria-label="沙丘头像">
          <grow-avatar decorative size="32" name="沙丘" src="./assets/dune.webp"></grow-avatar>
        </grow-button>
      </grow-stack>
    </grow-stack>
    <grow-grid columns="2" gap="26">
      <grow-stack gap="10">
        <grow-input data-nickname label="昵称" autocomplete="off" maxlength="24" required></grow-input>
        <grow-textarea label="个人简介" maxlength="72" rows="3" max-rows="5" count autosize
          autocomplete="off" placeholder="写下最近感兴趣的事"></grow-textarea>
      </grow-stack>
      <grow-stack gap="12" data-preferences>
        <h3>通知</h3>
        <grow-switch data-replies>评论与回复提醒</grow-switch>
        <grow-switch data-digest>每周精选</grow-switch>
        <h3>谁能看我的主页</h3>
        <grow-segmented data-audience label="谁能看我的主页" value="public">
          <grow-option value="public">所有人</grow-option>
          <grow-option value="followers">关注者</grow-option>
          <grow-option value="private">仅自己</grow-option>
        </grow-segmented>
        <grow-switch data-online>显示在线状态</grow-switch>
        <small data-limited hidden>仅自己可见时，在线状态也会隐藏。</small>
      </grow-stack>
    </grow-grid>
    <grow-alert tone="error" hidden urgent>保存未完成，修改已保留，可以重试。</grow-alert>
    <grow-stack row wrap spread gap="12" data-actions>
      <output role="status" aria-live="polite"></output>
      <grow-stack row gap="10">
        <grow-button variant="secondary" data-reset>还原</grow-button>
        <grow-button data-save>保存修改</grow-button>
      </grow-stack>
    </grow-stack>
  </grow-stack>
</grow-card>`,
  mount(root, signal, options = {}) {
    if (signal?.aborted) return
    const lifetime = new AbortController()
    const on = (node, type, fn) => node.addEventListener(type, fn, { signal: lifetime.signal })
    const ui = (selector) => root.querySelector(selector)
    const name = ui('[data-nickname]')
    const bio = ui('grow-textarea')
    const audience = ui('[data-audience]')
    const online = ui('[data-online]')
    const replies = ui('[data-replies]')
    const digest = ui('[data-digest]')
    const face = ui('[data-face]')
    const avatars = Array.from(root.querySelectorAll('[data-avatar]'))
    const save = ui('[data-save]')
    const reset = ui('[data-reset]')
    const error = ui('grow-alert')
    const status = ui('output')
    const scope = { public: '主页公开', followers: '关注者可见', private: '仅自己可见' }
    const initial = options.profile || {}
    let saved = {
      name: String(initial.name ?? '许遥')
        .trim()
        .slice(0, 24),
      bio: String(initial.bio ?? '沿海散步，记录每一段漂亮的光。')
        .trim()
        .slice(0, 72),
      avatar: avatars.some((button) => button.dataset.avatar === initial.avatar) ? initial.avatar : 'tide',
      replies: initial.replies !== false,
      digest: initial.digest === true,
      audience: Object.hasOwn(scope, initial.audience) ? initial.audience : 'public',
      online: initial.audience !== 'private' && initial.online !== false
    }
    let avatar,
      lastOnline,
      saving = false
    function snapshot() {
      return {
        name: name.value.trim(),
        bio: bio.value.trim(),
        avatar,
        replies: replies.checked,
        digest: digest.checked,
        audience: audience.value,
        online: audience.value !== 'private' && online.checked
      }
    }
    function sync(message) {
      const draft = snapshot()
      const changed = Object.keys(saved).some((key) => saved[key] !== draft[key])
      const locked = draft.audience === 'private'
      online.disabled = saving || locked
      ui('[data-limited]').hidden = !locked
      ui('[data-audience-preview]').textContent = scope[draft.audience]
      const label = draft.name || '未填写昵称'
      ui('[data-name-preview]').textContent = label
      face.name = label
      face.status = draft.online ? 'online' : ''
      for (const option of avatars) {
        const picked = avatar === option.dataset.avatar
        option.setAttribute('aria-pressed', String(picked))
        const chip = option.querySelector('grow-avatar')
        if (option.dataset.avatar === 'initials') {
          chip.name = label
          option.setAttribute('aria-label', '文字头像 · ' + label)
        }
        if (picked) {
          const src = chip.getAttribute('src') || ''
          if (face.src !== src) face.src = src
        }
      }
      status.textContent =
        message ?? (changed ? '有未保存的修改' : options.saveProfile ? '修改后可保存' : '仅在本次演示中保存')
      save.disabled = !changed
      reset.disabled = saving || !changed
    }
    function restore(message) {
      if (saving) return
      avatar = saved.avatar
      name.value = saved.name
      name.error = ''
      bio.value = saved.bio
      audience.value = saved.audience
      online.checked = lastOnline = saved.online
      replies.checked = saved.replies
      digest.checked = saved.digest
      error.hidden = true
      sync(message)
    }
    function edited(event) {
      if (saving) return
      if (event?.currentTarget === name) name.error = ''
      if (event?.currentTarget === online) lastOnline = online.checked
      if (event?.currentTarget === audience)
        online.checked = audience.value === 'private' ? false : lastOnline
      error.hidden = true
      sync()
    }
    function lock(value) {
      saving = value
      save.loading = value
      name.readOnly = bio.readOnly = value
      for (const field of [...avatars, audience, replies, digest]) field.disabled = value
      sync(value ? '正在保存…' : undefined)
    }
    async function commit() {
      if (saving || save.disabled) return
      const draft = Object.freeze(snapshot())
      if (!draft.name) {
        name.error = '请填写昵称'
        name.focus()
        return
      }
      error.hidden = true
      lock(true)
      try {
        const signal = lifetime.signal
        const ok = options.saveProfile
          ? await options.saveProfile(draft, { signal })
          : await new Promise((resolve) => {
              const cancel = () => {
                clearTimeout(timer)
                resolve(false)
              }
              const timer = setTimeout(() => {
                signal.removeEventListener('abort', cancel)
                resolve(true)
              }, 420)
              signal.addEventListener('abort', cancel, { once: true })
            })
        if (signal.aborted) return
        if (ok !== true) throw Error()
        saved = draft
        lock(false)
        restore(options.saveProfile ? '资料已保存' : '已保存到本次演示')
      } catch {
        if (lifetime.signal.aborted) return
        lock(false)
        error.hidden = false
        save.focus({ preventScroll: true })
      }
    }
    for (const option of avatars)
      on(option, 'click', () => {
        avatar = option.dataset.avatar
        edited()
      })
    for (const field of [name, bio]) on(field, 'input', edited)
    for (const field of [replies, digest, audience, online]) on(field, 'change', edited)
    on(name, 'keydown', (event) => {
      if (event.key === 'Enter' && !event.isComposing && !event.repeat) {
        event.preventDefault()
        commit()
      }
    })
    on(save, 'click', commit)
    on(reset, 'click', () => {
      restore('已还原上次保存的资料')
      name.focus()
    })
    const disconnect = () => lifetime.abort()
    signal?.addEventListener('abort', disconnect, { once: true, signal: lifetime.signal })
    restore()
    return disconnect
  }
}
