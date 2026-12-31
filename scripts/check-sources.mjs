#!/usr/bin/env node
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { checkArticles, compareArticles } from './article-state.mjs'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

const sources = new URL('../docs/research/sources.json', import.meta.url)
const index = 'https://vibedesign.tips/api/search?list=1&lang=zh'
const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const titleOk = (value) => typeof value === 'string' && value.trim() && !/[\u0000-\u001f\u007f]/u.test(value)
const dayOk = (value) =>
  typeof value === 'string' &&
  /^\d{4}-\d\d-\d\d$/.test(value) &&
  Number.isFinite(Date.parse(value)) &&
  new Date(value).toISOString().startsWith(value)
const countOk = (value) => Number.isSafeInteger(value) && value >= 0

function checkMedia(item, name) {
  assert(titleOk(item.title), `${name} 标题为空或包含控制字符`)
  assert(Number.isFinite(item.durationSeconds) && item.durationSeconds > 0, `${name} 时长无效`)
  const date = item.publishedAt
  assert(
    typeof date === 'string' &&
      dayOk(date.slice(0, 10)) &&
      /T\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(date) &&
      Number.isFinite(Date.parse(date)),
    `${name} 发布时间应为带时区的 ISO 8601 时间`
  )
}

function tipMap(items) {
  assert(Array.isArray(items) && items.length, '作者站索引为空，请检查响应格式')
  const map = new Map()
  for (const item of items) {
    const { issue, title, url } = item
    assert(
      typeof issue === 'string' && /^\d{3,}$/.test(issue) && Number(issue) > 0,
      '期号应为带前导零的字符串'
    )
    assert(!map.has(issue), `作者站期号 ${issue} 重复`)
    assert(titleOk(title), `作者站 ${issue} 标题无效`)
    const match = /^https:\/\/vibedesign\.tips\/zh\/(\d+)-[a-z0-9-]+\/$/.exec(url)
    assert(typeof url === 'string' && match?.[1] === issue, `作者站 ${issue} 链接与期号不符`)
    map.set(issue, item)
  }
  return map
}

export function validate(data) {
  const { author, checkedOn, douyin, tips } = data
  assert(data.schemaVersion === 1 && dayOk(checkedOn), '清单版本或核对日期无效')
  assert(titleOk(author?.name) && titleOk(author?.handle), '作者信息缺失')
  assert(
    typeof douyin.profile === 'string' && /^https:\/\/www\.douyin\.com\/user\/[\w-]+$/.test(douyin.profile),
    '抖音作者主页链接无效'
  )
  assert(tips.home === 'https://vibedesign.tips/zh/' && tips.index === index, '作者站来源地址无效')
  assert(Array.isArray(douyin.items) && countOk(douyin.reportedCount), '抖音目录或主页作品数无效')
  const site = tipMap(tips.items)
  for (const [issue, item] of site) checkMedia(item, issue)
  const ids = new Set(),
    linked = new Set()
  let standalone = 0
  for (const item of douyin.items) {
    const { id, issue, url } = item
    assert(typeof id === 'string' && /^\d{15,22}$/.test(id), '抖音 ID 必须是数字字符串')
    assert(!ids.has(id), `抖音 ID ${id} 重复`)
    assert(url === `https://www.douyin.com/video/${id}`, `抖音 ${id} 链接与 ID 不符`)
    checkMedia(item, id)
    ids.add(id)
    if (issue !== null) {
      assert(site.has(issue), `抖音 ${id} 引用了未登记的期号 ${issue}`)
      linked.add(issue)
    } else standalone++
  }
  assert(ids.size <= douyin.reportedCount, '登记数量超过主页作品数，需核查时间与可见范围')
  return {
    known: ids.size,
    gap: douyin.reportedCount - ids.size,
    site: site.size,
    linked: linked.size,
    standalone
  }
}

export function compareTips(saved, response) {
  assert(response?.lang === 'zh', '作者站未返回中文索引')
  const before = tipMap(saved),
    after = tipMap(response.tips)
  const changes = []
  for (const [issue, item] of after) {
    const old = before.get(issue)
    if (!old) changes.push(`新增 ${issue}《${item.title}》 ${item.url}`)
    else {
      if (old.title !== item.title) changes.push(`改题 ${issue}《${old.title}》→《${item.title}》`)
      if (old.url !== item.url) changes.push(`改址 ${issue} ${item.url}`)
    }
  }
  for (const [issue, item] of before) {
    if (!after.has(issue)) changes.push(`本次索引未见 ${issue}《${item.title}》，请核实是否下架`)
  }
  return changes
}

