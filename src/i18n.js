// Optional standalone language pack. Only translate built-in interface text.
// Application strings (labels, slots, option data and explicit errors) are opaque.
const english = {
  未命名字段: 'Unnamed field',
  请检查输入内容: 'Check this field',
  '有 {} 项需要检查': (n) => (n === 1 ? 'Check 1 field' : 'Check {} fields'),
  等待上传: 'Queued',
  上传中: 'Uploading',
  上传失败: 'Upload failed',
  已取消: 'Cancelled',
  选择或拖入文件: 'Choose or drop files',
  开始上传: 'Start upload',
  文件保留在本地: 'Files remain on this device',
  '{} 个文件未加入队列': (n) => (n === 1 ? '1 file rejected' : '{} files rejected'),
  '已完成 {}': 'Completed {}',
  取消上传: 'Cancel upload',
  移除文件: 'Remove file',
  长按确认: 'Hold to confirm',
  已确认: 'Confirmed',
  '再次激活确认，Esc 取消': 'Activate again to confirm. Esc cancels.',
  '松开确认，移出取消': 'Release to confirm. Move outside to cancel.',
  '保持按住，移出取消': 'Keep holding. Move outside to cancel.',
  '长按后松开，或用键盘确认两次': 'Hold, then release, or activate twice by keyboard.',

  数据表: 'Data table',
  滚动区域: ' scroll area',
  选择当前列表全部可选行: 'Select all available rows',
  此行: 'this row',
  '选择 ': 'Select ',
  加载中: 'Loading',
  暂无记录: 'No records',
  '，升序': ', ascending',
  '，降序': ', descending',
  原始顺序: 'Original order',
  详细信息: 'Details',
  时间线: 'Timeline',
  指标: 'Metric',
  同比: 'Year over year',
  持平: 'Unchanged',
  上升: 'Up',
  下降: 'Down',
  图片列表: 'Image list',
  '原价 ': 'Original price ',
  未设置截止时间: 'No deadline set',
  '{} 小时 ': (n) => (n === 1 ? '1 hour ' : '{} hours '),
  '{} 分 ': (n) => (n === 1 ? '1 minute ' : '{} minutes '),
  '{} 秒': (n) => (n === 1 ? '1 second' : '{} seconds'),
  倒计时: 'Countdown',
  已结束: ' ended',
  优惠券: 'Coupon',
  '满 {} 可用': 'Applies to orders of {} or more',
  无门槛: 'No minimum',
  已领取: 'Claimed',
  领取: 'Claim',
  图片暂不可用: 'Image unavailable',
  起: ' and up',
  选择规格: 'Choose options',
  该组合暂时无货: 'This combination is out of stock.',
  '规格数据有误，请检查选项与库存': 'Check the options and inventory.',
  暂无规格: 'No options available',
  暂时无货: 'Out of stock',
  '库存 {} 件': '{} in stock',
  '请选择{}': 'Choose {}',
  '合计 · {} 件': (n) => (n === 1 ? 'Total · 1 item' : 'Total · {} items'),
  去结算: 'Checkout',
  编辑收货地址: 'Edit shipping address',
  暂无进度: 'No updates',
  订单进度: 'Order status',
  '当前步骤，': 'Current step, ',
  '已完成，': 'Completed, ',
  '待处理，': 'Pending, ',
  '当前进度，': 'Current status, ',
  操作成功: 'Success',
  操作失败: 'Action failed',
  请注意: 'Attention',
  进度: 'Progress',
  公告: 'Announcement',
  继续滚动: 'Resume scrolling',
  暂停滚动: 'Pause scrolling',
  标签页: 'Tabs',
  '标签 ': 'Tab ',
  详情: 'Details',
  折叠列表: 'Accordion',
  当前位置: 'Current location',
  进度步骤: 'Steps',
  '已完成 ': 'Completed ',
  '未通过 ': 'Failed ',
  '当前步骤 ': 'Current step ',
  '未开始 ': 'Not started ',
  上一页: 'Previous page',
  下一页: 'Next page',
  跳至页码: 'Jump to page',
  分页: 'Pagination',
  '第 {} 页': 'Page {}',
  '/ {} 页': (n) => (n === 1 ? 'of 1 page' : 'of {} pages'),
  '共 0 条': '0 items',
  '第 {}–': 'Items {}–',
  ' 条，共 {} 条': ' of {}',
  目录: 'Contents',
  播放: 'Play',
  暂停: 'Pause',
  播放进度: 'Playback position',
  播放倍速: 'Playback speed',
  静音: 'Mute',
  取消静音: 'Unmute',
  字幕: 'Captions',
  全屏: 'Full screen',
  退出全屏: 'Exit full screen',
  当前环境无法进入全屏: 'Full screen is unavailable.',
  '播放失败，请点播放重试': 'Playback failed. Press Play to retry.',
  视频: 'Video',
  '播放倍速 {} 倍': 'Playback speed {}×',
  '正在重试播放…': 'Retrying playback…',
  之后: 'After',
  之前: 'Before',
  '{}对比': 'Compare {}',
  与: ' and ',
  在线: 'Online',
  离开: 'Away',
  忙碌: 'Busy',
  离线: 'Offline',
  头像: 'Avatar',
  成员: 'Members',
  '收起其余 {} 位成员': (n) => (n === 1 ? 'Hide remaining member' : 'Hide {} remaining members'),
  '展开其余 {} 位成员': (n) => (n === 1 ? 'Show remaining member' : 'Show {} remaining members'),
  未命名成员: 'Unnamed member',
  收藏: 'Save',
  喜欢: 'Like',
  '移除{}': 'Remove {}',
  发送中: 'Sending',
  已发送: 'Sent',
  已读: 'Read',
  发送失败: 'Send failed',
  我: 'You',
  对方: 'Sender',
  对方正在输入: 'Typing',
  收起全文: 'Show less',
  展开全文: 'Read more',
  滚动内容: 'Scrollable content',
  段落: ' sections',
  滚动条: ' scroll bar',
  '段落 ': 'Section ',
  选择项目: 'Choose an item',
  列表: 'List',
  分组索引: ' group index',
  '第 ': 'Item ',
  ' 项': '',
  跳至第几项: 'Jump to item',
  收起完整文本: 'Collapse full text',
  展开完整文本: 'Show full text',
  待手动复制的内容: 'Text to copy',
  收起手动复制: 'Close manual copy',
  复制: 'Copy',
  已复制: 'Copied',
  复制中: 'Copying',
  没有可复制的内容: 'Nothing to copy.',
  '未写入剪贴板。请选中下方原文，使用系统复制命令。':
    'Copy failed. Select the text below and use your system copy command.',
  复制成功: 'Copied to clipboard',
  阅读进度: 'Reading progress',
  返回阅读位置: 'Return to reading position',
  章节导航: 'Chapters',
  开心: 'Happy',
  精彩: 'Amazing',
  赞同: 'Agree',
  表情回应: 'Reactions',
  '，{} 人': (n) => (n === 1 ? ', 1 person' : ', {} people'),
  翻转卡片: 'Flip card',
  环形画廊: 'Circular gallery',
  作品: 'Artwork',
  思考中: 'Thinking',
  处理中: 'Processing',
  等待确认: 'Awaiting confirmation',
  已完成: 'Done',
  处理失败: 'Failed',
  '按空格拿起，用方向键移动，再按空格放下。Esc 取消。':
    'Press Space to pick up, use the arrow keys to move, then Space to drop. Esc cancels.',
  可排序列表: 'Sortable list',
  '第 {} 项': 'Item {}',
  '调整 {} 的顺序': 'Reorder {}',
  左移: 'Move left',
  右移: 'Move right',
  上移: 'Move up',
  下移: 'Move down',
  '准备移到第 {} 位': 'Moving to position {}',
  '已拿起 {}。用方向键移动，空格放下，Esc 取消。':
    'Picked up {}. Move with arrows, Space to drop, Esc to cancel.',
  已取消排序: 'Reordering cancelled',
  '已将 ': 'Moved ',
  ' 移到第 {} 位': ' to position {}',
  '无法生成图片，请减小导出尺寸。': 'Could not create the image. Try a smaller size.',
  选择图片: 'Choose image',
  重置: 'Reset',
  图片缩放: 'Image zoom',
  '按方向键移动裁剪中心，加减键缩放，按 0 重置。':
    'Move the crop with the arrow keys. Use + or − to zoom and 0 to reset.',
  '图片无法读取。请换一张本地图片，或使用允许跨域读取的地址。':
    'Choose another image or a URL with cross-origin access.',
  裁剪区域: 'Crop area',
  '正在读取图片…': 'Reading image…',
  请选择本地图片: 'Choose a local image',
  '请先选择可读取的图片。': 'Choose a readable image first.',
  签名方式: 'Signature type',
  手写: 'Draw',
  输入姓名: 'Type name',
  姓名: 'Name',
  撤销: 'Undo',
  '可用鼠标、触控笔或手指书写。不便手写时，选择输入姓名。':
    'Draw with a mouse, stylus or finger. You can also type your name.',
  文字预览: 'Text preview',
  手写签名区: 'Signature area',
  姓名预览: 'Name preview',
  手写或输入姓名: 'Draw or type your name',
  在此手写: 'Draw here',
  尚未输入: 'Empty',
  已输入姓名: 'Name entered',
  '已写 {} 笔': (n) => (n === 1 ? '1 stroke' : '{} strokes'),
  '请先完成手写或输入姓名。': 'Finish drawing or type your name first.',
  已刮开: 'Revealed',
  刮开明信片: 'Scratch card',
  重新覆盖: 'Cover again',
  直接揭晓: 'Reveal',
  明信片已揭晓: 'Card revealed',
  复制代码: 'Copy code',
  代码: 'Code',
  已复制代码: 'Code copied',
  '浏览器没有允许写入剪贴板。请用系统的复制命令。': 'Clipboard access blocked. Use your system copy command.',

  '，': ', ',
  '、': ', ',
  轮播图: 'Carousel',
  左右方向键切换: 'Use the left and right arrows to switch slides',
  上一张: 'Previous image',
  下一张: 'Next image',
  '第 {} 张': 'Slide {}',
  '，共 {} 张': ' of {}',
  轮播: 'Carousel',
  播放轮播: 'Play slideshow',
  暂停轮播: 'Pause slideshow',
  显示操作: 'Show actions',
  收起操作: 'Hide actions',
  松开刷新: 'Release to refresh',
  继续下拉: 'Keep pulling',
  已刷新: 'Refreshed',
  正在刷新: 'Refreshing',
  重试: 'Try again',
  下拉刷新: 'Pull to refresh',
  '已加载 {} 条': (n) => (n === 1 ? 'Loaded 1 item' : 'Loaded {} items'),
  '，已到底': '. End of list',
  '加载中…': 'Loading…',
  '再加载 {} 条': (n) => (n === 1 ? 'Load 1 more item' : 'Load {} more items'),
  加载更多: 'Load more',
  已到底: 'End of list',
  暂无内容: 'No items',
  回到顶部: 'Back to top',
  底部导航: 'Bottom navigation',
  '图片预览，可用方向键和加减键': 'Image preview. Use arrows to navigate and plus or minus to zoom.',
  缩小: 'Zoom out',
  放大: 'Zoom in',
  恢复原始大小: 'Reset zoom',
  '，恢复原始大小': ', reset zoom',
  图片加载失败: 'Image could not load',
  暂无图片: 'No image',

  内容: 'Text',
  搜索: 'Search',
  清空搜索: 'Clear search',
  清空输入: 'Clear input',
  数量: 'Quantity',
  增加数量: 'Increase quantity',
  减少数量: 'Decrease quantity',
  日期: 'Date',
  时间: 'Time',
  清空时间: 'Clear time',
  清空日期: 'Clear date',
  选择日期: 'Choose a date',
  '选择{}': 'Choose {}',
  请选择日期区间: 'Select a date range',
  ' 至 ': ' to ',
  日历: 'Calendar',
  上个月: 'Previous month',
  下个月: 'Next month',
  今天: 'Today',
  回到今天: 'Go to today',
  选择年份: 'Choose a year',
  选择月份: 'Choose a month',
  输入年份: 'Enter year',
  前往: 'Go',
  清空: 'Clear',
  返回: 'Back',
  取消: 'Cancel',
  可选日期范围为空: 'The date range is empty.',
  请选择结束日期: 'Choose an end date.',
  请选择日期: 'Select a date',
  '，开始日期': ', start date',
  '，结束日期': ', end date',
  '选择年份，': 'Choose a year, ',
  '选择月份，': 'Choose a month, ',
  暂无可选日期: 'No available dates',
  '相隔 {} 天': (n) => (n === 1 ? '1 day apart' : '{} days apart'),
  返回月历: 'Back to calendar',
  '，返回月历': ', back to calendar',
  年份: 'Years',
  月份: 'Months',
  '前 12 年': 'Previous 12 years',
  '后 12 年': 'Next 12 years',
  上一年: 'Previous year',
  下一年: 'Next year',
  该年份不可选: 'This year is unavailable.',
  清空选择: 'Clear selection',
  请选择: 'Select an option',
  请选择路径: 'Select a path',
  更多: 'More',
  请完成选择: 'Complete your selection.',
  选项: 'Options',
  搜索选项: 'Search options',
  '返回上一级，': 'Back one level, ',
  没有匹配的选项: 'No matching options',
  暂无选项: 'No options',
  范围: 'Range',
  上界必须大于下界: 'The upper bound must exceed the lower bound.',
  上限: 'Upper bound',
  下限: 'Lower bound',
  颜色: 'Color',
  系统取色器: 'System color picker',
  '复制 HEX': 'Copy HEX',
  预设颜色: 'Color presets',
  '请输入 3 位或 6 位十六进制颜色': 'Enter a 3- or 6-digit hex color.',
  '已复制 ': 'Copied ',
  '已选中色值，请用系统复制命令': 'Color selected. Use your system copy command.',
  密码: 'Password',
  显示密码: 'Show password',
  隐藏密码: 'Hide password',
  密码强度提示: 'Password strength',
  等待输入: 'Enter a password',
  偏弱: 'Weak',
  一般: 'Fair',
  较好: 'Good',
  较高: 'Strong',
  输入或选择: 'Type or select',
  候选项: 'Suggestions',
  '没有匹配项，可保留当前输入': 'No matches. You can keep the current text.',
  单选: 'Single choice',
  请选择一项: 'Choose an option.',
  评分: 'Rating',
  清空评分: 'Clear rating',
  请选择星级: 'Choose a rating.',
  '{} 星': (n) => (n === 1 ? '1 star' : '{} stars'),
  验证码: 'Verification code',
  请输入验证码: 'Enter the verification code.',
  '请输入 {} 位数字': 'Enter {} digits.',
  标签: 'Tags',
  添加标签: 'Add tag',
  请至少添加一个标签: 'Add at least one tag.',
  '最多可添加 {} 个标签': (n) => (n === 1 ? 'Add up to 1 tag.' : 'Add up to {} tags.'),
  该标签已存在: 'This tag already exists.',
  '移除标签 ': 'Remove tag ',
  选择文件: 'Choose a file',
  点击选择或拖入文件: 'Choose a file or drop it here',
  '文件类型不符合要求，请重新选择': 'Choose a supported file type.',
  '移除文件 ': 'Remove file ',
  提示: 'Hint',
  确认: 'Confirm',
  '要继续吗？': 'Continue?',
  全部已读: 'Mark all as read',
  新消息: 'New message',
  通知: 'Notifications',
  暂无新通知: 'No new notifications',
  收起通知: 'Collapse notifications',
  '展开全部 {} 条通知': (n) => (n === 1 ? 'Show 1 notification' : 'Show all {} notifications'),
  '移除 ': 'Dismiss ',
  关闭: 'Close',
  对话框: 'Dialog',
  关闭提示: 'Dismiss notification',
  页面导航: 'Page navigation',
  打开导航: 'Open navigation',
  展开侧栏: 'Expand sidebar',
  收起侧栏: 'Collapse sidebar',
  关闭详情: 'Close details',
  新建: 'Create',
  暂无可用操作: 'No available actions',
  分享方式: 'Share via',
  可选操作: 'Available actions',
  数字键盘: 'Numeric keypad',
  小数点: 'Decimal point',
  退格: 'Backspace',
  完成: 'Done',
  上限必须大于或等于下限: 'The maximum must be at least the minimum.',
  请输入数值: 'Enter a number.',
  '最多保留 {} 位小数': (n) => (n === 1 ? 'Use at most one decimal place.' : 'Use up to {} decimal places.'),
  请填写整数: 'Enter a whole number.',
  '数值不能小于 ': 'The minimum is ',
  '数值不能大于 ': 'The maximum is ',
  数值: 'Number',
  '请输入不超过 15 位的非负数': 'Enter a non-negative number of up to 15 digits.',
  选择一项: 'Choose an option',
  确认选择: 'Confirm selection',
  上一项: 'Previous option',
  下一项: 'Next option'
}

