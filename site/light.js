export default [
  {
    id: 'glow-card',
    name: '波形光卡片',
    en: 'Glow Card',
    description: '让双色高光沿圆角轮廓移动。指针靠近时局部亮起，中心内容保持清晰。',
    preview: `<grow-glow-card tone="theme" active paused dots>
    <grow-stack gap="12">
      <grow-icon name="spark" size="22" duotone></grow-icon>
      <strong>极光观测计划</strong>
      <span>今晚 20:30 · 山谷上空</span>
    </grow-stack>
  </grow-glow-card>`,
    html: `<grow-stack gap="14" style="width:min(100%,390px)">
  <grow-glow-card tone="theme" active dots>
    <grow-stack gap="15">
      <grow-icon name="spark" size="26" duotone></grow-icon>
      <strong>极光观测计划</strong>
      <span>今晚 20:30 · 山谷上空</span>
      <grow-switch checked>提前 15 分钟提醒</grow-switch>
    </grow-stack>
  </grow-glow-card>
  <grow-stack row spread wrap>
    <grow-switch checked data-lit>常亮</grow-switch>
    <grow-switch checked data-grid>点阵</grow-switch>
    <grow-switch data-pause-light>暂停</grow-switch>
  </grow-stack>
  <grow-slider label="光照强度" value="75"></grow-slider>
  <grow-segmented value="theme" label="光效颜色">
    <grow-option value="theme">随主题</grow-option>
    <grow-option value="dusk">晚霞</grow-option>
    <grow-option value="ember">余烬</grow-option>
  </grow-segmented>
</grow-stack>`,
    setup: function (root) {
      const card = root.querySelector('grow-glow-card')
      root.querySelector('[data-lit]').onchange = (e) => {
        card.active = e.target.checked
      }
      root.querySelector('[data-grid]').onchange = (e) => card.toggleAttribute('dots', e.target.checked)
      root.querySelector('[data-pause-light]').onchange = (e) => {
        card.paused = e.target.checked
      }
      root.querySelector('grow-slider').oninput = (e) => {
        card.intensity = e.target.valueAsNumber
      }
      root.querySelector('grow-segmented').onchange = (e) => {
        card.tone = e.target.value
      }
    },
    note: '关掉常亮，试试在卡片上移动光标、用键盘聚焦提醒开关，或在手机上按住卡片。浅色底会降低亮度，减少动态时只显示静态配色。',
    guide: 'notes-34/034'
  }
]
