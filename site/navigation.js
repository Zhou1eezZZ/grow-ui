export default [
  {
    id: 'tabs',
    name: '标签页',
    en: 'Tabs',
    description: '在同一区域切换相关内容，保留每一页里已经填写的内容。',
    html: `<grow-tabs label="书架" value="reading" style="width: min(100%, 420px)">
  <grow-tab label="在读" value="reading">《草木记》 · 第 8 章</grow-tab>
  <grow-tab label="想读" value="later">《地球的年轮》 · 尚未开始</grow-tab>
  <grow-tab label="读完" value="done">《林间小路》 · 已读完</grow-tab>
</grow-tabs>`,
    note: '每个 grow-tab 同时提供标题和对应内容。方向键切换标签，设置 manual 后按回车或空格确认。',
    guide: 'notes-11/015'
  },
  {
    id: 'accordion',
    name: '折叠面板',
    en: 'Accordion',
    description: '把一组问答按标题收起，也可以只放一个独立的展开项。',
    html: `<grow-accordion label="相册帮助" style="width: min(100%, 420px)">
  <grow-disclosure label="如何收藏相片？" open>在相片右下方点爱心，再点一次取消收藏。</grow-disclosure>
  <grow-disclosure label="收藏后去哪里找？">在「我的相册」中打开「收藏」。</grow-disclosure>
</grow-accordion>`,
    note: '默认每次展开一项。要并排核对多段说明时加 multiple。费用和限制等关键信息请保持可见。',
    guide: 'notes-34/037'
  },
  {
    id: 'breadcrumb',
    name: '面包屑',
    en: 'Breadcrumb',
    description: '显示当前页面的路径，让用户直接回到任意上级。',
    html: `<grow-breadcrumb label="浏览路径">
  <grow-button variant="link" href="#home">首页</grow-button>
  <grow-button variant="link" href="#components">组件</grow-button>
  <span>面包屑</span>
</grow-breadcrumb>`,
    note: '从上级到当前页依次放入链接和文字。最后一项自动标记为当前页。示例中的链接使用官网路由，嵌入项目时换成自己的路径。',
    guide: 'notes-01/008'
  },
  {
    id: 'pagination',
    name: '分页',
    en: 'Pagination',
    description: '逐页核对长列表，保留当前范围、总数和跳页入口。',
    html: `<grow-stack gap="12" style="width: min(100%, 560px)">
  <grow-stack role="list" aria-label="旅行底片" tabindex="0" gap="8"
    style="height:172px;overflow:auto;overscroll-behavior:contain;padding:6px"></grow-stack>
  <grow-pagination page="1" page-size="25" total="238" label="底片分页"></grow-pagination>
</grow-stack>`,
    preview: '<grow-pagination page="2" page-size="10" total="96" label="相册分页"></grow-pagination>',
    setup: function (root) {
      const pager = root.querySelector('grow-pagination')
      const list = root.querySelector('[role=list]')
      function render() {
        const rows = []
        for (let i = pager.from ?? 1; i <= (pager.to ?? 0); i++) {
          const row = document.createElement('span')
          row.setAttribute('role', 'listitem')
          row.textContent =
            '底片 ' + String(i).padStart(3, '0') + ' · ' + ['湖畔', '巷口', '山顶'][(i - 1) % 3]
          rows.push(row)
        }
        list.replaceChildren(...rows)
        list.scrollTop = 0
      }
      pager.addEventListener('change', render)
      render()
    },
    note: '在小窗内滚动底片，页码栏留在下方。每页 25 张，翻页后从首行开始。整页长表可以把分页器放在最后一行之后。',
    guide: 'notes-34/037'
  },
  {
    id: 'steps',
    name: '步骤条',
    en: 'Steps',
    description: '让用户知道当前步骤、已经完成的部分和下一步的位置。',
    html: `<grow-stack gap="16" style="width: min(100%, 400px)">
  <grow-steps current="2" label="制作图集">
    <span>选图</span><span>排版</span><span>预览</span>
  </grow-steps>
  <grow-stack data-step-controls row center gap="8">
    <grow-button variant="secondary">上一步</grow-button>
    <grow-button>下一步</grow-button>
  </grow-stack>
</grow-stack>`,
    preview:
      '<grow-steps current="2" label="制作图集"><span>选图</span><span>排版</span><span>预览</span></grow-steps>',
    setup: function (root) {
      const steps = root.querySelector('grow-steps')
      const [prev, next] = root.querySelectorAll('[data-step-controls] grow-button')
      function go(delta) {
        steps.current += delta
        prev.disabled = steps.current === 1
        next.disabled = steps.current === steps.childElementCount
      }
      prev.addEventListener('click', () => go(-1))
      next.addEventListener('click', () => go(1))
    },
    note: 'current 使用从 1 开始的步骤编号。竖排用 vertical，当前步骤需要修复时用 error，全部结束后用 complete。',
    guide: 'notes-27/031'
  },
  {
    id: 'tree',
    name: '树形目录',
    en: 'Tree',
    description: '逐层浏览有父子关系的目录，展开分支与选中项目可以分开操作。',
    html: `<grow-tree label="我的相册" value="旅行" style="width: min(100%, 360px)"
  items='[{"value":"相册","expanded":true,"children":[{"value":"旅行"},{"value":"家人"}]},{"value":"收藏"}]'>
</grow-tree>
<output>已选择旅行</output>`,
    preview: `<grow-tree label="我的相册" value="旅行"
  items='[{"value":"相册","expanded":true,"children":[{"value":"旅行"},{"value":"家人"}]}]'></grow-tree>`,
    setup: function (root) {
      const tree = root.querySelector('grow-tree')
      const status = root.querySelector('output')
      tree.addEventListener('change', () => {
        status.textContent = '已选择' + tree.value
      })
    },
    note: '点箭头切换展开，点文字提交选择。较大的数据集建议直接给 items 属性赋数组。所有节点的 value 都应唯一。',
    guide: 'notes-34/036'
  },
  {
    id: 'divider',
    name: '分隔线',
    en: 'Divider',
    description: '在同一容器内轻量分组，可以穿插一段简短文字。',
    html: `<grow-stack gap="12" style="width: min(100%, 360px)">
  <grow-divider>最近浏览</grow-divider>
  <grow-stack row center gap="16">
    <span>湖泊</span>
    <grow-divider vertical decorative></grow-divider>
    <span>森林</span>
  </grow-stack>
</grow-stack>`,
    note: '横向分隔可带简短标题，行内用 vertical。纯装饰的线条加 decorative，减少读屏噪声。',
    guide: 'notes-27/033'
  }
]
