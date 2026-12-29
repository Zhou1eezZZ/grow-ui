export default [
  {
    id: 'avatar',
    name: '头像',
    en: 'Avatar',
    description: '组合图片、姓名缩写和在线状态，图片不可用时仍能辨认成员。',
    html: `<grow-stack row wrap center gap="14">
  <grow-avatar name="许明月" src="./assets/aurora.webp" size="52" status="online"></grow-avatar>
  <grow-avatar name="何雨" size="52" status="away" color="peach"></grow-avatar>
  <grow-avatar name="Lin Chen" size="52" status="busy" color="lilac" square></grow-avatar>
</grow-stack>`,
    note: '优先使用加载成功的图片，否则从 name 生成文字。纯装饰头像使用 decorative，有意义的状态保留可读名称。',
    guide: 'notes-27/028'
  },
  {
    id: 'avatar-group',
    name: '头像组',
    en: 'Avatar Group',
    description: '露出几位参与者，点击余数就能查看其余名单。',
    html: `<grow-avatar-group label="同行成员" max="3" size="48">
  <grow-avatar name="沐晴" color="mint"></grow-avatar>
  <grow-avatar name="Nora Yu" color="blue"></grow-avatar>
  <grow-avatar name="叶橙" color="peach"></grow-avatar>
  <grow-avatar name="苏新月" status="online"></grow-avatar>
  <grow-avatar name="莫宁"></grow-avatar>
  <grow-avatar name="钱一舟" status="away"></grow-avatar>
</grow-avatar-group>`,
    note: 'max 控制展示人数，名单只列出被收起的成员。按 Escape 折回，焦点回到余数按钮。',
    guide: 'notes-27/029'
  },
  {
    id: 'favorite',
    name: '喜欢与收藏',
    en: 'Favorite',
    description: '点击后先改变图标与计数，再用短促的回弹确认操作。',
    preview: `<grow-stack row center gap="8" wrap>
  <grow-favorite count="128" aria-label="喜欢"></grow-favorite>
  <grow-favorite icon="bookmark" label="收藏" checked></grow-favorite>
</grow-stack>`,
    html: `<grow-stack center gap="14">
  <grow-stack row wrap center gap="8">
    <grow-favorite count="128" label="喜欢"></grow-favorite>
    <grow-favorite icon="bookmark" label="收藏" checked></grow-favorite>
  </grow-stack>
  <grow-button variant="secondary" data-remote>模拟他人点赞</grow-button>
  <output aria-live="polite">先点喜欢，再模拟他人点赞</output>
</grow-stack>`,
    setup: function (root) {
      const like = root.querySelector('grow-favorite')
      const result = root.querySelector('output')
      like.addEventListener('change', () => {
        result.textContent = like.checked ? '你点了喜欢' : '你取消了喜欢'
      })
      root.querySelector('[data-remote]').onclick = () => {
        like.count++
        result.textContent = '收到他人点赞 · ' + (like.checked ? '仍是已喜欢' : '你还没有点赞')
      }
    },
    note: '自己点喜欢时爱心和计数一起回应。收到他人的点赞只更新 count，保留自己的 checked 状态。收藏是另一项独立操作。',
    guide: 'notes-34/035'
  },
  {
    id: 'chip',
    name: '标签',
    en: 'Chip',
    description: '承载轻量筛选项，也可以移除已添加的条件。',
    html: `<grow-stack row wrap gap="8">
  <grow-chip selectable selected value="nature">自然</grow-chip>
  <grow-chip selectable value="people">人物</grow-chip>
  <grow-chip removable value="film">胶片</grow-chip>
</grow-stack>
<grow-button data-reset-chip variant="link" hidden>恢复胶片标签</grow-button>`,
    preview:
      '<grow-stack row wrap center gap="8"><grow-chip selectable selected>自然</grow-chip><grow-chip selectable>人物</grow-chip><grow-chip selectable>胶片</grow-chip></grow-stack>',
    setup: function (root) {
      const chip = root.querySelector('grow-chip[removable]')
      const place = chip.parentElement
      const reset = root.querySelector('[data-reset-chip]')
      chip.addEventListener('remove', () => {
        reset.hidden = false
        reset.focus()
      })
      reset.addEventListener('click', () => {
        place.append(chip)
        reset.hidden = true
        chip.focus()
      })
    },
    note: 'selectable 提交选中状态，removable 提供独立的移除按钮。需要由业务决定是否删除时可阻止 remove 默认行为。',
    guide: 'notes-20/020'
  },
  {
    id: 'chat-bubble',
    name: '消息气泡',
    en: 'Chat Bubble',
    description: '区分对话双方，发送失败后保留原文和重试入口。',
    html: `<grow-stack gap="12" style="width: min(100%, 390px)">
  <grow-chat-bubble name="阿澄" time="19:24"><grow-avatar slot="avatar" name="阿澄" color="blue" size="36" decorative></grow-avatar>明天一起去看海吗？</grow-chat-bubble>
  <grow-chat-bubble mine status="failed" time="19:25">好呀，老地方见。</grow-chat-bubble>
</grow-stack>`,
    preview: `<grow-stack gap="8" style="width:100%">
  <grow-chat-bubble>明天一起去看海吗？</grow-chat-bubble>
  <grow-chat-bubble mine status="read">好呀，老地方见。</grow-chat-bubble>
</grow-stack>`,
    setup: function (root) {
      const outgoing = root.querySelector('grow-chat-bubble[mine]')
      outgoing.addEventListener('retry', () => {
        outgoing.status = 'sending'
        setTimeout(() => {
          if (outgoing.isConnected) outgoing.status = 'sent'
        }, 800)
      })
    },
    note: 'mine 标记自己发出的消息。示例在本地模拟重试成功，接入时用真实发送结果更新 status，避免重复创建消息。',
    guide: 'notes-11/012'
  },
  {
    id: 'typing',
    name: '输入状态',
    en: 'Typing',
    description: '文字到达前，用小幅明暗起伏表示对方正在输入。',
    html: `<grow-stack gap="18">
  <grow-typing label="小林正在输入"></grow-typing>
  <grow-typing dots label="正在整理回复"></grow-typing>
</grow-stack>`,
    preview: '<grow-typing label="小林正在输入"></grow-typing>',
    note: '默认使用一组向外扩散的点阵，dots 切为三点。新消息到达时移除输入状态，避免同一任务同时出现多个等待信号。',
    guide: 'notes-11/012'
  },
  {
    id: 'read-more',
    name: '长文展开',
    en: 'Read More',
    description: '保留正文开头，让读者按需展开，收起后回到原来的阅读位置。',
    html: `<grow-read-more lines="3" more-label="展开旅行手记" style="width: min(100%, 400px)">天刚亮，我们就沿着海岸往北走。有人在防波堤上钓鱼，几只海鸟贴着浪尖低飞。
走到灯塔时，太阳已经升过山脊。原本灰蓝的海面上，慢慢浮出一条金色的小路。
回程经过码头，早餐店开了门，蒸笼的热气飘到了街对面。</grow-read-more>`,
    note: 'lines 设置保留的行数。短文本直接展示。含链接、表单或结构化块时保持展开，避免键盘焦点落到被裁切的内容。',
    guide: 'notes-34/037'
  },
  {
    id: 'image',
    name: '图片',
    en: 'Image',
    description: '图片到达前先预留画幅，加载失败时允许原位重试。',
    html: `<grow-stack gap="16" center style="width: min(100%, 440px)">
  <grow-image src="./assets/tide.webp" ratio="8/5" alt="一簇蓝色海浪翻向岸边"></grow-image>
  <grow-button data-next-photo variant="secondary">换一张</grow-button>
</grow-stack>`,
    preview:
      '<grow-image loading="lazy" src="./assets/dune.webp" ratio="8/5" alt="夕阳照亮红色沙丘"></grow-image>',
    setup: function (root) {
      const image = root.querySelector('grow-image')
      const button = root.querySelector('[data-next-photo]')
      const sources = [
        ['tide.webp', '一簇蓝色海浪翻向岸边'],
        ['dune.webp', '夕阳照亮红色沙丘'],
        ['aurora.webp', '绿色极光映在雪山下的湖面']
      ]
      let index = 0
      button.addEventListener('click', () => {
        index = (index + 1) % sources.length
        const [src, alt] = sources[index]
        image.alt = alt
        image.src = new URL(src, new URL(image.src, document.baseURI)).href
      })
    },
    note: 'ratio 指定宽高比，fit="contain" 可保留整张图。首屏外的内容可以加 loading="lazy"。请为有信息的图片填写 alt。',
    guide: 'notes-20/024'
  },
  {
    id: 'cell',
    name: '列表行',
    en: 'Cell',
    description: '把标题、补充说明、入口和开关放在可预测的位置。',
    html: `<grow-stack gap="4" style="width: min(100%, 420px)">
  <grow-cell label="消息提醒" description="接收好友留言">
    <grow-icon slot="leading" name="bell"></grow-icon>
    <grow-switch slot="trailing" aria-label="消息提醒" checked></grow-switch>
  </grow-cell>
  <grow-cell label="外观设置" href="#start/s4">
    <grow-icon slot="leading" name="sun"></grow-icon>
  </grow-cell>
</grow-stack>`,
    preview: `<grow-cell label="消息提醒">
  <grow-icon slot="leading" name="bell"></grow-icon>
  <grow-switch slot="trailing" aria-label="消息提醒" checked></grow-switch>
</grow-cell>`,
    note: '默认行可放操作控件。导航行设置 href，整行操作设置 button，此时不要在行内嵌套第二个可点击控件。',
    guide: 'notes-27/033'
  },
  {
    id: 'number',
    name: '数字过渡',
    en: 'Number',
    description: '按变化来源选择计数、逐位滚动、上下滑动、轻弹、单位切换或翻页。',
    preview:
      '<grow-number value="12384" style="font-size:30px;font-weight:650"><span slot="suffix" style="font-size:14px;margin-inline-start:6px">步</span></grow-number>',
    html: `<grow-stack gap="18" center style="width:100%;max-width:590px">
  <grow-stack row gap="3" style="width:100%;max-width:590px">
    <grow-button data-number-back variant="ghost" size="sm" shape="circle" aria-label="上一个数值场景">
      <grow-icon name="back" size="16"></grow-icon>
    </grow-button>
    <grow-segmented label="数值场景" value="steps" style="width:auto;min-width:0;flex:1">
      <grow-option value="steps">步数</grow-option>
      <grow-option value="balance">余额</grow-option>
      <grow-option value="quantity">数量</grow-option>
      <grow-option value="likes">点赞</grow-option>
      <grow-option value="fans">关注</grow-option>
      <grow-option value="seconds">倒计时</grow-option>
      <grow-option value="live">实时</grow-option>
      <grow-option value="auto">自动</grow-option>
    </grow-segmented>
    <grow-button data-number-next variant="ghost" size="sm" shape="circle" aria-label="下一个数值场景">
      <grow-icon name="arrow" size="16"></grow-icon>
    </grow-button>
  </grow-stack>
  <grow-number locale="zh-CN" effect="count" value="1284" min-digits="5" style="font-size:clamp(25px,6vw,34px);font-weight:650">
    <span slot="prefix" style="font-size:.62em;margin-inline-end:5px" hidden>¥</span>
    <span slot="suffix" style="font-size:14px;margin-inline-start:7px">步</span>
  </grow-number>
  <grow-stack row gap="8" center wrap>
    <grow-button data-less variant="secondary" hidden>减少一件</grow-button>
    <grow-button data-update>增加 350 步</grow-button>
    <grow-button data-reset variant="ghost">重置</grow-button>
  </grow-stack>
  <output aria-live="polite" style="text-align:center"></output>
</grow-stack>`,
    setup: function (root) {
      const field = root.querySelector('grow-number')
      const choose = root.querySelector('grow-segmented')
      const update = root.querySelector('[data-update]')
      const less = root.querySelector('[data-less]')
      const status = root.querySelector('output')
      const modes = {
        steps: [1284, '步', 'count', '增加 350 步', '连续计数 · 再点一次，从眼前的读数继续'],
        balance: [12480.5, '', 'roll', '下一笔交易', '逐位滚动 · 观察保持不动的小数部分'],
        quantity: [1, '件', 'slide', '增加一件', '上下滑动 · 增加向上，减少向下'],
        likes: [128, '赞', 'pop', '点赞', '轻弹 · 用一次直接反馈确认操作'],
        fans: [9999, '人关注', 'morph', '增加一人', '单位切换 · 在 9999 和 1 万之间交替'],
        seconds: [60, '秒', 'flip', '减少一秒', '翻页 · 只翻动发生变化的位'],
        live: [324, '人在线', 'none', '连续更新 10 次', '高频数据 · 只展示最新值'],
        auto: [100, '积分', 'auto', '增加一点', '自动 · 小幅变化附带轻微回弹']
      }
      let timer
      let index = 0
      function stop() {
        clearInterval(timer)
        update.disabled = false
      }
      function reset() {
        stop()
        const mode = choose.value
        const selected = modes[mode]
        if (!Object.hasOwn(modes, mode) || !selected) return
        const [initial, unit, effect, label, hint] = selected
        index = 0
        field.duration = 0
        field.effect = effect
        field.compact = mode === 'fans'
        field.digits = mode === 'balance' ? 2 : 0
        field.quiet = mode === 'live'
        field.minDigits = mode === 'balance' ? 9 : mode === 'seconds' ? 2 : mode === 'steps' ? 5 : 4
        field.value = initial
        field.removeAttribute('duration')
        field.querySelector('[slot=prefix]').hidden = mode !== 'balance'
        field.querySelector('[slot=suffix]').textContent = unit
        less.hidden = mode !== 'quantity'
        less.disabled = true
        update.textContent = label
        status.textContent = hint
      }
      choose.addEventListener('change', reset)
      function cycle(step) {
        const list = choose.options
        const i = list.findIndex((item) => item.value === choose.value)
        list[(i + step + list.length) % list.length]?.click()
      }
      root.querySelector('[data-number-back]').onclick = () => cycle(-1)
      root.querySelector('[data-number-next]').onclick = () => cycle(1)
      root.querySelector('[data-reset]').onclick = reset
      less.onclick = () => {
        field.value--
        less.disabled = field.value <= 1
      }
      update.onclick = () => {
        const mode = choose.value
        if (mode === 'steps') field.value += 350
        else if (mode === 'balance')
          field.value = [15080.5, 13781.5, 100281.5, 12480.5][index++ % 4] ?? field.value
        else if (mode === 'fans' || mode === 'likes') {
          const selected = modes[mode]
          if (!selected) return
          const initial = selected[0]
          field.value = field.value === initial ? initial + 1 : initial
          update.textContent =
            field.value === initial ? selected[3] : mode === 'fans' ? '减少一人' : '取消点赞'
        } else if (mode === 'seconds') field.value = field.value > 0 ? field.value - 1 : 60
        else if (mode === 'live') {
          let i = 0
          const changes = [2, -3, 4, 3, -1, 5, -2, 1, 1, -3]
          update.disabled = true
          status.textContent = '正在更新在线人数'
          timer = setInterval(() => {
            if (!root.isConnected) return stop()
            field.value += changes[i++] ?? 0
            if (i === changes.length) {
              stop()
              status.textContent = '更新完成 · 当前 ' + field.value + ' 人在线'
            }
          }, 100)
        } else {
          field.value++
          less.disabled = false
        }
      }
      reset()
      return stop
    },
    note: '切换数值场景，再点击操作按钮。余额示例保留两位小数，倒计时逐次减一秒，实时人数合并播报。减少动态时直接显示最终值。',
    guide: 'notes-34/035'
  }
]