const key = Symbol.for('grow-ui.i18n')
const parent = (el) => el.parentElement || el.getRootNode().host

function languageOf(el) {
  for (let node = el; node; node = parent(node)) {
    if (node.hasAttribute('lang')) return node.getAttribute('lang').trim() || 'zh-CN'
  }
  return 'zh-CN'
}

function text(el, source, value) {
  const phrase =
    /^en(?:-|$)/i.test(languageOf(el)) && Object.hasOwn(english, source) ? english[source] : source
  return typeof phrase === 'function' ? phrase(value) : phrase
}

function error(el, input) {
  const issue = input.validity
  if (!issue || issue.valid || issue.customError) return input.validationMessage
  const en = /^en(?:-|$)/i.test(languageOf(el))
  if (issue.valueMissing) {
    if (input.type === 'checkbox') return en ? 'Check this box to continue.' : '请勾选此项'
    if (input.type === 'file') return en ? 'Choose a file.' : '请选择文件'
    if (input.type === 'date') return en ? 'Choose a date.' : '请选择日期'
    if (input.type === 'time') return en ? 'Choose a time.' : '请选择时间'
    return en ? 'Complete this field.' : '请填写此项'
  }
  if (issue.typeMismatch && input.type === 'email')
    return en ? 'Enter a valid email address.' : '请输入有效的邮箱地址'
  if (issue.typeMismatch && input.type === 'url') return en ? 'Enter a valid URL.' : '请输入有效的网址'
  if (issue.rangeUnderflow) return (en ? 'The minimum is ' : '最小值为 ') + input.min
  if (issue.rangeOverflow) return (en ? 'The maximum is ' : '最大值为 ') + input.max
  if (issue.tooShort) return (en ? 'Minimum length: ' : '最少字符数为 ') + input.minLength
  if (issue.tooLong) return (en ? 'Maximum length: ' : '最多字符数为 ') + input.maxLength
  if (issue.stepMismatch) return en ? 'Choose a value matching the allowed step.' : '请选择符合步长的值'
  if (issue.patternMismatch) return en ? 'Use the requested format.' : '请按指定格式填写'
  if (issue.badInput && input.type === 'number') return en ? 'Enter a number.' : '请输入数值'
  return en ? 'Enter a valid value.' : '请输入有效值'
}

