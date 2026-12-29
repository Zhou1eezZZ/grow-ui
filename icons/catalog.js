import { readdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import core from './core.js'
import more from './more.js'
import labels from './labels.js'

// This file and the search dictionary are build inputs, never runtime dependencies.
export const sections = {
  basic: '常用操作',
  ui: '界面',
  shopping: '购物与支付',
  product: '订单与服务',
  social: '社交',
  access: '账户与通信',
  media: '影音',
  creative: '创作',
  workspace: '编辑与视图',
  travel: '出行',
  food: '餐饮',
  home: '居家',
  fitness: '运动与健康',
  lifestyle: '生活娱乐',
  animals: '动物',
  weather: '自然与天气',
  devices: '数码设备',
  tools: '工具',
  ai: '智能与科技'
}
const topics = {
  basic:
    'search arrow plus close check back menu copy download minus dots diagonal chevron down replay pointer bell toggle sliders home grid edit trash calendar clock eye eye-off lock unlock shield key',
  social:
    'heart chat share send people person add-user bookmark thumb-up smile wow flag star fire ribbon flower',
  media: 'play pause volume photo camera music headphones mic mute video',
  creative: 'layers crop',
  travel: 'pin compass planet',
  weather: 'sun moon',
  shopping: 'cart bag gift wallet ticket receipt truck box scan support medal',
  devices: 'system',
  ai: 'spark cube motion terminal code bolt sprout',
  tools: 'book'
}
const tags = {
  search: 'find magnify zoom 搜寻 放大镜',
  arrow: 'right forward next 箭头',
  diagonal: 'open new 外链 箭头',
  plus: 'new add plus 新建 加号',
  minus: 'subtract minus remove 减号',
  close: 'x clear delete dismiss 清空 删除 叉',
  check: 'ok done confirm success 成功 对勾',
  bell: 'ring notifications alarm 提醒',
  heart: 'like favorite love 点赞 心形',
  star: 'favorite rating',
  person: 'user profile account 我的 头像 登录',
  people: 'users group',
  cart: 'shopping basket 购物',
  pin: 'location gps',
  home: 'house dashboard 主页 首页',
  copy: 'clipboard duplicate',
  spark: 'ai magic sparkle 智能',
  menu: 'hamburger list 导航',
  chat: 'message comment bubble 对话',
  book: 'read',
  photo: 'image picture gallery 照片',
  gift: 'present',
  calendar: 'date 日期选择',
  clock: 'time',
  trash: 'delete bin 清除',
  back: 'left return previous 箭头',
  bag: 'shopping',
  replay: 'refresh reload 重新加载',
  moon: 'dark night',
  sun: 'light day',
  toggle: 'switch',
  'eye-off': 'hide password 密码',
  eye: 'show visibility preview 密码',
  down: 'chevron down 箭头',
  chevron: 'right 箭头'
}

export async function collect() {
  const items = []
  for (const [category, names] of Object.entries(topics)) {
    for (const name of names.split(' ')) {
      const [label, ...words] = labels[name].split(' ')
      items.push({
        name,
        label,
        keywords: words
          .concat(tags[name] ?? '')
          .join(' ')
          .trim(),
        category,
        paths: core[name] || more[name]
      })
    }
  }
  assert.deepEqual(new Set(items.map((i) => i.name)), new Set(Object.keys({ ...core, ...more })))
  const entries = await readdir(new URL('./', import.meta.url))
  if (entries.includes('ui-labels.js')) {
    const [{ default: ui }, extra] = await Promise.all([import('./ui-labels.js'), import('./paths/ui.js')])
    for (const [name, label, keywords] of ui) {
      const key = name.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
      items.push({ name, label, keywords, category: 'ui', paths: extra[key] || extra[key + 'Icon'] })
    }
    assert.equal(ui.length, Object.keys(extra).length, 'Each internal icon must be searchable')
  }
  for (const file of (await readdir(new URL('./art/', import.meta.url))).sort()) {
    if (!/^[a-z-]+\.js$/.test(file)) continue
    const category = file.slice(0, -3)
    const { default: group } = await import('./art/' + file)
    for (const [name, label, keywords, ...lines] of group)
      items.push({ name, label, keywords, category, paths: lines.filter((d) => d != null && d !== '') })
  }
  const known = new Set()
  for (const { paths, name, label, category, keywords } of items) {
    assert.match(name, /^[a-z][a-z0-9-]*$/)
    assert.ok(label && typeof keywords === 'string' && sections[category], name + ': invalid catalog row')
    assert.ok(!known.has(name), 'Duplicate icon: ' + name)
    known.add(name)
    assert.ok(paths && [1, 2].includes(paths.length), name + ': missing paths')
    for (const d of paths)
      assert.match(d, /^[Mm][MmZzLlHhVvCcSsQqTtAa\s,.+0-9-]+$/, name + ': invalid path data')
  }
  return items
}
