export default [
  {
    id: 'scroll-area',
    name: '滚动区域',
    en: 'Scroll Area',
    description: '在原生滚动区域里浏览长内容，也可以按段落标记跳转。',
    html: `<grow-scroll-area label="海岛手记" height="208" style="width:min(100%,400px)">
  <section data-marker="日出">
    <strong>05:40 · 早班船</strong>
    <p>渡轮刚刚靠岸。防波堤背后露出一道浅金色，清晨的街道上只有送面包的单车。</p>
    <p>顺着长堤向北走，潮水把一排细碎的贝壳留在了岸边。</p>
  </section>
  <section data-marker="午后">
    <strong>13:20 · 树下的长椅</strong>
    <p>我们沿着坡路回到镇上，在老榕树下歇脚。风从树冠穿过，石板路上映着一片片光斑。</p>
    <p>隔壁的邮局刚刚开门，我挑了两张灯塔的明信片。</p>
  </section>
  <section data-marker="黄昏">
    <strong>18:10 · 灯塔</strong>
    <p>日落之前，我们爬上了灯塔。山脊的影子一直落到海面，远处的渔船开始亮灯。</p>
    <p>回程的船还有半个小时。我收起相机，坐在码头，听潮水一遍一遍拍在木桩上。</p>
  </section>
</grow-scroll-area>`,
    preview: `<grow-scroll-area label="旅行手记" height="120">
  <section data-marker="海边"><strong>海边的清晨</strong><p>天刚亮，第一班渡轮就靠岸了。沿着堤岸往前走，脚下是细细的白沙。</p></section>
  <section data-marker="灯塔"><strong>黄昏的灯塔</strong><p>日落之后，远处的渔船开始亮灯。我们在码头听了一会儿潮声。</p></section>
</grow-scroll-area>`,
    note: '用 data-marker 给段落命名。细滑块支持拖拽，也可直接点段落按钮。触屏和强制颜色模式保留系统滚动条。',
    guide: 'notes-27/032'
  },
  {
    id: 'index-list',
    name: '索引列表',
    en: 'Index List',
    description: '按分组定位城市、联系人或品牌，选中前可以先用方向键浏览。',
    html: `<grow-stack gap="12" style="width:min(100%,400px)">
  <grow-index-list label="选择城市" value="北京" height="258"
    groups='[{"label":"A","items":["安庆","安顺","鞍山"]},{"label":"B","items":["北京","北海","保定"]},{"label":"C","items":["成都","长沙","重庆"]},{"label":"H","items":["杭州","合肥","海口"]},{"label":"S","items":["上海","深圳","苏州"]},{"label":"X","items":["厦门","西安","西宁"]}]'>
  </grow-index-list>
  <output>已选择北京</output>
</grow-stack>`,
    preview: `<grow-index-list label="选择城市" height="158" value="安庆"
  groups='[{"label":"A","items":["安庆","安顺","鞍山"]},{"label":"B","items":["北京","保定","北海"]},{"label":"C","items":["成都","重庆","长沙"]}]'></grow-index-list>`,
    setup: function (root) {
      const cities = root.querySelector('grow-index-list')
      const result = root.querySelector('output')
      cities.addEventListener('change', (event) => {
        result.textContent = '已选择' + event.detail.label
      })
    },
    note: '侧栏只切换分组。点击条目或按回车、空格提交选择。分组顺序由应用决定。',
    guide: 'notes-27/032'
  },
  {
    id: 'virtual-list',
    name: '虚拟列表',
    en: 'Virtual List',
    description: '浏览一万条定高记录，页面只保留当前视口及附近的少量行。',
    html: `<grow-stack gap="12" style="width:min(100%,420px)">
  <grow-virtual-list label="一万首曲目" height="260" row-height="52" overscan="4" jump></grow-virtual-list>
  <output>输入序号跳转，或按 End 查看最后一首。</output>
</grow-stack>`,
    setup: function (root) {
      const list = root.querySelector('grow-virtual-list')
      const output = root.querySelector('output')
      const tracks = ['蓝色时刻', '停泊', '岛屿来信', '林间小路', '纸飞机', '远山']
      list.items = Array.from({ length: 10000 }, (_, i) => ({
        value: 'track-' + (i + 1),
        label: tracks[i % tracks.length] + ' · ' + (i + 1),
        description: '现场录音 ' + (Math.floor(i / 12) + 1)
      }))
      list.addEventListener('change', (event) => {
        output.textContent = '已选择 ' + event.detail.label
      })
    },
    preview: `<grow-virtual-list height="132" row-height="44" label="曲目"
  items='["蓝色时刻","停泊","岛屿来信","林间小路","纸飞机","远山","沿河散步","湖畔"]'></grow-virtual-list>`,
    note: '只适用于定高内容。索引从 0 开始，调用 scrollToIndex(9999) 查看最后一项。jump 为键盘和点按提供直接定位入口。',
    guide: 'notes-34/037'
  }
]
