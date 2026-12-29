const items = [
  { icon: 'heart', label: '喜欢', count: 28 },
  { icon: 'fire', label: '精彩', count: 9 },
  { icon: 'wow', label: '惊喜', count: 2 },
  { icon: 'flower', label: '送花', count: 1 }
]
export default [
  {
    id: 'reactions',
    name: '表情回应',
    en: 'Reactions',
    description: '用一组可撤回的图标回应帖子或消息。只有自己的点按才让图标弹起，后台计数更新保持安静。',
    preview: `<grow-reactions label="回应这张照片" items='${JSON.stringify(items)}'></grow-reactions>`,
    html: `<grow-stack gap="16" style="width:min(100%,360px)">
  <grow-stack row gap="10">
    <grow-icon name="planet" size="26" duotone></grow-icon>
    <strong>在海边等到了第一颗星。</strong>
  </grow-stack>
  <grow-reactions label="回应这条动态" items='${JSON.stringify(items)}'></grow-reactions>
  <grow-stack row wrap gap="18">
    <grow-switch data-more>允许多选</grow-switch>
    <grow-switch data-text>显示名称</grow-switch>
  </grow-stack>
  <output aria-live="polite">选择一个表情</output>
</grow-stack>`,
    setup: function (root) {
      const row = root.querySelector('grow-reactions')
      const display = () => {
        const mine = row.items.filter((i) => i.selected).map((i) => i.label)
        root.querySelector('output').textContent = mine.length
          ? '我的回应 · ' + mine.join('、')
          : '还没有回应'
      }
      row.addEventListener('change', display)
      root.querySelector('[data-more]').onchange = (e) => {
        row.multiple = e.target.checked
        display()
      }
      root.querySelector('[data-text]').onchange = (e) => row.toggleAttribute('show-labels', e.target.checked)
    },
    note: '默认只保留一个表情。再点一次就撤回。打开多选可以同时保留几种感受。每项都提供文字名称和准确计数。',
    guide: 'notes-34/035'
  }
]
