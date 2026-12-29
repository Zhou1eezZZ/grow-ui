export default [
  {
    id: 'alert',
    name: '行内提示',
    en: 'Alert',
    description: '让需要处理的信息留在当前任务附近，直到用户完成操作或主动关闭。',
    html: `<grow-stack gap="12" style="width: min(100%, 420px)">
  <grow-alert tone="warning" heading="回应提醒已关闭" closable>
    <span>开启后，可以在这里看到新留言。</span>
    <grow-button slot="action" size="sm" variant="secondary">开启提醒</grow-button>
  </grow-alert>
  <grow-button data-restore-alert variant="link" hidden>重新显示提示</grow-button>
</grow-stack>`,
    preview: `<grow-alert tone="warning" heading="当前处于离线模式">恢复网络后将继续同步。</grow-alert>`,
    setup: function (root) {
      const alert = root.querySelector('grow-alert')
      const action = alert.querySelector('[slot=action]')
      const message = alert.querySelector('span')
      const restore = root.querySelector('[data-restore-alert]')
      action.addEventListener('click', () => {
        const on = alert.tone !== 'success'
        alert.tone = on ? 'success' : 'warning'
        alert.heading = on ? '回应提醒已开启' : '回应提醒已关闭'
        message.textContent = on ? '新留言将显示在这里。' : '开启后，可以在这里看到新留言。'
        action.textContent = on ? '关闭提醒' : '开启提醒'
      })
      alert.addEventListener('close', () => {
        restore.hidden = false
        restore.focus()
      })
      restore.addEventListener('click', () => {
        restore.hidden = true
        alert.show()
        action.focus()
      })
    },
    note: 'closable 开启关闭按钮。可把重试、撤销等操作放到 action 插槽。需要持续处理的错误保留在出错位置。',
    guide: 'notes-11/016'
  },
  {
    id: 'progress',
    name: '进度',
    en: 'Progress',
    description: '用条形或环形进度显示可计量任务，未知总量时保留等待状态。',
    html: `<grow-stack gap="16" center style="width: min(100%, 380px)">
  <grow-progress value="64" label="音频导出" show-value></grow-progress>
  <grow-slider value="64" label="预览进度" min="0" max="100"></grow-slider>
  <grow-button data-progress-mode variant="secondary">切换环形</grow-button>
</grow-stack>`,
    preview: '<grow-progress label="音频导出" value="64" show-value></grow-progress>',
    setup: function (root) {
      const progress = root.querySelector('grow-progress')
      const slider = root.querySelector('grow-slider')
      const mode = root.querySelector('[data-progress-mode]')
      slider.addEventListener('input', () => {
        progress.value = slider.valueAsNumber
      })
      mode.addEventListener('click', () => {
        progress.ring = !progress.ring
        mode.textContent = progress.ring ? '切换条形' : '切换环形'
      })
    },
    note: 'max 默认 100，value 限制在合法范围。省略 value 代表总进度未知，不会显示虚构百分比。',
    guide: 'notes-11/017'
  },
  {
    id: 'spinner',
    name: '加载指示',
    en: 'Spinner',
    description: '在单个短任务旁给出轻量的等待信号，不打断其他操作。',
    html: `<grow-spinner label="正在同步" size="22" delay="300"></grow-spinner>
<grow-button data-spin variant="secondary">结束等待</grow-button>`,
    preview: '<grow-spinner label="正在同步" size="22"></grow-spinner>',
    setup: function (root) {
      const spinner = root.querySelector('grow-spinner')
      const button = root.querySelector('[data-spin]')
      button.addEventListener('click', () => {
        spinner.hidden = !spinner.hidden
        button.textContent = spinner.hidden ? '重新开始' : '结束等待'
      })
    },
    note: 'delay 的单位是毫秒。先保留位置，超过等待门槛才显示指示。已有可读进度或状态文案时可以加 decorative。',
    guide: 'notes-11/017'
  },
  {
    id: 'skeleton',
    name: '骨架占位',
    en: 'Skeleton',
    description: '先按真实内容预留头像和文字的位置，加载完成后原地呈现。',
    html: `<grow-stack gap="16" style="width: min(100%, 340px)">
  <grow-skeleton avatar lines="2" label="正在读取节目">
    <grow-stack row gap="12">
      <grow-icon name="volume" size="32"></grow-icon>
      <grow-stack gap="4"><strong>岸边电台</strong><span>第 12 集 · 夜航</span></grow-stack>
    </grow-stack>
  </grow-skeleton>
  <grow-button data-content variant="secondary">显示内容</grow-button>
</grow-stack>`,
    preview: '<grow-skeleton avatar lines="3" label="正在读取节目"></grow-skeleton>',
    setup: function (root) {
      const skeleton = root.querySelector('grow-skeleton')
      const button = root.querySelector('[data-content]')
      button.addEventListener('click', () => {
        skeleton.loaded = !skeleton.loaded
        button.textContent = skeleton.loaded ? '重看占位' : '显示内容'
      })
    },
    note: 'loaded 切到真实内容。刷新时已有数据就保留原内容，不要重复遮住列表。',
    guide: 'notes-27/028'
  },
  {
    id: 'empty',
    name: '空状态',
    en: 'Empty',
    description: '解释为什么这里没有内容，并给用户一个能继续的操作。',
    html: `<grow-empty heading="没有匹配的曲目">
  换个关键词，或清空当前筛选。
  <grow-button slot="action" variant="secondary">清空筛选</grow-button>
</grow-empty>
<grow-stack data-tracks gap="12" hidden>
  <strong>已显示全部曲目</strong>
  <span>海风与松林 · 04:21</span>
  <grow-button variant="link">重新筛选</grow-button>
</grow-stack>`,
    preview: '<grow-empty heading="收藏夹还是空的">收藏的曲目会出现在这里。</grow-empty>',
    setup: function (root) {
      const empty = root.querySelector('grow-empty')
      const list = root.querySelector('[data-tracks]')
      const clear = empty.querySelector('grow-button')
      const again = list.querySelector('grow-button')
      clear.addEventListener('click', () => {
        empty.hidden = true
        list.hidden = false
        again.focus()
      })
      again.addEventListener('click', () => {
        list.hidden = true
        empty.hidden = false
        clear.focus()
      })
    },
    note: '区分首次使用、筛选无结果和加载失败。用 heading 说明原因，用 action 给出下一步。',
    guide: 'notes-20/022'
  },
  {
    id: 'result',
    name: '结果页',
    en: 'Result',
    description: '在一段操作结束后显示明确结论和下一步。',
    html: `<grow-result tone="success" heading="图集导出成功">
  共 12 张照片，已打包为压缩文件。
  <grow-button slot="action" variant="secondary" href="#components">返回组件</grow-button>
</grow-result>`,
    preview: '<grow-result heading="导出成功">12 张照片已处理完成。</grow-result>',
    note: 'tone 可选 success、error、warning 与 info。失败时应保留输入和重试入口。示例链接可换成实际的结果页。',
    guide: 'notes-11/016'
  },
  {
    id: 'notice-bar',
    name: '公告栏',
    en: 'Notice Bar',
    description: '一行装不下时平缓滚动，允许用户暂停，减少动态效果时直接换行。',
    html: `<grow-notice-bar speed="38" label="展览公告" style="width: min(100%, 420px)">
  海边摄影展开放预约。本周六有两场摄影师导览，请提前选择合适的场次。
</grow-notice-bar>`,
    note: '仅在文字溢出时显示暂停按钮。正文放纯文字，把可操作的链接或按钮放入固定的 action 插槽。',
    guide: 'notes-27/029'
  }
]
