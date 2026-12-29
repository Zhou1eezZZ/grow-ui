export default [
  {
    id: 'audio',
    name: '音频播放器',
    en: 'Audio',
    description: '让一段音乐或语音有自己的播放、暂停、进度、静音与倍速控制。',
    html: `<grow-audio heading="Polar Drift" artist="极光漂流 · 试听 20 秒"
  src="./assets/drift.mp3" cover="./assets/aurora.webp"
  preload="metadata"></grow-audio>`,
    preview:
      '<grow-audio heading="Polar Drift" artist="极光漂流" src="./assets/drift.mp3" cover="./assets/aurora.webp"></grow-audio>',
    note: '先点播放。拖动进度条定位，使用倍速按钮切换听感，离开示例时停止播放。音频由宿主提供。',
    guide: 'notes-11/015'
  },
  {
    id: 'video',
    name: '视频播放器',
    en: 'Video',
    description: '在固定比例的画框内播放短片，可手动控制进度、倍速、静音、字幕和全屏。',
    html: `<grow-video label="线框光点从中心长成两片叶子" muted
  src="./assets/signal.mp4" poster="./assets/signal.webp"
  preload="metadata"></grow-video>`,
    preview:
      '<grow-video label="光点生长" muted src="./assets/signal.mp4" poster="./assets/signal.webp"></grow-video>',
    note: '片段录自 grow-bloom，默认静音。正式接入有讲话的视频时，用 captions 关联 WebVTT 字幕。',
    guide: 'notes-27/028'
  },
  {
    id: 'image-compare',
    name: '双图对比',
    en: 'Image Compare',
    description: '拖动一条分界线，在同一个画框里比较两种视觉效果。',
    html: `<grow-image-compare before="./assets/aurora.webp" after="./assets/dune.webp"
  before-label="冷色 · 极光" after-label="暖色 · 沙丘"
  label="比较两种封面配色" value="46"></grow-image-compare>`,
    note: '触摸、鼠标、方向键都能改变显示比例。使用同一画幅的照片或设计稿查看差异。',
    guide: 'notes-11/015'
  }
]
