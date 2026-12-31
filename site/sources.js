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
        ${[
          ['pair', '双版'],
          ['only', '抖音独立'],
          ['article', '作者站补充']
        ]
          .filter(([key]) => rows.some((row) => row.group === key))
          .map(([key, name]) => `<grow-option value="${key}">${name}</grow-option>`)
          .join('')}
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

// This entry owns both scroll positions. Keep a stable note route as the
// anchor, with a nearby row as a fallback if the catalogue changes later.
export function connectSources(root, signal) {
  const filter = root.querySelector('#sourceChoice')
  const count = root.querySelector('#recordCount')
  const list = root.querySelector('#records')
  const rows = [...list.querySelectorAll('[data-reference]')]
  const visible = () => rows.filter((row) => !row.hidden)
  const setGroup = (value) => {
    const group = rows.some((row) => row.dataset.reference === value) ? value : 'all'
    filter.value = group
    for (const row of rows) row.hidden = group !== 'all' && row.dataset.reference !== group
    count.textContent = visible().length + ' 项'
    list.scrollTop = 0
  }
  const save = (position = {}) => {
    history.replaceState(
      { ...history.state, research: { group: filter.value, ...position } },
      '',
      location.href
    )
  }
  filter.addEventListener(
    'change',
    () => {
      setGroup(filter.value)
      save()
    },
    { signal }
  )
  list.addEventListener(
    'click',
    (event) => {
      if (
        event.defaultPrevented ||
        event.button ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return
      const target = event.target.closest('[data-note]')
      if (!target) return
      const top = target.getBoundingClientRect().top
      save({
        route: target.getAttribute('href'),
        index: visible().indexOf(target.closest('[data-reference]')),
        offset: top - list.getBoundingClientRect().top,
        top
      })
    },
    { signal }
  )

  const saved = history.state?.research
  if (!saved) return false
  setGroup(saved.group)
  if (!saved.route || !Number.isFinite(saved.top) || !Number.isFinite(saved.offset)) return false
  const matches = visible().map((row) => row.querySelector('[data-note]'))
  const target =
    matches.find((el) => el.getAttribute('href') === saved.route) ??
    matches[Math.min(saved.index, matches.length - 1)]
  if (!target) return false
  const box = target.getBoundingClientRect()
  const within = (y, height) => Math.max(0, Math.min(y, height - box.height - 2))
  list.scrollTop += box.top - list.getBoundingClientRect().top - within(saved.offset, list.clientHeight)
  const header = document.querySelector('header')?.getBoundingClientRect().height ?? 0
  const top = Math.max(header + 8, within(saved.top, innerHeight - 8))
  window.scrollBy({ top: target.getBoundingClientRect().top - top, behavior: 'instant' })
  target.focus({ preventScroll: true })
  return true
}
