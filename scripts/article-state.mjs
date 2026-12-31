import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'

// Only non-reversible fingerprints of public editorial content leave memory.
// Ignore the site's counters, prompts to sign in and previous/next navigation.
const digest = (s) => createHash('sha256').update(s).digest('hex')
const text = (html) =>
  html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|svg|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<\/?(?:p|li|td|th|br|h[1-6])\b[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/gu, ' ')
    .trim()

export function articleState(tip, html) {
  const label = '作者站 ' + tip.issue
  const body = /<article\b[^>]*>([\s\S]+?)<\/article>/i.exec(html)?.[1] || ''
  const notes = /<section\b[^>]*class=["']sheet-notes["'][^>]*>([\s\S]+?)<\/section>/i.exec(body)?.[1]
  assert(notes && text(notes), label + ' 未找到正文，请检查页面结构')
  const examples = Array.from(body.matchAll(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi), (m) => text(m[1]))
  const graph = Array.from(
    html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi),
    (m) => JSON.parse(m[1])
  ).flatMap((data) => data['@graph'] ?? data)
  const article = graph.find((x) => x['@type'] === 'TechArticle')
  const video = graph.find((x) => x['@type'] === 'VideoObject')
  assert.equal(article?.url, tip.url, label + ' 页面与期号不匹配')
  assert(video?.uploadDate && video.duration && video.contentUrl, label + ' 缺少演示元数据')
  const src = new URL(video.contentUrl, tip.url)
  return {
    article: digest(JSON.stringify([article.headline, text(notes), ...examples])),
    demo: digest(JSON.stringify([src.origin, src.pathname, video.uploadDate, video.duration]))
  }
}
export function compareArticles(tips, saved, current) {
  const changes = []
  for (const { issue } of tips) {
    if (!saved[issue]) {
      changes.push('未记录 ' + issue + ' 的正文与演示指纹')
      continue
    }
    if (current[issue].article !== saved[issue].article) changes.push('正文或示例变化 ' + issue)
    if (current[issue].demo !== saved[issue].demo) changes.push('演示地址、日期或时长变化 ' + issue)
  }
  return changes
}

// The caller has already validated the exact origin and issue of every URL.
// Keep a low request rate. Stop on errors rather than treating missing data as edits.
export async function checkArticles(tips) {
  const pairs = []
  for (const tip of tips) {
    const res = await fetch(tip.url, { redirect: 'error', signal: AbortSignal.timeout(20000) })
    assert(res.ok, '作者站 ' + tip.issue + ' 请求失败，HTTP ' + res.status)
    pairs.push([tip.issue, articleState(tip, await res.text())])
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  return Object.fromEntries(pairs)
}
