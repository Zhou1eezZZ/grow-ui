import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'

const dir = new URL('../docs/research/', import.meta.url)
test('每一期文章与每件抖音作品均有相应的分期笔记', async () => {
  const sources = JSON.parse(await readFile(new URL('sources.json', dir), 'utf8'))
  const files = (await readdir(dir)).filter((f) => /^(?:\d+-\d+|icons)\.md$/.test(f))
  const notes = (await Promise.all(files.map((f) => readFile(new URL(f, dir), 'utf8')))).join('\n')
  const sections = notes.split(/^## /m).slice(1)
  for (const { issue, url } of sources.tips.items) {
    const matches = sections.filter((section) => section.startsWith(issue + ' ·'))
    assert.equal(matches.length, 1, issue)
    assert.ok(matches[0].includes(url), issue + ' 缺作者站链接')
  }
  for (const { issue, url, id } of sources.douyin.items) {
    const note = sections.find((section) => section.includes(url))
    assert.ok(note, id + ' 缺抖音链接')
    if (issue) assert.ok(note.startsWith(issue + ' ·'), id + ' 所属章节与期号不一致')
  }
})
