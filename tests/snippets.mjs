import assert from 'node:assert/strict'
import { createServer } from 'node:http'

// Each example starts in a new document, without the host site's CSS or
// component registry. This also exercises relative media URLs and module CORS.
export async function testSnippets(page, base) {
  await page.goto(base + '#components')
  await page.locator('[data-filters]').waitFor()
  const snippets = await page.evaluate(async () => {
    const { entries, detail } = await import('./catalog.js')
    const t = document.createElement('template')
    return entries.map((item) => {
      t.innerHTML = detail(item)
      return [item.id, t.content.querySelector('[data-detail] > grow-code').textContent.trim()]
    })
  })
  const html = new Map(snippets)
  const host = createServer((req, res) => {
    const sample = html.get(req.url.slice(1))
    if (!sample) return res.writeHead(204).end()
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(
      '<!doctype html><html lang="zh-CN"><meta name="viewport" content="width=device-width"><title>Demo</title><body>' +
        sample +
        '</body></html>'
    )
  })
  await new Promise((resolve, reject) => host.once('error', reject).listen(0, '127.0.0.1', resolve))
  try {
    await page.setViewportSize({ width: 375, height: 840 })
    const errors = []
    page.on('pageerror', (e) => errors.push([page.url(), e.message]))
    for (const [key, sample] of snippets) {
      assert.ok(
        sample.includes(base) && !sample.includes(base + 'all.js'),
        key + ' runs without a full import'
      )
      if (key === 'select') {
        assert.ok(sample.includes(base + 'choices.js'))
        assert.equal(sample.includes(base + 'grow-ui.js'), false)
      }
      await page.goto('http://127.0.0.1:' + host.address().port + '/' + key)
      const result = await page.evaluate(() => {
        const tags = [...document.querySelectorAll('*')].filter((el) => el.localName.startsWith('grow-'))
        const unknown = tags.filter((el) => !el.matches(':defined')).map((el) => el.localName)
        const visible = tags.some((el) => el.getBoundingClientRect().height > 0)
        const area = document.querySelector('grow-cascader')
        return [unknown, visible, !area || area.options.length > 0]
      })
      assert.deepEqual(result, [[], true, true], key + ' renders standalone')
      assert.deepEqual(errors, [], key + ' runs its setup')
    }
    console.log('   ' + snippets.length + ' examples on a separate origin')
  } finally {
    host.close()
  }
}
