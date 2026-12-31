import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { articleState, compareArticles } from '../scripts/article-state.mjs'
import { compareDouyin, compareTips, validate } from '../scripts/check-sources.mjs'

const file = new URL('../docs/research/sources.json', import.meta.url)
const catalog = JSON.parse(await readFile(file, 'utf8'))
const sample = catalog.douyin.items[0]
const site = catalog.tips.items.slice(0, 2)
const cli = fileURLToPath(new URL('../scripts/check-sources.mjs', import.meta.url))

test('真实目录的站点、关联数和主页缺口分别统计', () => {
  const { douyin, tips } = catalog
  const related = douyin.items.filter((x) => x.issue !== null)
  assert.deepEqual(validate(catalog), {
    known: douyin.items.length,
    gap: douyin.reportedCount - douyin.items.length,
    site: tips.items.length,
    linked: new Set(related.map((x) => x.issue)).size,
    standalone: douyin.items.length - related.length
  })
})

test('前 37 期保留双版对照，另外三条图标短片单独登记', () => {
  const issues = new Set(catalog.douyin.items.map((item) => item.issue))
  const demos = new Set(catalog.tips.items.map((item) => item.issue))
  const clips = new Set(catalog.douyin.items.filter((item) => item.issue === null).map((item) => item.id))
  for (let num = 1; num <= 37; num++) {
    const issue = String(num).padStart(3, '0')
    assert(demos.has(issue), `遗漏作者站第 ${issue} 期`)
    assert(issues.has(issue), `遗漏抖音第 ${issue} 期`)
  }
  for (const [issue, id] of [
    ['036', '7724775274029550883'],
    ['037', '7724775892655951155']
  ]) {
    assert.equal(catalog.douyin.items.find((item) => item.issue === issue)?.id, id)
  }
  for (const id of ['7722515933339684123', '7722577323249159458', '7723963141012702927']) {
    assert(clips.has(id), `遗漏或误关联图标短片 ${id}`)
  }
})

test('离线命令不会请求网络，能在不同工作目录运行', () => {
  const command = spawnSync(
    process.execPath,
    ['--import', 'data:text/javascript,globalThis.fetch=()=>{throw Error("unexpected network")}', cli],
    { cwd: new URL('../docs/', import.meta.url), encoding: 'utf8' }
  )
  assert.equal(command.status, 0, command.stderr)
  assert.match(command.stdout, /抖音已登记/)
})

test('ID、期号、交叉引用、时长、日期和链接不能写错', () => {
  for (const [mutate, hint] of [
    [(c) => c.douyin.items.push(sample), /ID .* 重复/],
    [(c) => c.tips.items.push(site[0]), /期号 .* 重复/],
    [
      (c) => {
        c.douyin.items[0].issue = 'nonexistent'
      },
      /未登记的期号/
    ],
    [
      (c) => {
        c.douyin.items[0].id = Number(sample.id)
      },
      /数字字符串/
    ],
    [
      (c) => {
        c.douyin.items[0].url += '?share=123'
      },
      /链接与 ID/
    ],
    [
      (c) => {
        c.tips.items[0].durationSeconds = 0
      },
      /时长/
    ],
    [
      (c) => {
        c.tips.items[0].publishedAt = '2026-02-31T00:00:00Z'
      },
      /发布时间/
    ],
    [
      (c) => {
        c.checkedOn = '2026-13-01'
      },
      /核对日期/
    ],
    [
      (c) => {
        c.douyin.reportedCount = 0
      },
      /超过主页作品数/
    ]
  ]) {
    const broken = structuredClone(catalog)
    mutate(broken)
    assert.throws(() => validate(broken), hint)
  }
})

