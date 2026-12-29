export default [
  {
    id: 'textarea',
    name: '多行输入',
    en: 'Textarea',
    description: '签名、评论或备注可以随着文字增多逐行展开。',
    html: `<grow-textarea label="个性签名" rows="2" autosize max-rows="5"
  maxlength="80" placeholder="写下此刻的心情" hint="主页上可见"></grow-textarea>`,
    note: '输入换行文本试试。前五行逐行展开，超过上限转为框内滚动。字数按浏览器的 maxlength 规则计算。',
    guide: 'notes-27/028'
  },
  {
    id: 'radio-group',
    name: '单选组',
    en: 'Radio group',
    description: '让人比较全部选项，再从中选一个。',
    html: `<grow-radio-group label="谁可以看到这张歌单" name="visibility" value="friends" required>
  <grow-radio value="everyone">所有人</grow-radio>
  <grow-radio value="friends">互相关注的朋友</grow-radio>
  <grow-radio value="self">仅自己</grow-radio>
</grow-radio-group>`,
    preview: `<grow-radio-group label="歌单可见范围" value="friends" row>
  <grow-radio value="all">公开</grow-radio>
  <grow-radio value="friends">好友</grow-radio>
</grow-radio-group>`,
    note: '为每一项写稳定、唯一的 value。用方向键选取，按 Home、End 跳到首尾。长选项纵排更容易阅读。',
    guide: 'notes-20/020'
  },
  {
    id: 'stepper',
    name: '数量步进器',
    en: 'Stepper',
    description: '适合人数、份数、张数等有上下限的精确数量。',
    html: `<grow-stack gap="10">
  <grow-stepper name="tickets" label="电影票" min="1" max="6" value="2" required></grow-stepper>
  <grow-badge role="status">合计 ¥76</grow-badge>
</grow-stack>`,
    preview: '<grow-stepper label="电影票" min="1" max="6" value="2"></grow-stepper>',
    setup: function (root) {
      const tickets = root.querySelector('grow-stepper')
      const amount = root.querySelector('grow-badge')
      const update = () => {
        amount.textContent = tickets.validity.valid
          ? '合计 ¥' + tickets.valueAsNumber * 38
          : '请选择 1 到 6 张票'
      }
      tickets.addEventListener('input', update)
      tickets.addEventListener('change', update)
    },
    note: '每张票 38 元。点按加减、按上下键或直接键入，合计随数量更新。到达边界后对应按钮停用。',
    guide: 'notes-34/035'
  },
  {
    id: 'rating',
    name: '星级评分',
    en: 'Rating',
    description: '先预览分数，点按或用键盘确认，选择可随时清除。',
    html: `<grow-stack gap="8">
  <grow-rating label="这次体验如何？" value="4" clearable></grow-rating>
  <grow-badge role="status">满意</grow-badge>
</grow-stack>`,
    preview: '<grow-rating label="这次体验如何？" value="4" clearable></grow-rating>',
    setup: function (root) {
      const stars = root.querySelector('grow-rating')
      const descriptions = ['未评分', '很不满意', '不太满意', '一般', '满意', '很满意']
      stars.addEventListener('change', () => {
        root.querySelector('grow-badge').textContent = descriptions[stars.valueAsNumber]
      })
    },
    note: '悬停只做预览。开启 clearable 后，点清空按钮或按 Delete 可以回到未评分状态。',
    guide: 'motion-guide'
  },
  {
    id: 'pin-input',
    name: '验证码输入',
    en: 'PIN input',
    description: '整串粘贴、逐位输入和回退修改共用一个焦点。',
    html: `<grow-pin-input label="取件码" length="6" hint="示例可输入 012345"></grow-pin-input>`,
    setup: function (root) {
      const pin = root.querySelector('grow-pin-input')
      pin.addEventListener('grow-complete', () => {
        pin.hint = '六位数字已填齐'
      })
      pin.addEventListener('input', () => {
        if (pin.value.length < pin.length) pin.hint = '示例可输入 012345'
      })
    },
    note: '点某一格可以换掉该位数字。本例只检查长度，请使用示例数字，避免填写真实验证码。',
    guide: 'notes-20/023'
  },
  {
    id: 'tag-input',
    name: '标签输入',
    en: 'Tag input',
    description: '把多个兴趣、关键词或收件人变成可单独移除的标签。',
    html: `<grow-tag-input label="音乐偏好" name="genres" value="爵士,电子"
  max="5" placeholder="添加曲风"></grow-tag-input>`,
    note: '输入后按回车、逗号或点加号。试试粘贴“摇滚，古典，民谣”。删除标签可点标签本身，或在空输入框按退格。',
    guide: 'notes-27/029'
  },
  {
    id: 'search',
    name: '搜索框',
    en: 'Search',
    description: '确认关键词后查找，清空后恢复全部结果。',
    html: `<grow-stack gap="10">
  <grow-search label="搜索歌单" placeholder="试试“雨”"></grow-search>
  <grow-badge role="status">3 张歌单</grow-badge>
  <grow-card pad="12">雨天散步</grow-card>
  <grow-card pad="12">海边日落</grow-card>
  <grow-card pad="12">窗外的雨声</grow-card>
</grow-stack>`,
    preview: '<grow-search aria-label="搜索歌单" placeholder="搜索歌单" value="雨天散步"></grow-search>',
    setup: function (root) {
      const search = root.querySelector('grow-search')
      const albums = Array.from(root.querySelectorAll('grow-card'))
      function filter() {
        const keyword = search.value.trim()
        for (const item of albums) item.hidden = !item.textContent.includes(keyword)
        const count = albums.filter((item) => !item.hidden).length
        root.querySelector('grow-badge').textContent = count ? count + ' 张歌单' : '换个关键词试试'
      }
      search.addEventListener('search', filter)
      search.addEventListener('clear', filter)
    },
    note: '按回车或点放大镜才筛选。点清空或按 Esc 恢复列表。输入法选词时按回车不会误触发搜索。',
    guide: 'notes-20/022'
  },
  {
    id: 'date-picker',
    name: '日期选择',
    en: 'Date picker',
    description: '点开日期框即可选日，点年份或月份能直接跳到较远的日期。',
    html: `<grow-stack gap="16" style="width:min(100%,360px)">
  <grow-date-picker label="纪念日" name="anniversary" value="2021-09-17"
    hint="点年份可输入四位年份"></grow-date-picker>
  <grow-date-picker label="旅行日期" name="trip" mode="range"
    value="2027-03-30/2027-04-03" hint="选齐起止日后生效，取消保留原值"></grow-date-picker>
</grow-stack>`,
    preview: '<grow-date-picker label="纪念日" name="anniversary" value="2021-09-17"></grow-date-picker>',
    note: '打开后点年份，试着输入 1998 再选月份。点“今天”回到本月。选日之前可按 Esc 或点“取消”退出，原值不变。',
    guide: 'notes-20/023'
  },
  {
    id: 'time-picker',
    name: '时间选择',
    en: 'Time picker',
    description: '为提醒或预约选择一天中的时刻，保留系统的时间格式。',
    html: `<grow-time-picker label="到店时间" name="arrival" value="15:30"
  min="09:00" max="18:00" step="900" hint="每 15 分钟一个时段"></grow-time-picker>`,
    note: 'step 的单位是秒。原生面板的选项因设备而异，提交前可通过 checkValidity() 检查范围和步长。',
    guide: 'notes-20/023'
  },
  {
    id: 'file-picker',
    name: '文件选择',
    en: 'File picker',
    description: '选择或拖入文件，本地预览照片并逐项移除。',
    html: `<grow-file-picker label="添加照片" name="photos" multiple preview
  accept="image/png,image/jpeg,image/webp" hint="照片仅在本机预览"></grow-file-picker>`,
    note: '示例接受 PNG、JPEG 和 WebP 图片。选中文件后可查看缩略图，再点移除按钮调整列表。上传由使用组件的应用决定。',
    guide: 'notes-27/028'
  }
]
