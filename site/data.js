export default [
  {
    id: 'table',
    name: '数据表',
    en: 'Table',
    description: '逐行对照多列信息，按标题排序，勾选要一起处理的记录。',
    html: `<grow-stack gap="12" style="width: min(100%, 520px)">
  <grow-table label="本月收听" selectable
    columns='[{"key":"name","label":"节目","sortable":true},{"key":"count","label":"播放次数","type":"number","sortable":true},{"key":"time","label":"时长"}]'
    rows='[{"id":"a","name":"海风电台","count":18,"time":"32 分钟"},{"id":"b","name":"山间日记","count":7,"time":"48 分钟"},{"id":"c","name":"城市漫步","count":12,"time":"26 分钟"}]'>
  </grow-table>
  <output>尚未选择节目</output>
</grow-stack>`,
    preview: `<grow-table label="本月收听"
  columns='[{"key":"name","label":"节目"},{"key":"count","label":"播放","type":"number","sortable":true}]'
  rows='[{"name":"海风电台","count":18},{"name":"山间日记","count":7}]'></grow-table>`,
    setup: function (root) {
      const table = root.querySelector('grow-table')
      const count = root.querySelector('output')
      table.addEventListener('change', (event) => {
        const size = event.detail.selectedKeys.length
        count.textContent = size ? '已选择 ' + size + ' 个节目' : '尚未选择节目'
      })
    },
    note: '点播放次数切换升序、降序和原顺序。表头勾选仅作用于当前可选记录。每条记录都需要稳定且唯一的 ID。',
    guide: 'notes-34/037'
  },
  {
    id: 'descriptions',
    name: '属性列表',
    en: 'Descriptions',
    description: '将同一对象的标签和值放在一起，窄屏时自动减少列数。',
    html: `<grow-descriptions label="相机参数" columns="2" divided
  items='[{"label":"焦距","value":"35 mm"},{"label":"光圈","value":"f/2.8"},{"label":"快门","value":"1/250 s"},{"label":"感光度","value":"ISO 200"},{"label":"拍摄地点","value":"海边栈道，靠近灯塔","span":2}]'>
</grow-descriptions>`,
    preview: `<grow-descriptions label="相机参数"
  items='[{"label":"焦距","value":"35 mm"},{"label":"光圈","value":"f/2.8"}]'></grow-descriptions>`,
    note: 'columns 表示列数上限，长文本用 span 合并相邻列。多条同结构记录需要逐项比较时更适合数据表。',
    guide: 'notes-27/033'
  },
  {
    id: 'timeline',
    name: '时间线',
    en: 'Timeline',
    description: '把创作、活动或版本记录串成一条可回看的时间线。',
    html: `<grow-stack gap="16" style="width:min(100%,390px)">
  <grow-timeline label="摄影手记" current="2"
    items='[{"title":"到达灯塔","time":"05:30","description":"雾还没有散。"},{"title":"第一束光","time":"06:12","description":"拍下海面变亮的瞬间。"},{"title":"沿岸返回","time":"08:20"}]'>
  </grow-timeline>
  <grow-button data-reverse variant="secondary">最近的在前</grow-button>
</grow-stack>`,
    preview: `<grow-timeline label="摄影手记" current="2"
  items='[{"title":"到达灯塔","time":"05:30"},{"title":"第一束光","time":"06:12"},{"title":"沿岸返回","time":"08:20"}]'></grow-timeline>`,
    setup: function (root) {
      const timeline = root.querySelector('grow-timeline')
      const reverse = root.querySelector('[data-reverse]')
      reverse.addEventListener('click', () => {
        timeline.reverse = !timeline.reverse
        reverse.textContent = timeline.reverse ? '最早的在前' : '最近的在前'
      })
    },
    note: '按原始时间顺序传入 items。反转显示顺序后，current 仍指向同一条记录。',
    guide: 'notes-11/015'
  },
  {
    id: 'statistic',
    name: '统计指标',
    en: 'Statistic',
    description: '显示一个关键数值，并交代单位、比较周期和变化方向。',
    html: `<grow-statistic label="本周收听" value="1248" unit="分钟"
  compare-label="较上周" change="18.6"></grow-statistic>`,
    note: 'change 填写百分数，例如 18.6 表示上升 18.6%。耗时等数值下降才有利的指标，使用 inverse 调整颜色。',
    guide: 'notes-34/035'
  },
  {
    id: 'waterfall',
    name: '瀑布流',
    en: 'Waterfall',
    description: '保持不同画幅，将后来的照片放到当前最短的一列。',
    html: `<grow-waterfall label="自然摄影" columns="2" min-width="98" gap="8" style="width:min(100%,440px)">
  <img src="./assets/aurora.webp" alt="极光与山峰" style="aspect-ratio:4/5">
  <img src="./assets/tide.webp" alt="翻涌的海浪" style="aspect-ratio:16/9">
  <img src="./assets/dune.webp" alt="日落时的沙丘" style="aspect-ratio:16/9">
</grow-waterfall>`,
    note: '给图片声明宽高比预留位置。网格只负责排布，翻页、追加和保留滚动位置仍由页面管理。',
    guide: 'notes-34/037'
  },
  {
    id: 'highlight',
    name: '关键词高亮',
    en: 'Highlight',
    description: '在保留原文的同时标出多个搜索词，不会把符号当成正则表达式。',
    html: `<grow-stack gap="12" style="width:min(100%,420px)">
  <grow-input label="查找文字" value="晨光,海风" hint="用逗号分隔多个词"></grow-input>
  <grow-highlight keywords="晨光,海风">晨光慢慢照亮整座小镇，海风吹动了旅店门前的旗子。</grow-highlight>
  <output>找到 2 处</output>
</grow-stack>`,
    preview: '<grow-highlight keywords="晨光,海风">晨光照亮小镇，海风吹动了旅店门前的旗子。</grow-highlight>',
    setup: function (root) {
      const input = root.querySelector('grow-input')
      const match = root.querySelector('grow-highlight')
      const result = root.querySelector('output')
      input.addEventListener('input', () => {
        match.keywords = input.value
        result.textContent = '找到 ' + match.count + ' 处'
      })
    },
    note: '关键词可写逗号分隔的字符串或字符串数组。重叠时同一起点优先标记较长的词，清空后恢复原文。',
    guide: 'notes-01/008'
  }
]
