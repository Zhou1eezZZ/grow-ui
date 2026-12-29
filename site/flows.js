export default [
  {
    id: 'form-summary',
    name: '表单问题汇总',
    en: 'Form summary',
    keywords: '错误 校验 表单 跳转 invalid',
    description: '把要修改的字段列出来，点一项回到输入位置。',
    preview:
      '<form style="width:min(100%,290px)"><grow-input name="recipient" label="收件人" required></grow-input><grow-form-summary always></grow-form-summary></form>',
    html: `<form style="width:min(100%,380px)">
  <grow-stack gap="12">
    <grow-form-summary always></grow-form-summary>
    <grow-input label="收件人" required name="recipient"></grow-input>
    <grow-input label="电子邮箱" type="email" name="email" value="demo@" required></grow-input>
  </grow-stack>
</form>`,
    note: '试着改正电子邮箱。需要检查的项会变少，也可以点提示回到出错位置。真实表单可省略 always，在首次提交后显示。',
    guide: 'flows/form-summary'
  },
  {
    id: 'uploader',
    name: '文件上传队列',
    en: 'Upload queue',
    keywords: '文件管理 重试 进度 上传 多选',
    description: '多文件排队，单个任务可以取消或重试，其他任务继续。',
    preview: '<grow-uploader multiple limit="3" label="选择附件"></grow-uploader>',
    html: `<grow-stack gap="12" style="width:min(100%,410px)">
  <grow-uploader label="添加图片" accept="image/*" multiple limit="5" concurrency="2" max-bytes="10485760"></grow-uploader>
  <small>本地模拟，图片不离开设备。第一张首次会失败，可点重试。</small>
</grow-stack>`,
    setup: function (root) {
      const queue = root.querySelector('grow-uploader')
      let first = true
      queue.upload = async (file, { signal, progress }) => {
        const fail = first
        first = false
        for (let step = 1; step <= 10; step++) {
          await new Promise((resolve) => setTimeout(resolve, 110))
          if (signal.aborted) return
          if (fail && step === 5) throw new Error('网络中断')
          progress(step / 10)
        }
        return { size: file.size }
      }
    },
    note: '示例只读取文件大小。项目中由 upload 函数对接实际上传服务，收到结果再标记成功。文件限制要在服务端复核。',
    guide: 'flows/uploader'
  },
  {
    id: 'hold-confirm',
    name: '长按确认',
    en: 'Hold to confirm',
    keywords: '防误触 按住 二次确认',
    description: '按住蓄力，松开确认。移出或按 Esc 可以反悔。',
    preview: '<grow-hold-confirm label="长按结束专注"></grow-hold-confirm>',
    html: `<grow-stack gap="12" style="width:min(100%,340px)">
  <grow-hold-confirm label="长按结束专注" done-label="已结束专注"></grow-hold-confirm>
  <grow-button variant="secondary" size="sm">重新开始</grow-button>
</grow-stack>`,
    setup: function (root) {
      const control = root.querySelector('grow-hold-confirm')
      root.querySelector('grow-button').onclick = () => control.reset()
    },
    note: '普通点击不会提交。键盘和辅助技术可以连续激活两次。请在业务端确认操作成功后再更新业务结果。',
    guide: 'flows/hold-confirm'
  }
]