// 仅从输入提取公开作品 ID。忽略分享参数，拒绝需要联网展开的短链接。
function publicId(value, position) {
  const raw = typeof value === 'string' ? value : value?.url
  const fail = `第 ${position} 条须填写抖音作品长链接，例如 https://www.douyin.com/video/7721496066662599999`
  assert(typeof raw === 'string' && URL.canParse(raw), fail)
  const url = new URL(raw)
  assert(url.protocol === 'https:' && !url.username && !url.password && !url.port, fail)
  let id
  if (url.hostname === 'www.douyin.com' || url.hostname === 'douyin.com') {
    id = /^\/video\/(\d{15,22})\/?$/.exec(url.pathname)?.[1]
    if (/^\/user\/[\w-]+\/?$/.test(url.pathname)) id = url.searchParams.get('modal_id')
  } else if (url.hostname === 'www.iesdouyin.com') {
    id = /^\/share\/video\/(\d{15,22})\/?$/.exec(url.pathname)?.[1]
  }
  assert(/^\d{15,22}$/.test(id), fail)
  return id
}

export function compareDouyin(saved, input) {
  const rows = Array.isArray(input) ? input : input?.items
  const reported = input?.reportedCount ?? saved.reportedCount
  assert(
    Array.isArray(rows) && countOk(reported),
    '手工清单应为链接数组，或含 items 数组和可选 reportedCount 的对象'
  )
  const known = new Set(saved.items.map((item) => item.id))
  const seen = new Set(rows.map((item, i) => publicId(item, i + 1)))
  const fresh = [...seen].filter((id) => !known.has(id))
  return {
    reported,
    fresh,
    duplicates: rows.length - seen.size,
    absent: [...known].filter((id) => !seen.has(id)).length,
    gap: reported - known.size,
    unidentified: reported - known.size - fresh.length
  }
}

async function main() {
  const { values } = parseArgs({
    options: {
      online: { type: 'boolean' },
      articles: { type: 'boolean' },
      snapshot: { type: 'string' },
      douyin: { type: 'string' },
      help: { type: 'boolean', short: 'h' }
    }
  })
  if (values.help)
    return console.log(
      'node scripts/check-sources.mjs [--online] [--douyin links.json] [--articles [--snapshot 新文件.json]]\n默认离线核对。--online 只读作者站中文目录。--douyin 只比对本地长链接。--articles 逐页比对正文与演示元数据。--snapshot 另存候选指纹。'
    )
  assert(values.snapshot === undefined || values.articles, '--snapshot 需要同时指定 --articles')
  const data = await readJson(sources)
  const { known, gap, site, linked, standalone } = validate(data)
  console.log(`${data.checkedOn} · ${data.author.name} @${data.author.handle}`)
  console.log(
    `抖音已登记 ${known}/${data.douyin.reportedCount} 件，缺口 ${gap} 件。作者站 ${site} 期，关联 ${linked} 期，独立抖音作品 ${standalone} 件。`
  )
  let changed = false
  if (values.douyin !== undefined) {
    const diff = compareDouyin(data.douyin, await readJson(values.douyin))
    console.log(
      `手工清单重复 ${diff.duplicates} 条，新增待核 ${diff.fresh.length} 条，未列出已登记作品 ${diff.absent} 条。`
    )
    for (const id of diff.fresh) console.log(`待核 https://www.douyin.com/video/${id}`)
    if (diff.unidentified < 0) console.log('合并后的链接数超过主页作品数，请核对作者、日期及可见范围。')
    else
      console.log(
        `按主页 ${diff.reported} 件计算，仍需核对 ${diff.gap} 件，其中尚缺链接 ${diff.unidentified} 件。`
      )
    changed = diff.fresh.length > 0 || diff.reported !== data.douyin.reportedCount
  }
  if (values.online || values.articles) {
    const res = await fetch(index, { redirect: 'error', signal: AbortSignal.timeout(20000) })
    assert(res.ok, `作者站请求失败，HTTP ${res.status}`)
    const changes = compareTips(data.tips.items, await res.json())
    for (const line of changes) console.log(line)
    if (!changes.length) console.log('作者站期号、标题、链接均未变化。')
    changed ||= changes.length > 0
  }
  if (values.articles) {
    const saved = await readJson(new URL('../docs/research/revisions.json', import.meta.url))
    const current = await checkArticles(data.tips.items)
    const changes = compareArticles(data.tips.items, saved, current)
    for (const line of changes) console.log(line)
    if (!changes.length) console.log('作者站 ' + site + ' 期正文、示例与演示元数据均与指纹记录一致。')
    if (values.snapshot !== undefined) {
      await writeFile(values.snapshot, JSON.stringify(current, null, 2) + '\n', { flag: 'wx' })
      console.log('候选指纹已写入 ' + values.snapshot + '，核对原文与演示后再更新基线。')
    }
    changed ||= changes.length > 0
  }
  if (changed) process.exitCode = 2
}

if (import.meta.main ?? (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)) {
  main().catch((error) => {
    console.error(`来源检查失败 · ${error.message}`)
    process.exitCode = 1
  })
}
