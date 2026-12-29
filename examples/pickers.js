export default [
  {
    id: 'calendar',
    name: '月历',
    en: 'Calendar',
    description: '在同一张月历里选择一天或一段行程，前后跨月也能继续选。',
    html: `<grow-stack gap="14" style="width:min(100%,346px)">
  <grow-segmented label="日期模式" value="range">
    <grow-option value="single">单日</grow-option>
    <grow-option value="range">日期区间</grow-option>
  </grow-segmented>
  <grow-calendar label="旅行日期" mode="range" min="2027-03-01" max="2027-05-31"
    value="2027-03-12/2027-03-15" month="2027-03"></grow-calendar>
  <output aria-live="polite">3 月 12 日至 15 日，共 3 晚</output>
</grow-stack>`,
    setup: function (root) {
      const mode = root.querySelector('grow-segmented')
      const calendar = root.querySelector('grow-calendar')
      const summary = root.querySelector('output')
      function sync() {
        if (!calendar.start) summary.textContent = '请选择日期'
        else if (calendar.mode === 'single') summary.textContent = calendar.start
        else if (!calendar.end) summary.textContent = calendar.start + ' 入住，请选择离店日期'
        else
          summary.textContent = calendar.days
            ? calendar.start + ' 至 ' + calendar.end + '，共 ' + calendar.days + ' 晚'
            : '请选择至少一晚'
      }
      mode.addEventListener('change', () => {
        calendar.mode = mode.value
        calendar.clear()
        sync()
      })
      calendar.addEventListener('input', sync)
    },
    preview: `<grow-calendar mode="range" label="旅行日期" month="2027-03"
  value="2027-03-12/2027-03-15"></grow-calendar>`,
    note: '区间模式先选入住日、再选离店日。可先点较晚的日期。方向键按天或周移动，Page Up 与 Page Down 切换月份。',
    guide: 'notes-27/028'
  },
  {
    id: 'range',
    name: '双端滑杆',
    en: 'Range',
    description: '用两端的滑块筛选价格区间，保留上下限之间的关系。',
    html: `<grow-range label="每晚预算" min="0" max="1800" step="50" value="350,950"
  low-label="最低房价" high-label="最高房价" prefix="¥"></grow-range>`,
    note: '点击轨道移动较近的一端，或分别聚焦两个滑块按方向键微调。拖动中可按 Esc 撤回，松开时才提交 change。',
    guide: 'motion-guide'
  },
  {
    id: 'color-picker',
    name: '颜色选择',
    en: 'Color picker',
    description: '在系统取色器、常用色和 HEX 输入之间切换，一键复制规范色值。',
    html: `<grow-color-picker label="日程颜色" value="#39E6BE"
  presets="#39E6BE,#56AEFF,#A38BFA,#FF818B,#FFB648,#121920"></grow-color-picker>`,
    note: '点击左侧色块打开系统取色器。也可输入 #ABC 这样的简写。复制时自动补全为六位 HEX，浏览器拒绝写入时可手动复制。',
    guide: 'guide'
  },
  {
    id: 'password',
    name: '密码输入',
    en: 'Password',
    description: '按需查看刚输入的内容，切换显示状态时保留输入位置。',
    html: `<grow-password label="密码试填" autocomplete="new-password" strength
  placeholder="请输入示例字符" hint="演示时请勿填写真实密码"></grow-password>`,
    note: '点眼睛图标切换显示。strength 根据长度和不同字符数量提供本地提示，不能据此判断密码是否安全。',
    guide: 'notes-27/028'
  },
  {
    id: 'autocomplete',
    name: '输入补全',
    en: 'Autocomplete',
    description: '按关键词寻找候选项，也能保留列表之外的自由输入。',
    html: `<grow-autocomplete label="旅行目的地" placeholder="输入城市名或拼音" clearable
  options='[{"value":"厦门","description":"Xiamen · 福建"},{"value":"西安","description":"Xian · 陕西"},{"value":"西宁","description":"Xining · 青海"},{"value":"成都","description":"Chengdu · 四川"}]'>
</grow-autocomplete>`,
    note: '输入“xi”可匹配说明中的拼音。上下键定位，按 Enter 确认，按 Esc 收起。没有匹配项时仍可保留输入。',
    guide: 'notes-20/026'
  }
]
