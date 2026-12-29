const places = [
  {
    label: '浙江省',
    value: 'zj',
    children: [
      {
        label: '杭州市',
        value: 'hz',
        children: [
          { label: '西湖区', value: 'xihu' },
          { label: '拱墅区', value: 'gongshu' },
          { label: '上城区', value: 'shangcheng' },
          { label: '滨江区', value: 'binjiang' }
        ]
      },
      {
        label: '宁波市',
        value: 'nb',
        children: [
          { label: '海曙区', value: 'haishu' },
          { label: '鄞州区', value: 'yinzhou' }
        ]
      },
      {
        label: '温州市',
        value: 'wz',
        children: [
          { label: '鹿城区', value: 'lucheng' },
          { label: '龙湾区', value: 'longwan' }
        ]
      }
    ]
  },
  {
    label: '江苏省',
    value: 'js',
    children: [
      {
        label: '南京市',
        value: 'nj',
        children: [
          { label: '玄武区', value: 'xuanwu' },
          { label: '鼓楼区', value: 'gulou' }
        ]
      },
      {
        label: '苏州市',
        value: 'sz',
        children: [
          { label: '姑苏区', value: 'gusu' },
          { label: '吴中区', value: 'wuzhong' },
          { label: '相城区', value: 'xiangcheng', disabled: true }
        ]
      },
      {
        label: '无锡市',
        value: 'wx',
        children: [
          { label: '梁溪区', value: 'liangxi' },
          { label: '滨湖区', value: 'binhu' }
        ]
      }
    ]
  },
  {
    label: '四川省',
    value: 'sc',
    children: [
      {
        label: '成都市',
        value: 'cd',
        children: [
          { label: '锦江区', value: 'jinjiang' },
          { label: '青羊区', value: 'qingyang' },
          { label: '武侯区', value: 'wuhou' }
        ]
      },
      {
        label: '绵阳市',
        value: 'my',
        children: [
          { label: '涪城区', value: 'fucheng' },
          { label: '游仙区', value: 'youxian' }
        ]
      }
    ]
  },
  {
    label: '广东省',
    value: 'gd',
    children: [
      {
        label: '广州市',
        value: 'gz',
        children: [
          { label: '天河区', value: 'tianhe' },
          { label: '越秀区', value: 'yuexiu' }
        ]
      },
      {
        label: '深圳市',
        value: 'sz-gd',
        children: [
          { label: '福田区', value: 'futian' },
          { label: '南山区', value: 'nanshan' }
        ]
      }
    ]
  }
]
export const destinations = places
const menuOptions = [
  {
    label: '灵感收藏',
    value: 'ideas',
    children: ['界面设计', '交互手感', '声音设计', '网页排版', '色彩搭配']
  },
  { label: '旅行相簿', value: 'travel', children: ['雪山', '海边', '沙丘'] },
  { label: '周末计划', value: 'weekend', children: ['想去的展', '音乐现场', '骑行路线', '咖啡店'] },
  { label: '稍后再读', value: 'later' }
]
const compactPlaces =
  '[\n' +
  places
    .map(
      (p) =>
        '      ' +
        JSON.stringify({ label: p.label, value: p.value }).slice(0, -1) +
        ',"children":[\n' +
        p.children.map((city) => '        ' + JSON.stringify(city)).join(',\n') +
        '\n      ]}'
    )
    .join(',\n') +
  '\n    ]'
export default [
  {
    id: 'cascader',
    name: '级联选择器',
    keywords: '地址 省市区 地区 多级 联动 树形 安全三角',
    en: 'Cascader',
    description: '选择收货地区、商品分类或文件路径。经过其他行时，已展开的分支会等你走到子菜单。',
    preview: `<grow-cascader label="配送地区" clearable searchable placeholder="选择省 / 市 / 区" options='${JSON.stringify(places)}'></grow-cascader>`,
    html: `<grow-stack gap="16" style="width:min(100%,360px)">
  <grow-cascader label="配送地区" name="area" searchable clearable
    placeholder="选择省 / 市 / 区" options='${compactPlaces}'></grow-cascader>
  <grow-switch checked>显示斜移保护区</grow-switch>
  <output aria-live="polite">还未选择地区</output>
</grow-stack>`,
    setup: function (root) {
      const field = root.querySelector('grow-cascader')
      const toggle = root.querySelector('grow-switch')
      const out = root.querySelector('output')
      field.toggleAttribute('show-aim', toggle.checked)
      toggle.onchange = () => field.toggleAttribute('show-aim', toggle.checked)
      field.addEventListener('change', (event) => {
        out.textContent = event.detail.path.length ? '已选择 ' + field.labels.join(' · ') : '还未选择地区'
      })
    },
    note: '在桌面依次移到「浙江省」「杭州市」，再斜着移向「滨江区」。保护区只在靠近下一列时显示。手机点按进入下一层，选到区才提交。这里使用的是示例数据。',
    guide: 'notes-01/002'
  },
  {
    id: 'menu',
    name: '级联菜单',
    en: 'Menu',
    description: '把低频操作收进多级菜单，选中后执行对应动作，触发按钮保持原名。',
    html: `<grow-stack center gap="12">
  <grow-menu label="移到收藏夹" show-aim options='${JSON.stringify(menuOptions)}'></grow-menu>
  <output aria-live="polite">选择要移入的分组</output>
</grow-stack>`,
    setup: function (root) {
      const menu = root.querySelector('grow-menu')
      menu.addEventListener('select', (e) => {
        root.querySelector('output').textContent = '移到 ' + e.detail.labels.join(' / ')
      })
    },
    note: '点击或使用上下键打开。右键进入下一级，左键返回，Esc 离开。设置 hover 后也能悬停打开。',
    guide: 'notes-01/002'
  },
  {
    id: 'select',
    name: '下拉选择',
    en: 'Select',
    description: '长列表可以搜索。多选项即时回显，并随同一字段名提交。',
    html: `<grow-select name="styles" label="喜欢的音乐" multiple searchable clearable
  placeholder="选择音乐风格" value='["jazz"]'>
  <option value="electronic">电子</option>
  <option value="jazz">爵士</option>
  <option value="classical">古典</option>
  <option value="ambient">氛围</option>
  <option value="folk">民谣</option>
  <option disabled value="rock">摇滚 · 暂无内容</option>
</grow-select>`,
    note: '试试输入「古典」或英文代号。去掉 multiple 即为单选。选择值用 values 读取，单选也可直接读 value。',
    guide: 'notes-20/020'
  }
]
