// Each setup function also appears in the copyable snippet. Keep it self-contained.
export default [
  {
    id: 'carousel',
    name: '轮播',
    en: 'Carousel',
    description: '在几张有顺序的照片之间滑动，停下来时保留当前画面。',
    html: `<grow-carousel label="自然光影" style="width:100%;max-width:380px">
  <img src="./assets/aurora.webp" alt="极光" />
  <img src="./assets/tide.webp" alt="海浪" />
  <img src="./assets/dune.webp" alt="沙丘" />
</grow-carousel>`,
    note: '左右滑动、点圆点或按方向键。默认手动切换，加 autoplay 可定时播放，用户主动翻页后暂停。',
    guide: 'notes-11/015'
  },
  {
    id: 'swipe-action',
    name: '侧滑操作',
    en: 'Swipe Action',
    description: '先露出当前行可用的操作，点按后才执行。',
    html: `<grow-swipe-action style="width:100%;max-width:360px">
  <grow-stack row gap="10">
    <grow-icon name="book"></grow-icon>
    <grow-stack gap="2">
      <strong>海边手记</strong>
      <span data-state>未收藏</span>
    </grow-stack>
  </grow-stack>
  <grow-button slot="actions" value="save">收藏</grow-button>
</grow-swipe-action>`,
    setup: function (root) {
      const row = root.querySelector('grow-swipe-action')
      const state = row.querySelector('[data-state]')
      let saved = false
      row.addEventListener('action', (event) => {
        saved = !saved
        state.textContent = saved ? '已收藏' : '未收藏'
        event.detail.item.textContent = saved ? '取消收藏' : '收藏'
      })
    },
    note: '向左滑动或点更多按钮，Esc 可以收起。即使滑到底也只展示操作，适合收藏、归档等低风险动作。',
    guide: 'notes-11/014'
  },
  {
    id: 'pull-refresh',
    name: '下拉刷新',
    en: 'Pull Refresh',
    description: '列表回到顶部后，下拉到提示位置松开，或直接点按刷新。',
    html: `<section aria-label="旅行相册" tabindex="0" style="width:100%;max-width:340px;height:176px;overflow:auto;overscroll-behavior:contain">
  <grow-pull-refresh>
    <grow-stack gap="8">
      <grow-card pad="12">相册已同步 <span data-count>0</span> 次</grow-card>
      <grow-card pad="12">海岸线 · 18 张照片</grow-card>
      <grow-card pad="12">夜空 · 12 张照片</grow-card>
    </grow-stack>
  </grow-pull-refresh>
</section>`,
    setup: function (root) {
      const refresh = root.querySelector('grow-pull-refresh')
      const count = refresh.querySelector('[data-count]')
      refresh.addEventListener('refresh', (event) => {
        const { finish, signal } = event.detail
        const timer = setTimeout(() => {
          count.textContent = String(Number(count.textContent) + 1)
          finish()
        }, 700)
        signal.addEventListener('abort', () => clearTimeout(timer), { once: true })
      })
    },
    preview: `<grow-stack center gap="8"><grow-icon name="replay" size="24"></grow-icon>下拉刷新相册</grow-stack>`,
    note: '演示使用本地计数。实际请求结束后调用 finish()。失败可传入 error，现有列表会保留。',
    guide: 'notes-11/017'
  },
  {
    id: 'sheet',
    name: '滑动面板',
    en: 'Sheet',
    description: '从底部或侧边展开一段可以随时退出的任务。',
    html: `<grow-stack row center wrap gap="8">
  <grow-button data-edge="bottom">底部面板</grow-button>
  <grow-button data-edge="right" variant="secondary">右侧抽屉</grow-button>
</grow-stack>
<grow-sheet heading="播放设置">
  <grow-stack gap="18">
    <grow-switch checked>连续播放</grow-switch>
    <grow-switch>仅在无线局域网播放</grow-switch>
    <grow-slider label="音量" value="60"></grow-slider>
  </grow-stack>
  <grow-button slot="footer">完成</grow-button>
</grow-sheet>`,
    setup: function (root) {
      const sheet = root.querySelector('grow-sheet')
      for (const trigger of root.querySelectorAll('[data-edge]')) {
        trigger.addEventListener('click', () => {
          sheet.placement = trigger.dataset.edge
          sheet.showModal()
        })
      }
      sheet.querySelector('[slot=footer]').addEventListener('click', () => sheet.close('done'))
    },
    note: '拖动把手沿打开方向的反向收起，正文仍可滚动。示例里的设置即时生效，关闭只结束查看。',
    guide: 'notes-20/026'
  },
  {
    id: 'action-sheet',
    name: '操作菜单',
    en: 'Action Sheet',
    description: '把当前对象的几个操作列在拇指容易触及的位置。',
    html: `<grow-stack center gap="10">
  <grow-button variant="secondary">
    <grow-icon name="dots"></grow-icon>相册操作
  </grow-button>
  <span role="status">旅行相册</span>
</grow-stack>
<grow-action-sheet heading="旅行相册">
  <grow-button value="save" variant="ghost">加入收藏</grow-button>
  <grow-button value="pin" variant="ghost">置顶相册</grow-button>
  <grow-button value="remove" variant="ghost" data-danger>移出收藏</grow-button>
</grow-action-sheet>`,
    setup: function (root) {
      const menu = root.querySelector('grow-action-sheet')
      const status = root.querySelector('[role=status]')
      root.querySelector('grow-button').addEventListener('click', () => menu.showModal())
      menu.addEventListener('select', (event) => {
        const results = { save: '已收藏旅行相册', pin: '旅行相册已置顶', remove: '已移出收藏' }
        status.textContent = results[event.detail.value]
      })
    },
    note: '点选一项会发出 select。取消会保留原来的选择。示例只更新当前页面，永久删除仍需独立确认。',
    guide: 'notes-01/009'
  },
  {
    id: 'tab-bar',
    name: '底部导航',
    en: 'Tab Bar',
    description: '给几个常用目的地留出稳定的位置，切换时让选中标记跟过去。',
    html: `<grow-tab-bar label="相册导航" value="photos" style="width:100%;max-width:380px">
  <grow-button value="photos" variant="ghost">
    <grow-stack center gap="4"><grow-icon name="grid" size="20"></grow-icon>照片</grow-stack>
  </grow-button>
  <grow-button value="saved" variant="ghost">
    <grow-stack center gap="4"><grow-icon name="heart" size="20"></grow-icon>收藏</grow-stack>
  </grow-button>
  <grow-button value="me" variant="ghost">
    <grow-stack center gap="4"><grow-icon name="sliders" size="20"></grow-icon>设置</grow-stack>
  </grow-button>
</grow-tab-bar>`,
    note: '方向键移动焦点，回车进入。可用带 href 的导航项，或监听 change 后更新内容。默认留在原容器内。',
    guide: 'notes-20/023'
  },
  {
    id: 'image-viewer',
    name: '大图预览',
    en: 'Image Viewer',
    description: '点开一张照片，双指缩放看细节，合上后回到原来的缩略图。',
    html: `<grow-grid columns="3" gap="6" style="width:100%;max-width:380px">
  <grow-button variant="link" aria-label="查看极光">
    <img src="./assets/aurora.webp" alt="极光" style="width:100%;aspect-ratio:1.25;object-fit:cover;border-radius:12px">
  </grow-button>
  <grow-button variant="link" aria-label="查看海浪">
    <img src="./assets/tide.webp" alt="海浪" style="width:100%;aspect-ratio:1.25;object-fit:cover;border-radius:12px">
  </grow-button>
  <grow-button variant="link" aria-label="查看沙丘">
    <img src="./assets/dune.webp" alt="沙丘" style="width:100%;aspect-ratio:1.25;object-fit:cover;border-radius:12px">
  </grow-button>
</grow-grid>
<grow-image-viewer heading="自然光影">
  <img src="./assets/aurora.webp" alt="极光">
  <img src="./assets/tide.webp" alt="海浪">
  <img src="./assets/dune.webp" alt="沙丘">
</grow-image-viewer>`,
    setup: function (root) {
      const viewer = root.querySelector('grow-image-viewer')
      root.querySelectorAll('grow-grid grow-button').forEach((item, index) => {
        item.addEventListener('click', () => viewer.showModal(index))
      })
    },
    note: '原始比例下滑动切图，放大后拖动移图。双击、双指或加减按钮缩放。Esc 关闭，焦点回到缩略图。',
    guide: 'notes-27/028'
  },
  {
    id: 'picker',
    name: '滚轮选择',
    en: 'Picker',
    description: '先滚到合适的值，确认后再修改已保存的选择。',
    html: `<grow-button variant="secondary">
  <grow-icon name="bell"></grow-icon>
  <span>提前 10 分钟</span>
  <grow-icon name="down" size="16"></grow-icon>
</grow-button>
<grow-picker heading="提前提醒" name="minutes" value="10">
  <option value="0">准时提醒</option>
  <option value="5">提前 5 分钟</option>
  <option value="10">提前 10 分钟</option>
  <option value="15">提前 15 分钟</option>
  <option value="30">提前 30 分钟</option>
  <option value="60">提前 1 小时</option>
</grow-picker>`,
    setup: function (root) {
      const picker = root.querySelector('grow-picker')
      const trigger = root.querySelector('grow-button')
      trigger.addEventListener('click', () => picker.showModal())
      picker.addEventListener('change', () => {
        const active = Array.from(picker.children).find((option) => option.value === picker.value)
        trigger.querySelector('span').textContent = active.label
      })
    },
    note: '滚动时从 draftValue 读取暂选值，确认后 value 和表单才更新。取消不会改变已选结果。',
    guide: 'notes-20/020'
  },
  {
    id: 'infinite-list',
    name: '加载更多',
    en: 'Infinite List',
    description: '保留已读内容，在列表末尾追加下一批，并给页脚留出位置。',
    html: `<section aria-label="旅行照片" tabindex="0"
  style="width:min(100%,360px);height:218px;overflow:auto;overscroll-behavior:contain;padding:4px">
  <grow-infinite-list batch-size="2" distance="48">
    <grow-card pad="12">01　湖上日出</grow-card>
    <grow-card pad="12">02　风吹麦田</grow-card>
    <grow-card pad="12">03　北地极光</grow-card>
    <grow-card pad="12">04　潮水漫过礁石</grow-card>
    <grow-card pad="12">05　沙丘的阴影</grow-card>
    <grow-card pad="12">06　山谷入夜</grow-card>
  </grow-infinite-list>
  <grow-stack gap="6" center>
    <grow-button data-footnote variant="link">拍摄说明</grow-button>
    <output hidden>拍摄于冬至前后，按时间排序。</output>
  </grow-stack>
</section>`,
    setup: function (root) {
      const list = root.querySelector('grow-infinite-list')
      const names = ['07　落雪', '08　灯塔', '09　山间雾气', '10　旧车站', '11　回程', '12　家门口']
      list.addEventListener('load', (event) => {
        for (const name of names.splice(0, 2)) {
          const row = document.createElement('grow-card')
          row.setAttribute('pad', '12')
          row.textContent = name
          list.append(row)
        }
        event.detail.finish({ done: names.length === 0 })
      })
      list.autoLimit = 2
      const footnote = root.querySelector('[data-footnote]')
      const output = root.querySelector('output')
      footnote.setAttribute('aria-expanded', 'false')
      footnote.addEventListener('click', () => {
        output.hidden = !output.hidden
        footnote.setAttribute('aria-expanded', String(!output.hidden))
        if (!output.hidden) output.scrollIntoView({ block: 'nearest' })
      })
    },
    preview: `<grow-stack center gap="8"><grow-badge dot>已浏览 2 条</grow-badge><grow-icon name="down"></grow-icon>加载下一组</grow-stack>`,
    note: '往下滚，自动追加两批后停在第 10 张。此时可以点页脚的「拍摄说明」，也可以主动加载最后两张。组件默认仅点按加载。',
    guide: 'notes-34/037'
  },
  {
    id: 'back-top',
    name: '回到顶部',
    en: 'Back Top',
    description: '在较长的阅读区内，单独回到这个区域的开头。',
    html: `<section aria-label="沿途站点" tabindex="0" style="width:100%;max-width:300px;height:178px;overflow:auto;overscroll-behavior:contain">
  <grow-stack gap="6">
    <grow-card pad="12">01　灯塔起点</grow-card>
    <grow-card pad="12">02　海边步道</grow-card>
    <grow-card pad="12">03　旧船坞</grow-card>
    <grow-card pad="12">04　日落观景台</grow-card>
    <grow-card pad="12">05　南岸车站</grow-card>
  </grow-stack>
  <grow-back-top threshold="54"></grow-back-top>
</section>`,
    setup: function (root) {
      root.querySelector('section').scrollTop = 100
    },
    note: '只滚动最近的可滚动容器。可用 target 指向指定容器的 ID，threshold 指滚过多少像素后出现。',
    guide: 'notes-27/032'
  }
]
