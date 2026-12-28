import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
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

test('首批来源保留 001 至 033 期的抖音记录、三条独立图标短片及作者站 36 期', () => {
  const issues = new Set(catalog.douyin.items.map((item) => item.issue))
  const demos = new Set(catalog.tips.items.map((item) => item.issue))
  const clips = new Set(catalog.douyin.items.filter((item) => item.issue === null).map((item) => item.id))
  for (let num = 1; num <= 36; num++) {
    const issue = String(num).padStart(3, '0')
    assert(demos.has(issue), `遗漏作者站第 ${issue} 期`)
    if (num <= 33) assert(issues.has(issue), `遗漏抖音第 ${issue} 期`)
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
