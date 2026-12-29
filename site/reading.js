export default [
  {
    id: 'ellipsis',
    name: '文本省略',
    en: 'Ellipsis',
    description: '按实际字体和容器宽度保留文件名两端，展开后核对完整版本号。',
    html: `<grow-stack gap="8" style="width:min(100%,380px)">
  <grow-ellipsis id="recording-name" mode="middle" tail="13">海边电台_听众投稿_冬季特辑_现场录音_第六版_高音质.wav</grow-ellipsis>
  <grow-copy for="recording-name" label="复制完整文件名"></grow-copy>
</grow-stack>`,
    preview:
      '<grow-ellipsis mode="middle" tail="10">海边电台_听众投稿_冬季特辑_现场录音_第六版_高音质.wav</grow-ellipsis>',
    note: 'end 省略末尾，start 保留尾部，middle 保留两端。实际溢出后才提供展开入口，复制始终读取原文。',
    guide: 'notes-27/029'
  },
  {
    id: 'copy',
    name: '复制文本',
    en: 'Copy',
    description: '复制一段原文，浏览器拒绝写入时提供可手动复制的文本框。',
    html: `<grow-stack center gap="12">
  <code id="reading-invite">GROW-8A62</code>
  <grow-copy for="reading-invite" label="复制邀请码"></grow-copy>
</grow-stack>`,
    note: 'for 指向同一文档中的目标 ID，也可以直接写 value。只有剪贴板写入成功后才会显示「已复制」。',
    guide: 'notes-11/016'
  },
  {
    id: 'reading-progress',
    name: '阅读进度',
    en: 'Reading Progress',
    description: '根据阅读位置显示进度，回滚、增补内容或调整窗口时同步更新。',
    html: `<grow-stack gap="12" style="width:min(100%,410px)">
  <grow-reading-progress target="pier-notes" label="码头手记" show-value></grow-reading-progress>
  <div id="pier-notes" role="region" tabindex="0" aria-label="阅读码头手记"
    style="height:148px;overflow:auto;line-height:1.75;padding-inline-end:10px">
    <strong>码头边的旧书店</strong>
    <p>书店只开到下午五点。来回乘船的人总爱在这里留下一本读完的书。</p>
    <p>书架最下方有一本航海日志，纸页已经泛黄。扉页上写着十几座海岛的名字，每个名字旁边都有一枚小小的蓝色印章。</p>
    <p>我把随身带的诗集留在原处，带着新找到的书赶上最后一班船。</p>
  </div>
</grow-stack>`,
    preview: `<grow-stack gap="8" style="width:100%">
  <grow-reading-progress target="pier-preview" label="阅读进度" show-value></grow-reading-progress>
  <div id="pier-preview" role="region" tabindex="0" aria-label="滚动试读" style="height:92px;overflow:auto;line-height:1.7;padding-inline-end:8px">
    <strong>码头边的旧书店</strong>
    <p>书店只开到下午五点。来回乘船的人总爱在这里留下一本读完的书。</p>
    <p>我把诗集留在书架上，带着航海日志赶上最后一班船。</p>
  </div>
</grow-stack>`,
    note: 'target 指向已有滚动容器，省略时读取页面。只看文章进度时再指定 article。内容全部可见时显示 100%。',
    guide: 'notes-11/019'
  },
  {
    id: 'anchor',
    name: '章节导航',
    en: 'Anchor',
    description: '滚动时标出当前段落，选择章节后聚焦标题，并能回到之前的阅读位置。',
    html: `<grow-stack gap="12" style="width:min(100%,420px)">
  <grow-anchor target="harbor-route" label="沿岸路线"></grow-anchor>
  <div id="harbor-route" tabindex="0" role="region" aria-label="沿岸路线正文"
    style="height:166px;overflow:auto;padding-inline-end:10px;line-height:1.75">
    <strong id="harbor-start" data-anchor="起点">起点 · 旧车站</strong>
    <p>清晨沿车站东侧的小路向下走，经过一家白色的面包店。顺着铁路旁的木栅栏再走五分钟，就能听见海浪。</p>
    <strong id="harbor-break" data-anchor="中途">中途 · 木栈道</strong>
    <p>潮水正在退去。走到栈道尽头，可以从另一侧的小坡登上观景台。午后有一班渡轮从这里经过。</p>
    <strong id="harbor-end" data-anchor="终点">终点 · 灯塔</strong>
    <p>日落之后灯塔亮起，海面上出现一条一闪一闪的光带。</p>
  </div>
</grow-stack>`,
    preview: `<grow-stack gap="8" style="width:100%">
  <grow-anchor target="harbor-preview" label="沿岸路线"></grow-anchor>
  <div id="harbor-preview" tabindex="0" role="region" aria-label="沿岸路线正文" style="height:108px;overflow:auto;line-height:1.7;padding-inline-end:8px">
    <strong id="pier-stop-a" data-anchor="车站">旧车站</strong>
    <p>沿车站东侧的小路走，经过面包店，顺着木栅栏走向海边。</p>
    <strong id="pier-stop-b" data-anchor="栈道">木栈道</strong>
    <p>穿过栈道，可以登上观景台，远处的海岛清晰可见。</p>
    <strong id="pier-stop-c" data-anchor="灯塔">灯塔</strong>
    <p>黄昏时，沿原路返回。</p>
  </div>
</grow-stack>`,
    note: '标准 h2、h3 需要唯一 ID。也可为其他元素添加 id 和 data-anchor。方向键浏览，回车跳转，回转箭头恢复阅读位置。',
    guide: 'notes-01/008'
  }
]
