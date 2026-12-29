export default [
  {
    id: 'tooltip',
    name: '文字提示',
    en: 'Tooltip',
    description: '只在指针停下或键盘聚焦时补充含义。同一排提示可连续查看。',
    html: `<grow-stack row gap="8" center>
  <grow-tooltip label="播放" text="播放歌曲 · 空格键">
    <grow-icon name="play" animated></grow-icon>
  </grow-tooltip>
  <grow-tooltip label="喜欢" text="添加到喜欢">
    <grow-icon name="heart" animated></grow-icon>
  </grow-tooltip>
  <grow-tooltip label="下载" text="下载到本机">
    <grow-icon name="download" animated></grow-icon>
  </grow-tooltip>
</grow-stack>`,
    note: '把指针停在第一个图标上，然后横向移动。首次等待约 400 ms，组内切换直接显示。单行提示不放可点击的内容。',
    guide: 'notes-20/025'
  },
  {
    id: 'popover',
    name: '气泡面板',
    en: 'Popover',
    description: '在触发器附近提供少量信息或设置，不打断当前页面。',
    html: `<grow-popover label="播放设置" heading="播放设置">
  <grow-stack gap="6">
    <grow-switch checked>无缝衔接</grow-switch>
    <grow-switch>循环播放</grow-switch>
    <grow-slider label="音量" value="48"></grow-slider>
  </grow-stack>
</grow-popover>`,
    note: '点击外部收起；按 Esc 收起时恢复按钮焦点。窄屏下优先保留可用范围，内容过高会在面板内滚动。',
    guide: 'notes-20/026'
  },
  {
    id: 'popconfirm',
    name: '气泡确认',
    en: 'Popconfirm',
    description: '操作后果可以用一两句话说清时，在原位置完成确认。',
    html: `<grow-stack center gap="8">
  <grow-popconfirm label="取消收藏" heading="移出收藏夹？"
    prompt="不会删除你上传的原图。" confirm-text="移出" danger></grow-popconfirm>
  <output aria-live="polite">已收藏</output>
</grow-stack>`,
    setup: function (root) {
      const el = root.querySelector('grow-popconfirm')
      el.addEventListener('confirm', () => {
        const saved = el.hasAttribute('danger')
        root.querySelector('output').textContent = saved ? '已移出' : '已收藏'
        el.toggleAttribute('danger', !saved)
        el.setAttribute('label', saved ? '重新收藏' : '取消收藏')
        el.setAttribute('heading', saved ? '重新收藏这张图片？' : '移出收藏夹？')
        el.setAttribute('prompt', saved ? '可在个人收藏中找到。' : '不会删除你上传的原图。')
        el.setAttribute('confirm-text', saved ? '收藏' : '移出')
      })
    },
    note: '默认焦点优先给取消操作。确认前允许阻止关闭，需要复杂说明或输入时换用对话框。',
    guide: 'notes-01/009'
  },
  {
    id: 'inbox',
    name: '通知收件箱',
    en: 'Inbox',
    description: '多条需要回看的信息按到达时间叠放。展开后可以逐条操作和移除。',
    html: `<grow-stack gap="10" style="width:min(100%,370px)">
  <grow-inbox heading="相册动态"></grow-inbox>
  <grow-button variant="secondary" size="sm">模拟收到通知</grow-button>
  <output aria-live="polite"></output>
</grow-stack>`,
    setup: function (root) {
      const inbox = root.querySelector('grow-inbox')
      const titles = ['收藏了你的作品', '评论了你的相册', '邀请你加入小组']
      let n = 0
      function add() {
        const i = n++ % 3
        inbox.add({
          title: titles[i],
          message: ['流光 · 山谷', '你拍的第一场雪', '城市摄影计划'][i],
          action: '查看'
        })
      }
      add()
      add()
      add()
      root.querySelector('grow-button').onclick = add
      inbox.addEventListener('action', (e) => {
        root.querySelector('output').textContent = '已查看 ' + e.detail.item.message
      })
    },
    note: '点击「展开全部」查看其余消息，移除中间一条时下方通知会自动补位。相同 id 二次写入可在原位更新。',
    guide: 'notes-11/016'
  }
]
