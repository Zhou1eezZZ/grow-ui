export default {
  id: 'publish',
  title: '图片发布',
  summary: '添加多张图片，逐张预览或重试。提交前核对正文，停止发布时保留草稿。',
  category: '社区',
  imports: ['forms', 'social', 'flows', 'feedback'],
  html: () => `<grow-card data-publisher pad="0">
  <grow-stack gap="17">
    <grow-stack row spread wrap gap="8">
      <h2 tabindex="-1" data-heading>发布图文</h2>
      <grow-badge data-sandbox dot tone="accent">本地演示</grow-badge>
    </grow-stack>
    <grow-result data-result tone="success" heading="已发布" hidden></grow-result>
    <p data-published-text hidden></p>
    <grow-textarea label="正文" rows="3" max-rows="6" maxlength="300" count required autosize
      autocomplete="off" placeholder="记录此刻的光和心情…"></grow-textarea>
    <grow-stack row spread wrap gap="8" data-photo-heading>
      <b>图片 <span data-count>0 / 6</span></b>
      <grow-button variant="link" data-samples
        data-files="./assets/aurora.webp ./assets/tide.webp ./assets/dune.webp">填入示例</grow-button>
      <grow-button variant="link" data-clear hidden>清空图片</grow-button>
    </grow-stack>
    <grow-grid data-photos columns="3" gap="9" hidden></grow-grid>
    <grow-stack data-editor gap="13">
      <grow-uploader label="选择或拖入图片" auto multiple concurrency="2" limit="6"
        max-bytes="8388608" accept="image/jpeg,image/png,image/webp"></grow-uploader>
      <grow-stack row spread wrap gap="9">
        <small>JPG、PNG、WebP，每张不超过 8 MB。</small>
        <grow-switch data-fail>下张上传失败</grow-switch>
      </grow-stack>
      <grow-alert data-warning tone="warning" closable hidden></grow-alert>
      <grow-stack data-actions gap="10">
        <output data-status role="status"></output>
        <grow-stack row gap="10">
          <grow-button data-cancel variant="secondary" hidden>取消发布</grow-button>
          <grow-button data-send block disabled>发布</grow-button>
        </grow-stack>
      </grow-stack>
    </grow-stack>
    <grow-button data-again block variant="secondary" hidden>再写一篇</grow-button>
    <grow-dialog data-viewer heading="图片预览">
      <grow-image fit="contain" ratio="4/3"></grow-image>
      <grow-button variant="secondary" slot="footer" data-close>关闭预览</grow-button>
    </grow-dialog>
  </grow-stack>
</grow-card>`,
  mount(root, signal, options = {}) {
    if (signal?.aborted) return
    const life = new AbortController()
    const find = (selector) => root.querySelector(selector)
    const on = (el, type, fn) => el.addEventListener(type, fn, { signal: life.signal })
    const queue = find('grow-uploader')
    const caption = find('grow-textarea')
    const grid = find('[data-photos]')
    const viewer = find('[data-viewer]')
    const full = viewer.querySelector('grow-image')
    const sample = find('[data-samples]')
    const clear = find('[data-clear]')
    const failure = find('[data-fail]')
    const warning = find('[data-warning]')
    const send = find('[data-send]')
    const cancel = find('[data-cancel]')
    const again = find('[data-again]')
    const result = find('[data-result]')
    const text = find('[data-published-text]')
    const local = !options.upload && !options.publish
    const configured =
      local || (typeof options.upload === 'function' && typeof options.publish === 'function')
    const previews = new Map()
    let posting = null,
      published = false,
      rejected = false

    function warn(message) {
      warning.textContent = message
      warning.hidden = !message
    }
    function wait(ms, signal) {
      return new Promise((resolve, reject) => {
        const abort = () => {
          clearTimeout(timer)
          reject(signal.reason)
        }
        const timer = setTimeout(() => {
          signal.removeEventListener('abort', abort)
          resolve()
        }, ms)
        signal.addEventListener('abort', abort, { once: true })
      })
    }
    function update() {
      if (life.signal.aborted || published) return
      const list = queue.items
      const busy = !!posting
      const issue = list.some((item) => item.state === 'failed' || item.state === 'cancelled')
      const ready = list.length && list.every((item) => item.state === 'done')
      const written = !!caption.value.trim()
      queue.disabled = !configured || busy || sample.loading
      caption.readOnly = busy
      failure.disabled = clear.disabled = busy
      sample.hidden = !local || !!list.length
      clear.hidden = !list.length
      grid.hidden = !list.length
      find('[data-count]').textContent = list.length + ' / ' + queue.limit
      for (const { remove, open } of previews.values()) remove.disabled = open.disabled = busy
      cancel.hidden = !busy
      send.loading = busy
      send.disabled = !configured || !ready || !written
      let status
      if (!configured) status = '上传和发布服务需要同时配置。'
      else if (busy) status = '发布中，取消后会保留草稿。'
      else if (issue) status = '请重试或移除未完成的图片。'
      else if (list.length && !ready) status = '图片处理中，可以继续编辑正文。'
      else if (!written && !list.length) status = '请填写正文并添加至少一张图片。'
      else if (!written) status = '请填写正文。'
      else if (!list.length) status = '请添加至少一张图片。'
      else status = local ? '仅模拟发布，内容不会外发。' : '图片已就绪。'
      const output = find('[data-status]')
      if (output.textContent !== status) output.textContent = status
    }

    // Keep one URL per queue entry. The same URL powers its thumbnail and viewer.
    function addPreview(item) {
      const tile = document.createElement('div')
      tile.setAttribute('data-photo', '')
      tile.dataset.id = String(item.id)
      tile.innerHTML = `<grow-image ratio="1/1"></grow-image>
        <grow-button data-open-photo variant="ghost"></grow-button>
        <grow-button data-remove-photo variant="secondary" shape="circle" size="sm">
          <grow-icon name="close" size="15"></grow-icon>
        </grow-button>`
      const image = tile.querySelector('grow-image')
      const open = tile.querySelector('[data-open-photo]')
      const remove = tile.querySelector('[data-remove-photo]')
      const url = URL.createObjectURL(item.file)
      previews.set(item.id, { url, tile, image, open, remove })
      image.src = url
      grid.append(tile)
    }
    function release(id) {
      const item = previews.get(id)
      if (!item) return
      if (full.src === item.url) viewer.close()
      item.tile.remove()
      URL.revokeObjectURL(item.url)
      previews.delete(id)
    }
    function releaseAll() {
      for (const id of previews.keys()) release(id)
      grid.hidden = true
    }
    function syncPreviews(event) {
      if (published) return
      if (posting) stop()
      if (!rejected) warn('')
      const items = event.detail.items
      const active = new Set(items.map((item) => item.id))
      for (const id of previews.keys()) if (!active.has(id)) release(id)
      for (const [i, item] of items.entries()) {
        if (!previews.has(item.id)) addPreview(item)
        const { image, open, remove } = previews.get(item.id)
        const label = '第 ' + (i + 1) + ' 张图片'
        image.alt = label
        open.setAttribute('aria-label', '预览' + label)
        remove.setAttribute('aria-label', '移除' + label)
      }
      update()
    }
    async function decode(image, signal) {
      if (image.state === 'error') image.retry()
      if (image.state === 'ready') return
      await new Promise((resolve, reject) => {
        const settle = () => {
          signal.removeEventListener('abort', settle)
          image.removeEventListener('load', settle)
          image.removeEventListener('error', settle)
          if (signal.aborted) reject(signal.reason)
          else if (image.state === 'ready') resolve()
          else reject(Error('无法读取，请更换图片'))
        }
        signal.addEventListener('abort', settle, { once: true })
        image.addEventListener('load', settle, { once: true })
        image.addEventListener('error', settle, { once: true })
      })
    }
    // The uploader owns concurrency, progress, cancellation and retries.
    queue.upload = async (file, context) => {
      const { id, signal, progress } = context
      const fail = local && failure.checked
      if (fail) failure.checked = false
      await decode(previews.get(id).image, signal)
      if (signal.aborted) throw signal.reason
      if (!local) {
        const receipt = await options.upload(file, context)
        if (receipt == null) throw Error('未收到上传结果')
        return receipt
      }
      for (const ratio of [0.17, 0.38, 0.67, 0.86, 1]) {
        await wait(150, signal)
        if (fail && ratio > 0.5) throw Error('模拟中断')
        progress(ratio)
      }
      return { id: 'sample-' + id }
    }
    on(queue, 'grow-queue-change', syncPreviews)
    on(queue, 'grow-upload', update)
    on(queue, 'grow-reject', (event) => {
      rejected = true
      queueMicrotask(() => {
        rejected = false
      })
      const message = {
        type: '请选择 JPG、PNG 或 WebP 图片。',
        size: '单张图片请控制在 8 MB 以内。',
        limit: '最多添加 6 张图片。'
      }
      warn(message[event.detail.reason])
    })
    on(caption, 'input', update)
    on(grid, 'click', (event) => {
      const button = event.target.closest('grow-button')
      const id = Number(button?.closest('[data-photo]')?.dataset.id)
      const item = previews.get(id)
      if (!item || posting) return
      if (button === item.remove && !published) {
        queue.removeFile(id)
        queue.focus({ preventScroll: true })
      } else if (button === item.open) {
        viewer.heading = item.image.alt
        full.alt = item.image.alt
        full.src = item.url
        viewer.showModal()
      }
    })
    on(viewer, 'close', () => {
      full.src = ''
    })
    on(find('[data-close]'), 'click', () => viewer.close())
    on(clear, 'click', () => {
      if (posting) return
      queue.clear()
      queue.focus({ preventScroll: true })
    })
    on(sample, 'click', async () => {
      if (!local || sample.loading || queue.items.length) return
      sample.loading = true
      warn('')
      update()
      try {
        const files = await Promise.all(
          sample.dataset.files.split(' ').map(async (url, i) => {
            const response = await fetch(url, {
              signal: life.signal,
              credentials: 'omit',
              referrerPolicy: 'no-referrer'
            })
            if (!response.ok) throw Error()
            return new File([await response.blob()], ['极光', '潮汐', '沙丘'][i] + '.webp', {
              type: 'image/webp'
            })
          })
        )
        if (life.signal.aborted) return
        sample.loading = false
        update()
        if (!caption.value.trim()) caption.value = '从夜色到海边，再到风吹过的沙丘。'
        queue.add(files)
      } catch {
        if (life.signal.aborted) return
        sample.loading = false
        warn('示例图片暂时无法读取，可选择本地图片。')
        update()
      }
    })

    function display(done) {
      published = done
      const heading = find('[data-heading]')
      heading.textContent = done ? '发布结果' : '发布图文'
      result.hidden = text.hidden = again.hidden = !done
      caption.hidden = find('[data-photo-heading]').hidden = find('[data-editor]').hidden = done
      for (const { remove, open } of previews.values()) {
        open.disabled = false
        remove.hidden = done
      }
      update()
      heading.focus({ preventScroll: true })
      heading.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    }
    function stop() {
      posting?.abort()
      posting = null
      update()
    }
    async function publish() {
      if (!configured || published || posting || send.disabled) return
      const items = queue.items
      const body = caption.value.trim()
      if (!body || !items.length || !items.every((item) => item.state === 'done')) return
      const draft = Object.freeze({ text: body, images: Object.freeze(items.map((item) => item.result)) })
      const job = new AbortController()
      posting = job
      warn('')
      update()
      try {
        const ok = local
          ? await wait(950, job.signal).then(() => true)
          : await options.publish(draft, { signal: job.signal })
        if (job.signal.aborted) return
        if (ok !== true) throw Error()
        posting = null
        text.textContent = draft.text
        caption.value = ''
        result.textContent = items.length + ' 张图片' + (local ? ' · 仅本地演示' : '')
        display(true)
        // Release File objects. Preview URLs remain usable while the result is visible.
        queue.clear()
      } catch {
        if (job.signal.aborted) return
        posting = null
        warn('发布未完成，图片和正文已保留，请重试。')
        update()
      }
    }
    on(send, 'click', publish)
    on(caption, 'keydown', (event) => {
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.isComposing && !event.repeat) {
        event.preventDefault()
        publish()
      }
    })
    on(cancel, 'click', () => {
      stop()
      find('[data-status]').textContent = '已取消发布，草稿已保留。'
      send.focus({ preventScroll: true })
    })
    on(again, 'click', () => {
      releaseAll()
      failure.checked = false
      text.textContent = ''
      display(false)
      caption.focus({ preventScroll: true })
    })
    failure.hidden = find('[data-sandbox]').hidden = !local
    update()
    function disconnect() {
      life.abort()
      posting?.abort()
      queue.clear()
      queue.upload = null
      viewer.close()
      full.src = ''
      releaseAll()
      caption.value = text.textContent = ''
    }
    signal?.addEventListener('abort', disconnect, { once: true, signal: life.signal })
    return disconnect
  }
}
