// All sizes refer to independently downloadable gzip level 9 bundles, in KiB.
export const extensions = {
  choices: ['选择与菜单', '选择', 12],
  forms: ['表单与输入', '表单', 23],
  flows: ['校验、上传与确认', '表单', 10],
  pickers: ['日期与筛选', '表单', 19],
  flyouts: ['气泡与通知', '反馈', 8.5],
  feedback: ['状态与反馈', '反馈', 8],
  reading: ['文字与阅读', '数据', 11],
  lists: ['长列表与滚动', '数据', 13],
  navigation: ['导航与布局', '导航', 12],
  sidebar: ['响应式侧栏', '导航', 13],
  mobile: ['移动端交互', '移动', 21],
  appbar: ['移动导航与操作', '移动', 15],
  commerce: ['购物与订单', '购物', 13],
  social: ['内容与社交', '社交', 14],
  reactions: ['表情回应', '社交', 11],
  canvas: ['图片与手绘', '媒体', 17],
  media: ['音视频与图片', '媒体', 10],
  data: ['数据与阅读', '数据', 13],
  light: ['光效卡片', '动效', 6],
  effects: ['手势与动效', '动效', 18]
}
export const core = ['button', 'theme', 'fields', 'segmented', 'layout', 'overlays', 'icon', 'code']
export const assetNames = [
  'manrope-OFL.txt',
  'museomoderno-OFL.txt',
  'museomoderno.woff2',
  'manrope.woff2',
  'github.svg',
  'sprout.svg',
  'aurora.webp',
  'tide.webp',
  'dune.webp',
  'pods.webp',
  'drift.mp3',
  'signal.mp4',
  'signal.webp'
]
export function tags(source) {
  return [...source.matchAll(/define\(\s*['"](grow-[a-z-]+)['"]/g)].map((m) => m[1])
}
