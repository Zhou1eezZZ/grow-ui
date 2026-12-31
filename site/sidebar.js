export default [
  {
    id: 'sidebar',
    name: '响应式侧栏',
    en: 'Sidebar',
    keywords: '侧边栏 菜单 抽屉 图标栏 详情 双栏 三栏 折叠',
    description: '把导航放在内容旁边、上方或下方。打开详情时先让出空间，关上后记得你原来的选择。',
    html: `<grow-stack gap="14" style="width:100%;max-width:860px">
  <grow-stack row wrap spread gap="8">
    <grow-segmented label="侧栏层级" value="divided">
      <grow-option value="divided">分割</grow-option>
      <grow-option value="floating">悬浮</grow-option>
      <grow-option value="inset">内嵌</grow-option>
      <grow-option value="mobile">手机</grow-option>
    </grow-segmented>
    <grow-switch data-full-menu>全屏菜单</grow-switch>
  </grow-stack>
  <grow-sidebar label="光影相册" detail-label="照片信息" value="north"
    min-main="252" breakpoint="480" style="height:348px;border:1px solid var(--grow-line);border-radius:18px"
    items='[{"value":"north","label":"极夜","icon":"moon","group":"自然影集"},{"value":"ocean","label":"海岸","icon":"motion","group":"自然影集"},{"value":"dune","label":"沙丘","icon":"sun","group":"自然影集"}]'>
    <div style="height:100%;position:relative;border-radius:12px;overflow:hidden;background:#102238">
      <img src="./assets/aurora.webp" alt="山谷上方的极光" style="width:100%;height:100%;object-fit:cover;display:block">
      <grow-button data-info size="sm" variant="secondary" style="position:absolute;inset-inline-end:14px;bottom:14px">
        <grow-icon name="layers" size="16"></grow-icon>照片信息
      </grow-button>
    </div>
    <grow-stack slot="detail" gap="14">
      <grow-badge>拍摄手记</grow-badge>
      <strong data-caption>山谷上方的极光</strong>
      <span data-story>把三脚架立在背风处，等绿色的光带从山脊后面升起来。</span>
      <grow-divider decorative></grow-divider>
      <span data-exposure>24 mm · f/2.8 · 4 s</span>
    </grow-stack>
  </grow-sidebar>
  <output class="status" aria-live="polite">在相册中选一张照片，打开信息查看详情。</output>
</grow-stack>`,
    preview: `<grow-stack row center gap="12" style="width:min(100%,242px)">
  <grow-stack center gap="12"><grow-icon name="moon" size="17"></grow-icon><grow-icon name="motion" size="17"></grow-icon><grow-icon name="sun" size="17"></grow-icon></grow-stack>
  <img src="./assets/aurora.webp" alt="极光相册" style="object-fit:cover;width:72%;height:114px;border-radius:10px">
</grow-stack>`,
    setup: function (root) {
      const panel = root.querySelector('grow-sidebar')
      const preference = 'grow-ui:example:sidebar:collapsed'
      try {
        panel.collapsed = sessionStorage.getItem(preference) === 'true'
      } catch {
        /* Storage is optional in embedded examples. */
      }
      const mode = root.querySelector('grow-segmented')
      const full = root.querySelector('[data-full-menu]')
      const info = root.querySelector('[data-info]')
      const picture = root.querySelector('img')
      const output = root.querySelector('output')
      const photos = [
        [
          'north',
          './assets/aurora.webp',
          '山谷上方的极光',
          '把三脚架立在背风处，等绿色的光带从山脊后面升起来。',
          '24 mm · f/2.8 · 4 s'
        ],
        [
          'ocean',
          './assets/tide.webp',
          '海岸的浪花',
          '从高处向下看，等潮水为岸边描出一圈白线。',
          '35 mm · f/5.6 · 1/800 s'
        ],
        [
          'dune',
          './assets/dune.webp',
          '起伏的沙丘',
          '天色将晚，光线从斜侧方落下来，沙脊的轮廓变得清晰。',
          '70 mm · f/8 · 1/250 s'
        ]
      ]
      function update() {
        const photo = photos.find((row) => row[0] === panel.value)
        if (!photo) return
        picture.src = photo[1] || picture.src
        picture.alt = photo[2] || ''
        root.querySelector('[data-caption]').textContent = photo[2] || ''
        root.querySelector('[data-story]').textContent = photo[3] || ''
        root.querySelector('[data-exposure]').textContent = photo[4] || ''
        info.setAttribute('aria-expanded', String(panel.detailOpen))
        output.textContent = photo[2] + (panel.detailOpen ? ' · 正在查看照片信息' : ' · 可打开照片信息')
      }
      function preview() {
        const phone = mode.value === 'mobile'
        panel.style.width = phone ? 'min(100%,360px)' : '100%'
        panel.style.marginInline = 'auto'
        if (mode.value === 'divided' || mode.value === 'floating' || mode.value === 'inset')
          panel.variant = mode.value
      }
      full.addEventListener('change', () => {
        panel.menu = full.checked ? 'full' : 'drawer'
        if (!panel.narrow) {
          mode.value = 'mobile'
          preview()
        }
        output.textContent = panel.menu === 'full' ? '窄屏时使用全屏导航。' : '窄屏时使用抽屉导航。'
      })
      mode.addEventListener('change', preview)
      info.addEventListener('click', () => {
        panel.detailOpen = !panel.detailOpen
        update()
      })
      panel.addEventListener('change', update)
      panel.addEventListener('detail-close', update)
      panel.addEventListener('collapse', () => {
        try {
          sessionStorage.setItem(preference, String(panel.collapsed))
        } catch {
          /* Keep the live choice. */
        }
        output.textContent = panel.collapsed ? '已手动折叠，关闭详情后保持折叠。' : '已手动展开。'
      })
      update()
    },
    note: '试试折叠后再打开照片信息。空间够时并排显示，空间不足时先收拢目录，再将详情移入侧面浮层。点「手机」可预览窄屏，打开菜单后对比抽屉和全屏。',
    guide: 'notes-34/036'
  }
]
