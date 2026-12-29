// Examples are intentionally self-contained: each setup is copied with its markup.
export default [
  {
    id: 'tilt-card',
    name: '镭射翻转卡',
    en: 'Tilt Card',
    description: '让倾角、反光和边缘厚度跟随同一个触点，点按可以翻面。',
    html: `<grow-tilt-card label="翻转极光通行证" material="prism" style="max-width:340px">
  <img slot="art" src="./assets/aurora.webp" alt="">
  <grow-stack slot="front" gap="14">
    <grow-icon name="spark" size="26"></grow-icon>
    <grow-stack gap="4">
      <strong style="font-size:20px">Aurora Club</strong>
      <span>极光通行证</span>
    </grow-stack>
  </grow-stack>
  <grow-stack slot="back" gap="10">
    <grow-icon name="sprout" size="24"></grow-icon>
    <strong>星空观测厅 · A 区</strong>
    <span>周六 19:30 入场</span>
  </grow-stack>
</grow-tilt-card>`,
    note: '在卡片上移动指针，触屏可横向拖动。点按、空格或回车翻面，快速连翻时从当前姿态折返。',
    guide: 'notes-11/018'
  },
  {
    id: 'sortable',
    name: '拖拽排序',
    en: 'Sortable',
    description: '拿起条目后，相邻项从落点依次让开，松手才改变顺序。',
    html: `<grow-sortable label="播放队列" style="max-width:360px">
  <grow-stack row gap="7" data-label="漫游">
    <img src="./assets/pods.webp" width="30" height="30" style="border-radius:8px;object-fit:cover" alt="">漫游
  </grow-stack>
  <grow-stack row gap="7" data-label="潮汐">
    <img src="./assets/tide.webp" width="30" height="30" style="border-radius:8px;object-fit:cover" alt="">潮汐
  </grow-stack>
  <grow-stack row gap="7" data-label="极夜">
    <img src="./assets/aurora.webp" width="30" height="30" style="border-radius:8px;object-fit:cover" alt="">极夜
  </grow-stack>
</grow-sortable>`,
    note: '拖动左侧把手，或点击右侧箭头。键盘聚焦把手，空格拿起，方向键选位置，空格放下，Esc 取消。',
    guide: 'notes-01/005'
  },
  {
    id: 'orbit',
    name: '环形画廊',
    en: 'Orbit',
    description: '沿圆弧浏览封面，用远近和清晰度说明当前选择。',
    html: `<grow-stack center gap="16" style="width:100%;max-width:440px">
  <grow-orbit label="风景画廊" mode="outside">
    <img src="./assets/aurora.webp" alt="极光">
    <img src="./assets/tide.webp" alt="潮汐">
    <img src="./assets/dune.webp" alt="沙丘">
  </grow-orbit>
  <grow-segmented label="观察位置" value="outside">
    <grow-option value="outside">环外</grow-option>
    <grow-option value="inside">环内</grow-option>
  </grow-segmented>
</grow-stack>`,
    setup: function (root) {
      const orbit = root.querySelector('grow-orbit')
      const side = root.querySelector('grow-segmented')
      side.addEventListener('change', () => {
        orbit.mode = side.value
      })
    },
    preview: `<grow-orbit label="风景画廊">
  <img src="./assets/aurora.webp" alt="极光">
  <img src="./assets/tide.webp" alt="潮汐">
  <img src="./assets/dune.webp" alt="沙丘">
</grow-orbit>`,
    note: '左右拖动、点两侧图片或按方向键。环外突出中央封面，环内让两侧靠近。价格和参数对照请保持平面。',
    guide: 'notes-20/021'
  },
  {
    id: 'book-card',
    name: '翻书卡片',
    en: 'Book Card',
    description: '悬停时沿书脊翻起封面，露出四张逐层错开的内页。',
    html: `<grow-book-card variant="linen" label="海岸手记" style="max-width:205px">
  <grow-stack gap="18">
    <grow-icon name="book" size="24"></grow-icon>
    <grow-stack gap="4">
      <strong style="font-size:22px">海岸手记</strong>
      <span>Vol. 01 · Tides</span>
    </grow-stack>
  </grow-stack>
</grow-book-card>`,
    note: '悬停或键盘聚焦预览，点按固定，再点合上。配置 href 可直接进入对应内容，手机上第一次轻点即可打开链接。',
    guide: 'notes-01/006'
  },
  {
    id: 'stream',
    name: '流式文字',
    en: 'Stream',
    description: '把突然到达的一大段文字摊开显示，支持随时停止和重新开始。',
    html: `<grow-stack gap="16" style="width:100%;max-width:360px">
  <grow-segmented label="文字效果" value="soft">
    <grow-option value="soft">柔光</grow-option>
    <grow-option value="rise">上浮</grow-option>
    <grow-option value="blur">渐清</grow-option>
  </grow-segmented>
  <grow-stream speed="22" style="min-height:7em">山谷很安静，只听见风穿过松林。</grow-stream>
  <grow-stack row gap="8">
    <grow-button data-play>播放片段</grow-button>
    <grow-button data-stop variant="secondary" disabled>停止</grow-button>
  </grow-stack>
</grow-stack>`,
    setup: function (root) {
      const stream = root.querySelector('grow-stream')
      const effect = root.querySelector('grow-segmented')
      const play = root.querySelector('[data-play]')
      const stop = root.querySelector('[data-stop]')
      let timer
      effect.addEventListener('change', () => {
        stream.effect = effect.value
      })
      function ready() {
        clearTimeout(timer)
        play.disabled = false
        stop.disabled = true
      }
      play.addEventListener('click', () => {
        const parts = [
          '山谷很安静，',
          '只听见风穿过松林。',
          '等到云雾散去，',
          '远处的雪线忽然亮了起来。',
          '天快亮了。'
        ]
        stream.reset()
        play.disabled = true
        stop.disabled = false
        function append() {
          if (!stream.isConnected) return ready()
          const part = parts.shift()
          if (part) {
            stream.write(part)
            timer = setTimeout(append, 410)
          } else stream.finish()
        }
        append()
      })
      stream.addEventListener('finish', ready)
      stream.addEventListener('cancel', ready)
      stop.addEventListener('click', () => stream.cancel())
    },
    preview: `<grow-stack gap="10"><grow-badge dot>片段</grow-badge><grow-stream>山谷很安静，只听见风穿过松林。</grow-stream></grow-stack>`,
    note: '这里用本地片段模拟网络分块。write() 始终按纯文本处理。连接结束调用 finish()，用户中止时另行终止上游请求。',
    guide: 'notes-27/030'
  },
  {
    id: 'loader',
    name: '任务状态',
    en: 'Loader',
    description: '用一条连续变化的曲线区分思考、工作、等待、完成和失败。',
    html: `<grow-stack center gap="18" style="width:100%;max-width:380px">
  <grow-loader size="42" state="thinking"></grow-loader>
  <grow-grid columns="3" gap="6" style="width:100%">
    <grow-button size="sm" data-state="thinking" aria-pressed="true">思考</grow-button>
    <grow-button size="sm" variant="secondary" data-state="working" aria-pressed="false">执行</grow-button>
    <grow-button size="sm" variant="secondary" data-state="waiting" aria-pressed="false">等待</grow-button>
    <grow-button size="sm" variant="secondary" data-state="done" aria-pressed="false">完成</grow-button>
    <grow-button size="sm" variant="secondary" data-state="error" aria-pressed="false">失败</grow-button>
    <grow-button size="sm" variant="ghost" data-motion>暂停</grow-button>
  </grow-grid>
</grow-stack>`,
    setup: function (root) {
      const loader = root.querySelector('grow-loader')
      const choices = root.querySelectorAll('[data-state]')
      const pause = root.querySelector('[data-motion]')
      for (const choice of choices)
        choice.addEventListener('click', () => {
          loader.state = choice.dataset.state
          pause.disabled = ['done', 'error'].includes(loader.state)
          for (const item of choices) {
            item.setAttribute('aria-pressed', String(item === choice))
            item.setAttribute('variant', item === choice ? 'primary' : 'secondary')
          }
        })
      pause.addEventListener('click', () => {
        loader.paused = !loader.paused
        pause.textContent = loader.paused ? '继续' : '暂停'
      })
    },
    preview: `<grow-stack row center wrap gap="14"><grow-loader size="32" paused></grow-loader><grow-loader state="done" size="32"></grow-loader></grow-stack>`,
    note: '切换状态观察曲线变化，图形不会自行宣告成功。真实任务使用实际状态驱动，完成或失败后停止运动。',
    guide: 'notes-27/031'
  }
]
