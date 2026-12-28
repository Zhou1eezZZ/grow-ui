import { link, esc, icon } from './catalog.js'

const external = (url, label, title) =>
  `<grow-button variant="link" target="_blank" href="${esc(url)}" aria-label="${esc(label + ' · ' + title)}">${label}${icon('diagonal', 12)}</grow-button>`
const time = (seconds) => {
  const t = Math.round(seconds)
  return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0')
}

export function sourcesView({ douyin, tips }) {
  const rows = []
  for (const tip of tips.items) {
    const clip = douyin.items.find((i) => i.issue === tip.issue)
    rows.push({ clip, tip, group: clip ? 'pair' : 'article' })
  }
  for (const clip of douyin.items.filter((i) => !i.issue)) rows.push({ clip, group: 'only' })
  return `<section id="sourceIndex">
    <grow-stack row wrap spread>
      <grow-segmented id="sourceChoice" label="按来源筛选" value="all">
        <grow-option value="all">全部</grow-option>
        <grow-option value="pair">双版</grow-option>
        <grow-option value="only">抖音独立</grow-option>
        <grow-option value="article">作者站补充</grow-option>
      </grow-segmented>
      <span id="recordCount" aria-live="polite">${rows.length} 项</span>
    </grow-stack>
    <div id="records" tabindex="0" role="region" aria-label="作品索引，标题链接至分期笔记">
      ${rows
        .map(({ tip, clip, group }) => {
          const title = tip?.title || clip.title
          return `<grow-stack row data-reference="${group}" gap="12">
          <span>${tip?.issue || '独立'}</span>
          ${link((tip || clip).note, esc(title), 'data-note')}
          <grow-stack gap="12" row>
            ${clip ? external(clip.url, '抖音 ' + time(clip.durationSeconds), title) : ''}
            ${tip ? external(tip.url, '文章', title) : ''}
          </grow-stack>
        </grow-stack>`
        })
        .join('')}
    </div>
  </section>`
}
