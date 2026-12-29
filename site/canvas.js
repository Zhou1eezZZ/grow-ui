export default [
  {
    id: 'cropper',
    name: '图片裁剪',
    en: 'Cropper',
    keywords: '头像 裁图 照片 缩放 PNG',
    description: '把照片放进方形或圆形取景框，调整后在本机生成 PNG。',
    html: `<grow-stack center gap="12" style="width:100%;max-width:300px">
  <grow-segmented label="裁剪形状" value="circle">
    <grow-option value="square">方形</grow-option>
    <grow-option value="circle">圆形</grow-option>
  </grow-segmented>
  <grow-cropper src="./assets/aurora.webp" shape="circle" label="照片裁剪"></grow-cropper>
  <grow-button data-export>生成 PNG</grow-button>
  <grow-stack row gap="14" data-preview hidden>
    <img width="72" height="72" alt="裁剪结果">
    <grow-button variant="secondary" download="photo.png">下载 PNG</grow-button>
  </grow-stack>
  <output aria-live="polite"></output>
</grow-stack>`,
    preview: `<grow-cropper src="./assets/aurora.webp" shape="circle" label="圆形裁剪预览" style="max-width:165px" disabled></grow-cropper>`,
    setup: function (root) {
      const image = root.querySelector('grow-cropper')
      const shape = root.querySelector('grow-segmented')
      const button = root.querySelector('[data-export]')
      const preview = root.querySelector('[data-preview]')
      const download = preview.querySelector('grow-button')
      const output = root.querySelector('output')
      let url,
        revision = 0
      function reset() {
        revision++
        if (url) {
          URL.revokeObjectURL(url)
          preview.querySelector('img').removeAttribute('src')
          preview.querySelector('grow-button').removeAttribute('href')
        }
        url = ''
        preview.hidden = true
        button.disabled = !image.ready
        output.textContent = ''
      }
      shape.addEventListener('change', () => {
        image.shape = shape.value
        reset()
      })
      for (const event of ['grow-loadstart', 'grow-error', 'ready', 'input', 'change'])
        image.addEventListener(event, reset)
      button.addEventListener('click', async () => {
        reset()
        const current = revision
        try {
          const blob = await image.toBlob(640)
          if (!image.isConnected || current !== revision) return
          url = URL.createObjectURL(blob)
          preview.querySelector('img').src = url
          download.setAttribute('href', url)
          preview.hidden = false
          output.textContent = '640 × 640 像素，已在本机生成'
        } catch {
          if (current === revision) output.textContent = '无法生成，请重新选择图片'
        }
      })
      reset()
      return reset
    },
    note: '拖动调整位置，点按重新居中，双指或滑杆缩放。方向键微调，按 0 复位。示例中的本地照片不会上传。',
    guide: 'notes-27/028'
  },
  {
    id: 'signature',
    name: '手写签名',
    en: 'Signature',
    keywords: '画板 写字 触控笔 压感 撤销 签字',
    description: '用手指或触控笔逐笔书写，不便手写时也可以输入姓名。',
    html: `<grow-stack center gap="12" style="width:100%;max-width:380px">
  <grow-signature pressure label="签名练习"></grow-signature>
  <grow-button data-export>生成图片</grow-button>
  <grow-stack center gap="8" data-preview hidden>
    <img alt="生成的笔迹" width="180" height="90" style="background:white;border-radius:10px">
    <grow-button variant="secondary" download="signature.png">下载 PNG</grow-button>
  </grow-stack>
  <output aria-live="polite"></output>
</grow-stack>`,
    preview: `<grow-signature label="签名区预览" disabled></grow-signature>`,
    setup: function (root) {
      const pad = root.querySelector('grow-signature')
      const button = root.querySelector('[data-export]')
      const preview = root.querySelector('[data-preview]')
      const output = root.querySelector('output')
      let url,
        revision = 0
      function reset() {
        revision++
        if (url) {
          URL.revokeObjectURL(url)
          preview.querySelector('img').removeAttribute('src')
          preview.querySelector('grow-button').removeAttribute('href')
        }
        url = ''
        preview.hidden = true
        button.disabled = pad.empty
        output.textContent = ''
      }
      pad.addEventListener('input', reset)
      pad.addEventListener('change', reset)
      button.addEventListener('click', async () => {
        reset()
        const current = revision
        try {
          const blob = await pad.toBlob()
          if (current !== revision || !pad.isConnected) return
          url = URL.createObjectURL(blob)
          preview.querySelector('img').src = url
          preview.querySelector('grow-button').setAttribute('href', url)
          preview.hidden = false
          output.textContent = '透明背景 · 960 × 480 像素'
        } catch {
          if (current === revision) output.textContent = '请先写完一笔或输入姓名'
        }
      })
      reset()
      return reset
    },
    note: '可以用昵称或任意线条试写。切换方式会保留两份草稿，清空会同时删除。只在当前页面处理，不自动保存。',
    guide: 'motion-guide'
  },
  {
    id: 'scratch',
    name: '刮开卡片',
    en: 'Scratch',
    keywords: '擦除 蒙层 惊喜 揭晓 明信片',
    description: '沿着指尖擦开一幅明信片，也可以直接揭晓全部内容。',
    html: `<grow-scratch label="刮开海岸明信片" threshold="55">
  <grow-stack center gap="6" style="height:100%;padding:16px;color:white;background:linear-gradient(#07173180,#071731bc),url('./assets/tide.webp') center/cover">
    <grow-icon name="spark" size="26"></grow-icon>
    <strong>海风寄来的信</strong>
    <span>愿你一路都有顺风。</span>
  </grow-stack>
</grow-scratch>`,
    preview: `<grow-scratch disabled label="一张海岸明信片" style="max-width:260px"><img src="./assets/tide.webp" alt="海浪"></grow-scratch>`,
    note: '按实际擦过的面积计算，重复划过同一区域不会重复计数。松手时达到 55% 就揭晓。可直接按按钮，再按一次重新覆盖。',
    guide: 'notes-11/015'
  }
]