// Only static template parts are listed. Dynamic captions are rendered by the
// component itself, so changing languages never translates customer-entered data.
const player = [
  ['seek', '播放进度', 'aria-label'],
  ['speed', '播放倍速', 'title']
]
const fixed = {
  'grow-code': [['body', '代码', 'aria-label']],
  'grow-alert': [['close', '关闭提示', 'aria-label']],
  'grow-price': [['[part=original] .sr', '原价 ']],
  'grow-product-card': [['span.muted', '图片暂不可用']],
  'grow-sku-picker': [['.from', '起']],
  'grow-address-card': [['edit', '编辑收货地址', 'aria-label']],
  'grow-order-status': [['empty', '暂无进度']],
  'grow-pagination': [
    ['previous', '上一页', 'aria-label'],
    ['next', '下一页', 'aria-label'],
    ['[part=jump] input', '跳至页码', 'aria-label']
  ],
  'grow-video': [...player, ['captions', '字幕']],
  'grow-audio': player,
  'grow-chat-bubble': [['retry', '重试']],
  'grow-image': [['retry', '重试']],
  'grow-virtual-list': [
    ['[part=tools] label', '第 ', 'firstChild'],
    ['[part=tools] label', ' 项', 'lastChild'],
    ['label input', '跳至第几项', 'aria-label'],
    ['go', '前往']
  ],
  'grow-copy': [
    ['textarea[readonly]', '待手动复制的内容', 'aria-label'],
    ['close', '收起手动复制', 'aria-label']
  ],
  'grow-anchor': [['back', '返回阅读位置', 'title aria-label']],
  'grow-orbit': [
    ['[role=region]', '环形画廊', 'aria-roledescription'],
    ['stage', '左右方向键切换', 'aria-label'],
    ['previous', '上一张', 'aria-label'],
    ['next', '下一张', 'aria-label']
  ],
  'grow-sortable': [['#help', '按空格拿起，用方向键移动，再按空格放下。Esc 取消。']],
  'grow-cropper': [
    ['choose', '选择图片', 'lastChild'],
    ['reset', '重置', 'lastChild'],
    ['minus', '缩小', 'aria-label'],
    ['plus', '放大', 'aria-label'],
    ['[part=rail] input', '图片缩放', 'aria-label'],
    ['#directions', '按方向键移动裁剪中心，加减键缩放，按 0 重置。']
  ],
  'grow-signature': [
    ['modes', '签名方式', 'aria-label'],
    ['draw', '手写', 'lastChild'],
    ['type', '输入姓名'],
    ['name', '输入姓名', 'placeholder'],
    ['name', '姓名', 'aria-label'],
    ['undo', '撤销', 'lastChild'],
    ['clear', '清空'],
    ['#help', '可用鼠标、触控笔或手指书写。不便手写时，选择输入姓名。']
  ],
  'grow-scratch': [['meter', '已刮开', 'aria-label']],

  'grow-menu': [['clear', '清空选择', 'aria-label']],
  'grow-carousel': [
    ['[role=region]', '轮播图', 'aria-roledescription'],
    ['viewport', '左右方向键切换', 'aria-label'],
    ['previous', '上一张', 'aria-label title'],
    ['next', '下一张', 'aria-label title']
  ],
  'grow-image-viewer': [
    ['stage', '图片预览，可用方向键和加减键', 'aria-label'],
    ['previous', '上一张', 'aria-label title'],
    ['minus', '缩小', 'aria-label title'],
    ['reset', '恢复原始大小', 'aria-label'],
    ['plus', '放大', 'aria-label title'],
    ['next', '下一张', 'aria-label title']
  ],
  'grow-calendar': [
    ['period', '返回月历', 'aria-label'],
    ['year-trigger', '选择年份', 'title'],
    ['month-trigger', '选择月份', 'title'],
    ['year-input', '输入年份', 'aria-label placeholder'],
    ['go', '前往'],
    ['today', '今天'],
    ['today', '回到今天', 'title']
  ],
  'grow-cascader': [['clear', '清空选择', 'aria-label']],
  'grow-select': [['clear', '清空选择', 'aria-label']],
  'grow-color-picker': [
    ['[part=swatch] input', '系统取色器', 'aria-label'],
    ['copy', '复制 HEX', 'aria-label'],
    ['presets', '预设颜色', 'aria-label']
  ],
  'grow-password': [['strength', '密码强度提示', 'aria-label']],
  'grow-autocomplete': [
    ['clear', '清空输入', 'aria-label'],
    ['#suggestions', '候选项', 'aria-label']
  ],
  'grow-search': [
    ['search', '搜索', 'aria-label'],
    ['clear', '清空搜索', 'aria-label']
  ],
  'grow-stepper': [
    ['decrement', '减少数量', 'aria-label'],
    ['increment', '增加数量', 'aria-label']
  ],
  'grow-time-picker': [['clear', '清空时间', 'aria-label']],
  'grow-date-picker': [
    ['clear', '清空日期', 'aria-label'],
    ['cancel', '取消']
  ],
  'grow-rating': [['clear', '清空评分', 'aria-label']],
  'grow-tag-input': [['add', '添加标签', 'aria-label']],
  'grow-file-picker': [['.drop > span', '点击选择或拖入文件']],
  'grow-dialog': [['close', '关闭', 'aria-label']],
  'grow-toast': [['close', '关闭提示', 'aria-label']],
  'grow-inbox': [['#read', '全部已读']],
  'grow-keypad': [
    ['keys', '数字键盘', 'aria-label'],
    ['decimal', '小数点', 'aria-label'],
    ['backspace', '退格', 'aria-label'],
    ['clear', '清空']
  ],
  'grow-share-sheet': [['empty', '暂无可用操作']],
  'grow-action-sheet': [['cancel', '取消']],
  'grow-picker': [
    ['previous', '上一项', 'aria-label title'],
    ['next', '下一项', 'aria-label title'],
    ['cancel', '取消'],
    ['confirm', '确认选择']
  ]
}
function captions(el) {
  const root = el.shadowRoot
  const controls = fixed[el.localName] || []
  for (const [part, source, attrs] of controls) {
    const node = root.querySelector(/^[a-z-]+$/.test(part) ? '[part=' + part + ']' : part)
    if (!node) continue
    const phrase = text(el, source)
    if (attrs === 'firstChild' || attrs === 'lastChild') {
      const child = node[attrs]
      if (child?.nodeType === 3 && child.nodeValue !== phrase) child.nodeValue = phrase
    } else if (attrs) for (const key of attrs.split(' ')) node.setAttribute(key, phrase)
    else if (node.textContent !== phrase) node.textContent = phrase
  }
  if (['grow-picker', 'grow-sheet', 'grow-action-sheet', 'grow-image-viewer'].includes(el.localName)) {
    root.querySelector('dialog > header [part=close]')?.setAttribute('aria-label', text(el, '关闭'))
  }
}

