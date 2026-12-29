import assert from 'node:assert/strict'
import * as core from '../icons/paths/core.js'
import * as more from '../icons/paths/more.js'
import * as ui from '../icons/paths/ui.js'

// Compare whole ordered path arrays. Checking only the first stroke would miss
// broken secondary details such as the pupil, a status mark or a bookmark line.
export async function testIconInternals(page, base) {
  const names = Object.fromEntries(
    Object.entries({ ...core, ...more, ...ui }).map(([name, paths]) => [paths.join('|'), name])
  )
  const assets = []
  page.on('request', (req) => {
    if (req.url().startsWith(base + 'icons/')) assets.push(req.url())
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(base + 'fixture.html')
  await page.evaluate(async () => {
    const entries = [
      'appbar',
      'choices',
      'data',
      'feedback',
      'forms',
      'media',
      'mobile',
      'navigation',
      'pickers',
      'reading',
      'social'
    ]
    await Promise.all(entries.map((entry) => import('./' + entry + '.js')))
    document.body.innerHTML = `
      <grow-nav-bar back heading="共享控件"></grow-nav-bar>
      <grow-breadcrumb><a href="/">首页</a><span>标签</span><span>长文</span></grow-breadcrumb>
      <grow-disclosure label="更多信息">内容</grow-disclosure>
      <grow-steps current="2" error><span>提交</span><span>检查</span><span>复核</span></grow-steps>
      <grow-statistic label="访问人数" value="1803" change="-5.4"></grow-statistic>
      <grow-pagination total="200" page-size="10" style="width:600px"></grow-pagination>
      <grow-swipe-action>夏日旅途<button slot="actions">删除</button></grow-swipe-action>
      <grow-tree value="a" items='[{"value":"g","label":"分组","children":[{"value":"a","label":"已选中"}]}]'></grow-tree>
      <grow-table selectable row-key="x" selected-keys='["b"]' columns='[{"key":"name","label":"文章","sortable":true}]'
        rows='[{"x":"a","name":"山水"},{"x":"b","name":"风景"}]'></grow-table>
      <grow-checkbox checked>允许提醒</grow-checkbox>
      <grow-search label="搜索地址"></grow-search>
      <grow-stepper label="数量" value="3"></grow-stepper>
      <grow-rating value="3"></grow-rating>
      <grow-chip selected selectable removable>视频</grow-chip>
      <grow-favorite checked count="9"></grow-favorite>
      <grow-favorite checked icon="bookmark" count="8"></grow-favorite>
      <grow-copy value="新文本" label="复制"></grow-copy>
      <grow-password label="密码" value="12345"></grow-password>
      <grow-select label="挑选" value="x" clearable><option value="x">标签</option></grow-select>
      <grow-date-picker label="拍摄日期"></grow-date-picker>
      <grow-file-picker label="上传"></grow-file-picker>
      <grow-avatar></grow-avatar>
      <grow-alert closable heading="信息">请检查设置</grow-alert>
      <grow-alert tone="error" closable heading="注意">保存失败</grow-alert>
      <grow-result heading="完成"></grow-result>
      <grow-result tone="warning" heading="警告"></grow-result>
      <grow-empty></grow-empty>
      <grow-notice-bar>新公告</grow-notice-bar>
      <grow-image-compare></grow-image-compare>
    `
  })
  // The pager chooses its compact layout in ResizeObserver.
  await page.locator('grow-pagination [part=pages] svg').first().waitFor()
  const report = await page.evaluate((names) => {
    const icons = (el) => Array.from(el.shadowRoot.querySelectorAll('svg'))
    const key = (svg) => names[Array.from(svg.querySelectorAll('path'), (p) => p.getAttribute('d')).join('|')]
    const defects = []
    const paths = []
    for (const host of document.body.children) {
      const nodes = icons(host)
      if (!nodes.length) defects.push(host.localName + ' has no icon')
      for (const svg of nodes) {
        const name = key(svg)
        if (!name || !svg.hasAttribute('data-grow-icon')) defects.push(host.localName + ' unregistered shape')
        if (
          svg.getAttribute('aria-hidden') !== 'true' ||
          svg.getAttribute('focusable') !== 'false' ||
          getComputedStyle(svg).pointerEvents !== 'none'
        )
          defects.push(host.localName + ' interactive decoration')
        for (const path of svg.querySelectorAll('path')) paths.push({ host: host.localName, name, path })
      }
    }
    const root = document.documentElement.style
    for (const [width, cap, join] of [
      [1.75, 'round', 'round'],
      [2.25, 'butt', 'bevel'],
      [3, 'square', 'miter']
    ]) {
      if (cap !== 'round') {
        root.setProperty('--grow-icon-stroke', width)
        root.setProperty('--grow-icon-cap', cap)
        root.setProperty('--grow-icon-join', join)
      }
      for (const { host, name, path } of paths) {
        const style = getComputedStyle(path)
        // Overflow dots stay round in bevel mode to keep subpixel strokes visible.
        const dots = name === 'dots'
        const actual = parseFloat(style.strokeWidth)
        if (
          !(Math.abs(actual - width * (dots ? 1.65 : 1)) < 0.02) ||
          style.strokeLinecap !== (dots ? 'round' : cap) ||
          style.strokeLinejoin !== join
        )
          defects.push([host, name, cap, style.strokeWidth, style.strokeLinecap, style.strokeLinejoin])
      }
    }
    const controls = ['password', 'favorite', 'swipe-action', 'result'].map((tag) =>
      document.querySelector('grow-' + tag)
    )
    const [password, favorite, swipe, result] = controls
    const snapshot = () => controls.map((el) => icons(el).map(key).join('+'))
    const states = [snapshot()]
    for (const active of [true, false]) {
      password.visible = active
      favorite.icon = active ? 'bookmark' : 'heart'
      swipe.open = active
      result.tone = active ? 'error' : 'success'
      states.push(snapshot())
    }
    return { defects, states }
  }, names)
  assert.deepEqual(report.defects, [])
  const initial = ['eye', 'heart+heart', 'dots', 'circleCheck']
  assert.deepEqual(report.states, [initial, ['eyeOff', 'bookmark+bookmark', 'close', 'circleX'], initial])
  await page.emulateMedia({ forcedColors: 'active' })
  if (await page.evaluate(() => matchMedia('(forced-colors:active)').matches)) {
    const inherits = await page
      .locator('grow-alert [part=icon] svg')
      .first()
      .evaluate((svg) => getComputedStyle(svg).color === getComputedStyle(svg.parentElement).color)
    assert.ok(inherits, 'The alert glyph must use system text contrast in forced colors')
  }
  assert.deepEqual(assets, [], 'Static controls must not download the icon catalog or motion runtime')
}
