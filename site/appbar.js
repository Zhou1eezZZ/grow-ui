export default [
  {
    id: 'nav-bar',
    name: '顶部导航栏',
    en: 'Nav bar',
    description: '两侧操作宽度不同时，标题也能保持在屏幕中心。',
    html: `<grow-stack gap="12" style="width:min(100%,360px)">
  <grow-nav-bar back heading="我的歌单">
    <grow-button slot="end" variant="ghost" size="sm">编辑</grow-button>
  </grow-nav-bar>
  <output>点编辑或返回试试</output>
</grow-stack>`,
    setup: function (root) {
      const bar = root.querySelector('grow-nav-bar')
      const action = bar.querySelector('[slot=end]')
      const note = root.querySelector('output')
      function update(screen) {
        bar.heading = ['音乐库', '我的歌单', '编辑歌单'][screen]
        bar.disabled = screen === 0
        action.textContent = ['进入歌单', '编辑', '完成'][screen]
        note.textContent = ['已回到音乐库', '正在查看歌单', '正在编辑，点返回可取消'][screen]
        action.onclick = () => update(screen === 1 ? 2 : 1)
        bar.dataset.screen = String(screen)
      }
      update(1)
      bar.addEventListener('back', () => update(Number(bar.dataset.screen) - 1))
    },
    note: '返回事件只改变示例里的页面状态。正式应用可绑定自己的路由。左右操作放入 start 和 end 插槽，页面贴顶时可以加 safe。',
    guide: 'notes-20/023'
  },
  {
    id: 'fab',
    name: '悬浮操作按钮',
    en: 'Floating action button',
    description: '将几种相关的新建操作收在一个入口里，按需展开。',
    html: `<grow-card soft pad="12" style="width:min(100%,310px)">
  <grow-stack gap="6">
    <output>下一条想记录什么？</output>
    <grow-fab inline label="新建记录"
      actions='[{"value":"text","label":"写笔记","icon":"edit"},{"value":"photo","label":"添加照片","icon":"photo"},{"value":"scan","label":"扫描文档","icon":"scan"}]'>
    </grow-fab>
  </grow-stack>
</grow-card>`,
    setup: function (root) {
      root.querySelector('grow-fab').addEventListener('action', (event) => {
        root.querySelector('output').textContent = '已选择 · ' + event.detail.label
      })
    },
    note: '示例用 inline 把展开区域留在卡片内。长列表里放在最后一个子项，默认会贴住滚动容器底部，并为最后一行保留空间。按 Esc 可收起。',
    guide: 'notes-27/027'
  },
  {
    id: 'share-sheet',
    name: '分享面板',
    en: 'Share sheet',
    description: '把当前内容和可用操作放在同一张底部面板里。',
    html: `<grow-stack center gap="12">
  <grow-button variant="secondary">
    <grow-icon name="diagonal" size="17"></grow-icon>分享预览
  </grow-button>
  <output>仅在本页预览</output>
</grow-stack>
<grow-share-sheet heading="分享歌单"
  actions='[{"value":"link","label":"复制链接","icon":"link"},{"value":"poster","label":"生成海报","icon":"photo"},{"value":"save","label":"保存书签","icon":"save"}]'>
  山间清晨 · 12 首歌曲
</grow-share-sheet>`,
    setup: function (root) {
      const sheet = root.querySelector('grow-share-sheet')
      root.querySelector('grow-button').addEventListener('click', () => sheet.showModal())
      sheet.addEventListener('action', (event) => {
        root.querySelector('output').textContent = '本地预览 · ' + event.detail.label
      })
    },
    note: '点选只更新页面上的文字。组件不调用系统分享，也不会发送内容或写入剪贴板。所有操作及其后续处理都由应用提供。',
    guide: 'notes-01/009'
  },
  {
    id: 'keypad',
    name: '数字键盘',
    en: 'Keypad',
    description: '为金额和件数保留清晰的数字区、退格键和完成动作。',
    html: `<grow-stack gap="4" style="width:min(100%,320px)">
  <grow-keypad label="随手记账" prefix="¥" value="28.50" required
    min="0.01" max="500" precision="2" done-label="记下" hint="每笔最多 500 元">
  </grow-keypad>
  <output>仅记录本次演示</output>
</grow-stack>`,
    setup: function (root) {
      root.querySelector('grow-keypad').addEventListener('done', (event) => {
        root.querySelector('output').textContent = '本地记录 · ¥' + event.detail.value
      })
    },
    note: '点按数字，也能在数值框用实体键盘输入。按退格删除一位，按 Esc 撤回未确认的编辑。数量可将 precision 设为 0。',
    guide: 'notes-20/023'
  }
]