function install(doc) {
  const registry = (doc[key] ??= new Map())
  if (registry.observe) return registry
  const roots = new WeakSet()
  const active = new WeakMap()
  const context = (el) => languageOf(el) + (el.matches(':dir(rtl)') ? '/rtl' : '/ltr')
  const refresh = (el, update) => {
    captions(el)
    update()
  }
  // Watch attributes only. Shadow roots are discovered at connection time, so
  // nested and closed roots work without observing or traversing page contents.
  const changed = (records) => {
    if (!records.length) return
    const scopes = new Set(records.map((r) => r.target))
    for (const [host, update] of [...registry]) {
      if (!host.isConnected) continue
      for (let node = host; node; node = parent(node)) {
        if (scopes.has(node)) {
          const current = context(host)
          if (active.get(host) !== current) {
            active.set(host, current)
            refresh(host, update)
          }
          break
        }
      }
    }
  }
  const observer = new doc.defaultView.MutationObserver(changed)
  registry.observe = (el) => {
    active.set(el, context(el))
    for (let node = el; node;) {
      const root = node.getRootNode()
      if (!roots.has(root)) {
        roots.add(root)
        observer.observe(root, { attributes: true, attributeFilter: ['lang', 'dir'], subtree: true })
      }
      node = root.host
    }
    captions(el)
  }
  Object.assign(registry, { text, error, locale: languageOf, flush: () => changed(observer.takeRecords()) })
  for (const [el, update] of [...registry]) {
    registry.observe(el)
    update()
  }
  return registry
}

export function setLanguage(language, scope = globalThis.document?.documentElement) {
  if (!scope) return
  const el = scope.nodeType === 9 ? scope.documentElement : scope
  const registry = install(el.ownerDocument)
  if (language == null || language === '') el.removeAttribute('lang')
  else el.setAttribute('lang', Intl.getCanonicalLocales(language)[0])
  registry.flush()
}

if (globalThis.document?.defaultView) install(document)
