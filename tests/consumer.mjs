import assert from 'node:assert/strict'
import { createServer } from 'node:http'

// Copy the real documentation example into a separate origin without a
// bundler. Asset URLs, CORS and event handlers all need to work there.
export async function testConsumer(page, base) {
  let sample
  const client = createServer((_req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(sample)
  })
  await new Promise((resolve, reject) => client.once('error', reject).listen(0, '127.0.0.1', resolve))
  try {
    await page.goto(base + '#components/button')
    const panel = page.locator('[data-example-code]')
    await panel.waitFor()
    assert.equal(await panel.getAttribute('language'), 'React')
    await page.locator('[data-tech-tabs]').getByRole('radio', { name: 'HTML' }).click()
    const html = await panel.evaluate((el) => el.code)
    assert.ok(html.includes(base + 'grow-ui.js'))
    sample = html
    await page.goto('http://127.0.0.1:' + client.address().port + '/example.html')
    await page.getByRole('button', { name: '关注', exact: true }).click()
    await page.getByRole('button', { name: '收藏', exact: true }).click()
    assert.equal(await page.locator('#follow').innerText(), '已关注')
    assert.equal(await page.locator('#like').innerText(), '已收藏')
    const reactivate = await page.getByRole('button', { name: '已关注', pressed: true }).count()
    assert.equal(reactivate, 1)
  } finally {
    client.close()
  }
}
