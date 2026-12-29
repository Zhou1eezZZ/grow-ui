import assert from 'node:assert/strict'

export async function testLoading(page, base) {
  const url = base + 'bare.html'
  await page.goto(url)
  const names = await page.evaluate(async () => {
    const { modules } = await (await fetch('./manifest.json')).json()
    const all = await import('./all.js')
    for (const name of Object.keys(modules)) {
      const type = customElements.get(name)
      if (!type || !Object.values(all).includes(type)) throw Error('Missing class ' + name)
      const node = document.createElement(name)
      if (!(node instanceof type)) throw Error('Constructor failed ' + name)
    }
    document.body.innerHTML =
      '<grow-stack><grow-cascader></grow-cascader><grow-button>收藏</grow-button></grow-stack>'
    return Object.keys(modules)
  })
  assert.ok(names.length > 90)
  const tags = new Set(names)
  assert.ok(tags.has('grow-cascader') && tags.has('grow-menu') && tags.has('grow-select'))
  await page.goto(url)
  const requests = []
  page.on('request', (r) => {
    if (r.url().endsWith('.js')) requests.push(r.url().split('/').at(-1))
  })
  const early = await page.evaluate(async () => {
    document.body.innerHTML =
      '<grow-stack><grow-cascader name="city" label="地址"></grow-cascader></grow-stack>'
    const area = document.querySelector('grow-cascader')
    area.options = [{ value: 'zj', label: '浙江', children: [{ value: 'hz', label: '杭州' }] }]
    area.value = 'hz'
    const api = await import('./auto.js')
    window.autoload = api
    await customElements.whenDefined('grow-cascader')
    await customElements.whenDefined('grow-stack')
    return [area.path, area.labels, Boolean(customElements.get('grow-bloom'))]
  })
  assert.deepEqual(early, [['zj', 'hz'], ['浙江', '杭州'], false])
  assert.deepEqual([...requests].sort(), ['auto.js', 'choices.js', 'layout.js'])
  await page.evaluate(() => {
    document
      .querySelector('grow-stack')
      .insertAdjacentHTML(
        'beforeend',
        '<grow-stepper value="2"></grow-stepper><grow-rating value="3"></grow-rating>'
      )
  })
  await page.waitForFunction(
    () => customElements.get('grow-rating') && document.querySelector('grow-stepper').value === '2'
  )
  assert.equal(requests.filter((x) => x === 'forms.js').length, 1)
  assert.equal(await page.locator('#grow-ui-tokens').count(), 1)
  await page.evaluate(async () => {
    window.autoload.stop()
    await window.autoload.register('favorite', 'grow-avatar')
    const host = document.createElement('div')
    document.body.append(host)
    const root = host.attachShadow({ mode: 'open' })
    root.innerHTML = '<grow-price amount="32"></grow-price>'
    await window.autoload.scan(root)
    document.body.insertAdjacentHTML('beforeend', '<grow-bloom paused></grow-bloom>')
  })
  assert.ok(
    await page.evaluate(() => !!customElements.get('grow-price') && !customElements.get('grow-bloom'))
  )
  assert.deepEqual(
    await page.evaluate(async () => {
      try {
        await window.autoload.register('does-not-exist')
      } catch (e) {
        return [e.name, customElements.get('grow-does-not-exist') === undefined]
      }
    }),
    ['TypeError', true]
  )

  await page.goto(url)
  const assigned = await page.evaluate(async () => {
    const api = await import('./auto.js')
    api.stop()
    const box = document.createElement('section')
    document.body.append(box)
    box.innerHTML = '<grow-switch></grow-switch><grow-table></grow-table><grow-icon></grow-icon>'
    const [flag, table, icon] = box.children
    flag.checked = true
    table.columns = [{ key: 'book', label: '书单' }]
    table.rows = [{ book: '春天' }]
    icon.name = 'cart'
    flag.externalData = 'kept'
    await api.scan(box)
    return [
      flag.shadowRoot.querySelector('input').checked,
      flag.externalData,
      table.shadowRoot.textContent.includes('春天'),
      !!icon.shadowRoot.querySelector('path').getAttribute('d'),
      Object.hasOwn(table, 'rows')
    ]
  })
  assert.deepEqual(assigned, [true, 'kept', true, true, false])
}