test('作者站按期号对照，能识别改题、改址、增减以及空响应', () => {
  assert.deepEqual(compareTips(site, { lang: 'zh', tips: [...site].reverse() }), [])
  const changes = compareTips(site, {
    lang: 'zh',
    tips: [
      { ...site[0], title: '新标题', url: `https://vibedesign.tips/zh/${site[0].issue}-changed/` },
      { issue: '99999', title: '新一期', url: 'https://vibedesign.tips/zh/99999-example/' }
    ]
  })
  for (const tag of ['改题', '改址', '新增', '本次索引未见'])
    assert(changes.some((line) => line.startsWith(tag)))
  assert.throws(() => compareTips(site, { lang: 'zh', tips: [] }), /索引为空/)
  assert.throws(() => compareTips(site, { lang: 'en', tips: site }), /中文索引/)
})

test('手工长链接按字符串 ID 去重，候选链接不计入已核对作品', () => {
  const dy = { items: [sample], reportedCount: 2 }
  const fresh = '9999999999999999999'
  const result = compareDouyin(dy, {
    reportedCount: 4,
    items: [
      sample.url,
      `${sample.url}?share=abc`,
      { url: `https://www.iesdouyin.com/share/video/${sample.id}/` },
      `${catalog.douyin.profile}?modal_id=${sample.id}`,
      `https://www.douyin.com/video/${fresh}`
    ]
  })
  assert.deepEqual(result, { reported: 4, fresh: [fresh], duplicates: 3, absent: 0, gap: 3, unidentified: 2 })
  assert.equal(dy.items.length, 1)
  assert.equal(compareDouyin(dy, []).absent, 1)
  for (const bad of [
    'https://v.douyin.com/short/',
    'https://www.douyin.com.example.org/video/9999999999999999999',
    42
  ]) {
    assert.throws(() => compareDouyin(dy, [bad]), /长链接/)
  }
})

test('每期都有正文和演示指纹，仓库不保留作者的整篇文章', async () => {
  const saved = JSON.parse(
    await readFile(new URL('../docs/research/revisions.json', import.meta.url), 'utf8')
  )
  assert.deepEqual(Object.keys(saved).sort(), catalog.tips.items.map((t) => t.issue).sort())
  for (const v of Object.values(saved)) {
    assert.deepEqual(Object.keys(v), ['article', 'demo'])
    for (const digest of Object.values(v)) assert.match(digest, /^[0-9a-f]{64}$/)
  }
})

test('正文、示例和演示可以分开发现变化，忽略播放查询参数、热度和相邻期号', () => {
  const tip = site[0]
  const fixture = `<script type="application/ld+json">{"@graph":[{"@type":"TechArticle","headline":"例","url":"${tip.url}"},{"@type":"VideoObject","contentUrl":"https://vibedesign.tips/_app/film.mp4?session=test","uploadDate":"2026-01-01","duration":"PT25S"}]}</script>
  <article><div>12 次阅读</div><section class="sheet-notes"><p>保留<span>位置</span></p></section>
  <section><pre>width: 20px</pre></section><nav>上一篇</nav></article>`
  const current = (html) => ({ [tip.issue]: articleState(tip, html) })
  const old = current(fixture)
  const diff = (html) => compareArticles([tip], old, current(html))
  assert.deepEqual(
    diff(fixture.replace('12 次', '25 次').replace('上一篇', '下一篇').replace('session=test', 'updated=1')),
    []
  )
  assert.match(diff(fixture.replace('位置', '形状'))[0], /正文/)
  assert.match(diff(fixture.replace('20px', '30px'))[0], /示例/)
  assert.match(diff(fixture.replace('film.mp4', 'clip.mp4'))[0], /演示/)
  assert.match(diff(fixture.replace('PT25S', 'PT27S'))[0], /时长/)
  assert.throws(() => current(fixture.replace('sheet-notes', 'changed')), /正文/)
  assert.throws(() => current(fixture.replace(tip.url, 'https://example.org')), /页面与期号/)
  assert.throws(() => current(fixture.replace('VideoObject', 'NewObject')), /演示元数据/)
  assert.match(compareArticles([tip], {}, old)[0], /未记录/)
})
