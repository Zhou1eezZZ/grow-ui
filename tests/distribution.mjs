import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { serve } from '../scripts/serve.mjs'
import { needs, componentName } from '../scripts/entries.mjs'

export async function testDistribution(page) {
  const site = await serve({ dir: 'dist', test: true })
  const map = JSON.parse(await readFile('public/manifest.json', 'utf8')).modules
  try {
    // Separate documents force both entry orders through the global registry.
    // Include one mixed browser/ESM combination to protect incremental upgrades.
    for (const base of [
      ['./', './', true],
      ['./', './', false],
      ['./esm/', './esm/', false],
      ['./esm/', './', true],
      ['./', './esm/', false]
    ]) {
      await page.goto(site.url + 'bare.html')
      const results = await page.evaluate(
        async ({ base, map }) => {
          const [one, two, allFirst] = base
          if (allFirst) await import(one + 'all.js')
          const controls = Object.entries(map)
          const entryIds = [...new Set(Object.values(map))]
          const modules = {}
          for (const name of entryIds) modules[name] = await import((allFirst ? two : one) + name + '.js')
          const all = await import(two + 'all.js')
          const failures = []
          for (const [tag, group] of controls) {
            const ctor = customElements.get(tag)
            const name = tag
              .split('-')
              .map((k) => k[0].toUpperCase() + k.slice(1))
              .join('')
            if (!ctor || modules[group][name] !== ctor || all[name] !== ctor) failures.push(tag + ' class')
            if (!(document.createElement(tag) instanceof ctor) || !(new ctor() instanceof ctor))
              failures.push(tag + ' constructor')
          }
          const icon = document.createElement('grow-icon')
          icon.name = 'heart'
          document.body.append(icon)
          icon.play()
          return [failures, document.querySelectorAll('#grow-ui-tokens').length]
        },
        { base, map }
      )
      assert.deepEqual(results, [[], 1], base.join(' '))
      await page.waitForFunction(
        () => document.querySelector('grow-icon').shadowRoot.getAnimations().length > 0
      )
    }
    await page.goto(site.url + 'bare.html')
    const cases = Object.keys(map).map((tag) => ({ name: componentName(tag), tag }))
    // Each module runs in an empty realm. Deleting one tag from a registry is
    // impossible, so a shared fixture could conceal unwanted registrations.
    const failures = await page.evaluate(
      async ({ cases, needs }) => {
        const failures = []
        async function probe({ tag, name }, prefix) {
          const frame = document.createElement('iframe')
          frame.style.display = 'none'
          const ready = new Promise((done) => {
            frame.onload = done
          })
          frame.srcdoc = '<script>window.load=url=>import(url)</script>'
          document.body.append(frame)
          try {
            await ready
            const w = frame.contentWindow
            const registrations = []
            const define = w.customElements.define.bind(w.customElements)
            w.customElements.define = (tag, C) => {
              registrations.push(tag)
              define(tag, C)
            }
            const id = tag.slice(5)
            const module = await w.load(new URL(prefix + id + '.js', location.href).href)
            const control = w.document.createElement(tag)
            w.document.body.append(control)
            if (!module[name] || !(control instanceof module[name]))
              failures.push(tag + ' invalid constructor')
            const expected = [tag, ...(needs[id] || []).map((n) => 'grow-' + n)]
            if (id === 'reactions') expected.push('grow-icon')
            if (registrations.sort().join() !== expected.sort().join())
              failures.push([tag, expected, registrations])
            control.remove()
          } catch (error) {
            failures.push([tag, error.message])
          } finally {
            frame.remove()
          }
        }
        for (const prefix of ['./esm/register/', './register/'])
          for (let i = 0; i < cases.length; i += 5)
            await Promise.all(cases.slice(i, i + 5).map((item) => probe(item, prefix)))
        return failures
      },
      { cases, needs }
    )
    assert.deepEqual(failures, [])
    // The two independently importable controls also share one calendar.
    await page.goto(site.url + 'bare.html')
    await page.evaluate(async () => {
      await Promise.all([import('./esm/register/stepper.js'), import('./esm/register/date-picker.js')])
      document.body.innerHTML =
        '<grow-stepper value="2"></grow-stepper><grow-date-picker value="2028-02-01"></grow-date-picker>'
    })
    await page.locator('[part=increment]').click()
    assert.equal(await page.locator('grow-stepper').evaluate((el) => el.value), '3')
    await page.locator('grow-date-picker button[part=control]').click()
    await page.locator('[data-date="2028-02-29"]').click()
    assert.equal(await page.locator('grow-date-picker').evaluate((el) => el.value), '2028-02-29')
  } finally {
    site.close()
  }
}
