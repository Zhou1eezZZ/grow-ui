import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'

// Open actual downloaded files, without a site router or a development server on their own origin.
export async function testDownloads(page, base) {
  const directory = await mkdtemp(join(tmpdir(), 'grow-examples-'))
  const privateText = 'preview-only-sample-draft'
  try {
    for (const key of ['shop', 'album', 'chat', 'stay', 'post', 'music']) {
      await page.goto(base + '#scenes/' + key)
      await page.locator('[data-case="' + key + '"]').waitFor()
      if (key === 'post' || key === 'chat')
        await page.locator('#liveScene grow-textarea textarea').fill(privateText)
      const wait = page.waitForEvent('download')
      await page.locator('[data-export-scene]').click()
      const download = await wait
      const name = download.suggestedFilename()
      assert.equal(name, 'grow-ui-' + key + '.html')
      const target = join(directory, name)
      await download.saveAs(target)
      const contents = await readFile(target, 'utf8')
      assert.ok(
        !contents.includes(privateText) && !contents.includes('blob:') && contents.includes('function bind(')
      )
      await page.goto(pathToFileURL(target).href)
      const demo = page.locator('#liveScene')
      const missing = await page.evaluate(() =>
        [...document.querySelectorAll(':not(:defined)')].map((el) => el.localName)
      )
      assert.deepEqual(missing, [], key + ' is self-contained')
      if (key === 'shop') {
        await demo.getByRole('button', { name: '领取', exact: true }).click()
        assert.equal(await demo.locator('grow-cart-bar').evaluate((el) => el.amount), 749)
      } else if (key === 'album') {
        await demo.locator('grow-carousel').evaluate((el) => el.next())
        await page.waitForFunction(() => document.querySelector('#photoName').textContent === '潮水来信')
      } else if (key === 'chat') {
        await demo.locator('[data-fill]').click()
        assert.equal(await demo.locator('textarea').inputValue(), '好呀，几点见？')
      } else if (key === 'stay') {
        await demo.locator('#resetStay').click()
        assert.equal(await demo.locator('grow-price').isHidden(), true)
      } else if (key === 'post') {
        await demo.locator('#previewPost').click()
        await demo.locator('#postCaption').waitFor()
        assert.match(await demo.locator('#postCaption').innerText(), /山谷/)
      } else {
        await demo.getByRole('switch').click()
        assert.ok(await demo.locator('grow-audio').evaluate((el) => el.media.loop))
      }
      console.log('   opened ' + name)
    }
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
}
