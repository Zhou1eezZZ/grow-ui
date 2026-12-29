import assert from 'node:assert/strict'

// Start in a legacy document to exercise late installation and nested scopes.
export async function testI18n(page, base) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(base + 'fixture.html')
  await page.evaluate(async () => {
    await Promise.all(
      ['forms', 'pickers', 'choices', 'flyouts', 'mobile', 'appbar', 'commerce'].map(
        (name) => import('./' + name + '.js')
      )
    )
    document.documentElement.lang = 'en-US'
    document.body.innerHTML = `
     <form id="scope" style="max-width:340px;display:grid;gap:12px;margin:auto">
       <grow-date-picker id="day" name="day" value="2027-03-14"></grow-date-picker>
       <grow-calendar id="cal" month="2027-03" value="2027-03-14"></grow-calendar>
       <grow-calendar id="fr" locale="fr-FR" month="2027-03"></grow-calendar>
       <grow-price id="amount" locale="de-DE" currency="EUR" amount="12.99"></grow-price>
       <grow-input id="mail" type="email" required name="email"></grow-input>
       <grow-password id="secret" strength required></grow-password>
       <grow-range id="range" min="0" max="50"></grow-range>
       <grow-pin-input id="pin" required length="6"></grow-pin-input>
       <grow-stepper id="qty" required min="1" max="4"></grow-stepper>
       <grow-tag-input id="tags" required value="Paris"></grow-tag-input>
       <grow-rating id="stars" required clearable></grow-rating>
       <grow-keypad id="money" name="cost" precision="2" max="12" required></grow-keypad>
       <grow-color-picker id="hex" value="#ACBCDD"></grow-color-picker>
       <grow-select name="choice" id="select" searchable clearable required>
          <option value="a">Apple</option><option value="b">Berry</option>
       </grow-select>
       <grow-cascader id="area" name="area" clearable searchable required></grow-cascader>
       <grow-autocomplete id="auto" options='["Paris","London"]'></grow-autocomplete>
       <grow-menu id="menu"></grow-menu>
       <grow-popconfirm id="confirm"></grow-popconfirm>
       <grow-dialog id="dialog"></grow-dialog>
       <grow-picker id="picker"><option value="a">Apple</option><option value="b">Berry</option></grow-picker>
       <grow-toast id="toast"></grow-toast>
       <section lang="zh-CN" id="inner"><grow-search id="inner-search"></grow-search></section>
       <section id="host"></section>
     </form>`
    const options = [
      {
        label: 'Europe',
        value: 'eu',
        children: [
          { label: 'Paris', value: 'par' },
          { label: 'Rome', value: 'rom' }
        ]
      }
    ]
    document.querySelector('#area').options = options
    document.querySelector('#menu').options = options
    const root = document.querySelector('#host').attachShadow({ mode: 'closed' })
    root.innerHTML = '<section><grow-search></grow-search></section>'
    window.nested = root.querySelector('grow-search')
    window.changes = []
    document.querySelector('#scope').addEventListener('change', (e) => changes.push(e.target.id))
  })
  const loc = (s) => page.locator(s)
  const aria = (selector) => loc(selector).getAttribute('aria-label')
  const set = (lang, selector = 'html') =>
    page.evaluate(
      ([lang, css]) => window.pack.setLanguage(lang, document.querySelector(css)),
      [lang, selector]
    )
  const prop = (sel, key) => loc(sel).evaluate((el, k) => el[k], key)
  const data = () => page.evaluate(() => Object.fromEntries(new FormData(document.querySelector('form'))))
  const before = await data()
  const formatted = await prop('#amount', 'formatted')
  const nested = () =>
    page.evaluate(() => window.nested.shadowRoot.querySelector('[part=search]').getAttribute('aria-label'))
  assert.equal(await aria('#cal [part=next]'), '下个月')
  assert.equal(await nested(), '搜索')
  await page.evaluate(async () => {
    window.pack = await import('./i18n.js')
  })
  assert.equal(await aria('#cal [part=next]'), 'Next month')
  assert.equal(await nested(), 'Search')
  assert.equal(await aria('#inner-search [part=search]'), '搜索')
  assert.equal(await aria('#fr [part=month-trigger]'), 'Choose a month, mars')
  await set('zh-Hans', '#scope')
  assert.equal(await aria('#fr [part=month-trigger]'), '选择月份，mars')
  assert.equal(await nested(), '搜索')
  await set('en', '#host')
  assert.equal(await nested(), 'Search')
  await set(null, '#host')
  assert.equal(await nested(), '搜索')
  await page.evaluate(() => document.querySelector('#scope').removeAttribute('lang'))
  await page.waitForFunction(
    () =>
      document.querySelector('#cal').shadowRoot.querySelector('[part=next]').getAttribute('aria-label') ===
      'Next month'
  )
  assert.equal(await prop('#amount', 'formatted'), formatted)
  assert.deepEqual(await data(), before)
  assert.deepEqual(await page.evaluate(() => changes.splice(0)), [])

  // Verify native and custom validation text while respecting explicit app errors.
  assert.equal(await prop('#mail', 'validationMessage'), 'Complete this field.')
  await loc('#mail input').fill('broken')
  assert.match(await prop('#mail', 'validationMessage'), /email address/)
  await set('zh', '#mail')
  assert.match(await prop('#mail', 'validationMessage'), /邮箱地址/)
  await loc('#mail').evaluate((el) => el.setCustomValidity('业务校验'))
  await set('en', '#mail')
  assert.equal(await prop('#mail', 'validationMessage'), '业务校验')
  await loc('#mail').evaluate((el) => el.setCustomValidity(''))
  await loc('#mail input').fill('abc@example.test')
  assert.equal((await data()).email, 'abc@example.test')
  assert.equal(await aria('#range input[part=lower]'), 'Lower bound')
  assert.equal(await aria('#tags [part=tag]'), 'Remove tag Paris')
  assert.equal(await loc('#stars input').first().getAttribute('aria-label'), '1 star')
  assert.equal(await loc('#stars input').last().getAttribute('aria-label'), '5 stars')
  assert.equal(await prop('#stars', 'validationMessage'), 'Choose a rating.')
  assert.match(await prop('#pin', 'validationMessage'), /verification code/)
  await loc('#qty input').fill('9')
  assert.equal(await prop('#qty', 'validationMessage'), 'The maximum is 4')
  await loc('#secret input').fill('ab')
  assert.equal(await loc('#secret [part=strength]').getAttribute('aria-valuetext'), 'Weak')
  await loc('#secret [part=toggle]').click()
  assert.equal(await aria('#secret [part=toggle]'), 'Hide password')
  await set('zh-CN', '#secret')
  assert.equal(await aria('#secret [part=toggle]'), '隐藏密码')
  assert.equal(await prop('#secret', 'visible'), true)

  // The same calendar moves forward on ArrowLeft in RTL, including the one
  // inside the date picker's shadow tree. A language change keeps its draft.
  await page.evaluate(() => (document.querySelector('#scope').dir = 'rtl'))
  await loc('#cal [data-date="2027-03-14"]').press('ArrowLeft')
  assert.equal(await loc('#cal').evaluate((el) => el.shadowRoot.activeElement.dataset.date), '2027-03-15')
  await page.keyboard.press('Enter')
  assert.equal(await prop('#cal', 'value'), '2027-03-15')
  await loc('#day [part=control]').press('ArrowDown')
  const popup = loc('#day grow-calendar')
  await popup.waitFor()
  assert.equal(await loc('#day [part=cancel]').innerText(), 'Cancel')
  await loc('#day [part=year-trigger]').click()
  const year = loc('#day [part=year-input]')
  await year.fill('2028')
  await set('zh-CN', '#day')
  assert.equal(await year.inputValue(), '2028')
  assert.equal(await loc('#day [part=cancel]').innerText(), '取消')
  await set(null, '#day')
  assert.equal(await year.getAttribute('placeholder'), 'Enter year')
  assert.equal(await prop('#day', 'open'), true)
  await year.press('Enter')
  await loc('#day [data-month="2028-02"]').click()
  await loc('#day [data-date="2028-02-29"]').click()
  assert.equal((await data()).day, '2028-02-29')

  // In-place updates avoid destroying the composition session and caret.
  const search = loc('#select [part=search]')
  await loc('#select [part=trigger]').click()
  await search.fill('banana')
  await search.evaluate((el) => el.setSelectionRange(1, 4))
  await set('zh-CN', '#select')
  assert.equal(await search.getAttribute('placeholder'), '搜索选项')
  assert.deepEqual(
    await search.evaluate((el) => [el.matches(':focus'), el.value, el.selectionStart, el.selectionEnd]),
    [true, 'banana', 1, 4]
  )
  await set(null, '#select')
  assert.equal(await loc('#select [part=empty]').textContent(), 'No matching options')
  await search.fill('Berry')
  await search.press('ArrowDown')
  await page.keyboard.press('Enter')
  assert.equal((await data()).choice, 'b')
  await loc('#area [part=trigger]').press('ArrowDown')
  await loc('#area [part=search]').press('ArrowDown')
  await page.keyboard.press('ArrowLeft')
  await loc('#area [part=item]:focus').filter({ hasText: 'Paris' }).waitFor()
  await set('zh', '#area')
  await set('en', '#area')
  await page.keyboard.press('Enter')
  assert.equal((await data()).area, 'par')
  assert.deepEqual(await prop('#area', 'path'), ['eu', 'par'])
  await loc('#menu [part=trigger]').press('ArrowDown')
  await page.keyboard.press('ArrowLeft')
  await loc('#menu [part=item]:focus').filter({ hasText: 'Paris' }).waitFor()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Escape')
  assert.equal(await prop('#menu', 'open'), false)
  await loc('#auto input').fill('unlisted')
  await loc('#auto [part=empty]').waitFor()
  assert.match(await loc('#auto [part=empty]').innerText(), /No matches/)
  await set('zh', '#auto')
  assert.match(await loc('#auto [part=empty]').innerText(), /没有匹配/)
  await page.keyboard.press('Escape')

  await page.setViewportSize({ width: 360, height: 780 })
  const pad = loc('#money')
  assert.equal(await aria('#money [data-key=backspace]'), 'Backspace')
  await pad.locator('input').focus()
  await page.keyboard.press('9')
  await page.keyboard.press('9')
  assert.equal(await prop('#money', 'validationMessage'), 'The maximum is 12')
  await set('zh', '#money')
  assert.equal(await prop('#money', 'validationMessage'), '数值不能大于 12')
  await page.keyboard.press('Backspace')
  assert.equal((await data()).cost, '9')
  await loc('#confirm [part=trigger]').click()
  await loc('#confirm [part=confirm]').waitFor()
  assert.equal(await loc('#confirm [part=cancel]').innerText(), 'Cancel')
  await set('zh', '#confirm')
  assert.equal(await loc('#confirm [part=confirm]').innerText(), '确认')
  await loc('#confirm [part=cancel]').click()
  await loc('#dialog').evaluate((el) => el.showModal())
  assert.equal(await aria('#dialog [part=close]'), 'Close')
  await set('zh', '#dialog')
  assert.equal(await aria('#dialog [part=close]'), '关闭')
  await page.keyboard.press('Escape')
  await loc('#picker').evaluate((el) => el.showModal())
  await loc('#picker [part=next]').click()
  await set('zh', '#picker')
  assert.equal(await loc('#picker [part=confirm]').innerText(), '确认选择')
  assert.equal(await prop('#picker', 'draftValue'), 'b')
  await set(null, '#picker')
  await loc('#picker [part=confirm]').click()
  assert.equal(await prop('#picker', 'value'), 'b')
  await loc('#scope').evaluate((el) => el.reset())
  assert.equal((await data()).day, '2027-03-14')
  await checkCatalog(page, base)
}

// Check all built tags, not just the examples pictured on the site. Include
// hidden controls so a default label cannot go unnoticed until a panel opens.
async function checkCatalog(page, base) {
  await page.goto(base + 'bare.html')
  const report = await page.evaluate(async () => {
    const manifest = await (await fetch('./custom-elements.json')).json()
    const tags = manifest.modules
      .flatMap((m) => m.declarations || [])
      .map((d) => d.tagName)
      .filter(Boolean)
    document.documentElement.lang = 'en'
    await import('./all.js')
    const mount = async () => {
      document.body.style.cssText = 'max-width:310px;margin:auto'
      document.body.innerHTML = tags.map((tag) => '<' + tag + '></' + tag + '>').join('')
      await new Promise(requestAnimationFrame)
    }
    const scan = () => {
      const list = []
      for (const el of document.body.children) {
        const add = (text) => {
          if (text && /\p{Script=Han}/u.test(text)) list.push(el.localName + ' ' + text.trim())
        }
        add(el.validationMessage)
        for (const child of el.shadowRoot?.querySelectorAll('*:not(style):not(script)') || []) {
          for (const attr of child.attributes)
            if (attr.name.startsWith('aria-') || ['title', 'alt', 'placeholder'].includes(attr.name))
              add(attr.value)
          for (const node of child.childNodes) if (node.nodeType === 3) add(node.textContent)
        }
      }
      return list.sort()
    }
    await mount()
    const zh = scan()
    window.pack = await import('./i18n.js')
    await new Promise(requestAnimationFrame)
    const late = scan()
    window.pack.setLanguage('zh-CN')
    await new Promise(requestAnimationFrame)
    const restored = scan()
    window.pack.setLanguage('en')
    await mount()
    return {
      count: tags.length,
      unregistered: tags.filter((tag) => !customElements.get(tag)),
      late,
      restored: JSON.stringify(zh) === JSON.stringify(restored),
      early: scan()
    }
  })
  assert.ok(report.count >= 114)
  assert.deepEqual(report.unregistered, [])
  assert.deepEqual(report.early, [])
  assert.deepEqual(report.late, [])
  assert.equal(report.restored, true)

  await page.evaluate(() => {
    document.body.innerHTML = `
    <grow-table selectable row-key="id" columns='[{"key":"name","label":"Name","sortable":true}]'
      rows='[{"id":"b","name":"Beta"},{"id":"a","name":"Alpha"}]'></grow-table>
    <grow-pagination total="60" page-size="12"></grow-pagination>
    <grow-sku-picker required></grow-sku-picker>
    <grow-cart-bar amount="128" count="2"></grow-cart-bar>
    <grow-reactions show-labels></grow-reactions>
    <grow-sortable><span>A</span><span>B</span><span>C</span></grow-sortable>
    <grow-code>console.log(42)</grow-code>
    <grow-video></grow-video>
    <grow-cropper></grow-cropper>
    <grow-signature></grow-signature>
    <grow-loader state="working"></grow-loader>
    <grow-avatar status="online" name="Meg"></grow-avatar>`
    const sku = document.querySelector('grow-sku-picker')
    sku.options = [{ name: 'Color', values: ['Blue', 'Green'] }]
    sku.variants = [
      { id: 'blue', values: ['Blue'], price: 128, stock: 4 },
      { id: 'green', values: ['Green'], price: 152, stock: 0 }
    ]
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async () => {
          throw Error('Unavailable')
        }
      }
    })
  })
  const set = (lang) => page.evaluate((v) => window.pack.setLanguage(v), lang)
  const table = page.locator('grow-table')
  const query = (tag, part) => page.locator('grow-' + tag + ' [part=' + part + ']')
  await table.getByRole('button', { name: 'Name' }).click()
  const focus = () => table.evaluate((el) => el.shadowRoot.activeElement?.dataset.focus)
  const active = await focus()
  await set('zh')
  assert.equal(await focus(), active)
  assert.match(await table.getByRole('status').textContent(), /升序/)
  await set('en')
  assert.equal(await table.getByRole('status').textContent(), 'Name, ascending')
  await table.getByRole('checkbox', { name: 'Select Alpha' }).check()
  await set('zh')
  assert.deepEqual(await table.evaluate((el) => el.selectedKeys), ['a'])
  await set('en')
  assert.equal(await query('pagination', 'range').textContent(), 'Items 1–12 of 60')
  const sku = page.locator('grow-sku-picker')
  assert.equal(await sku.evaluate((el) => el.validationMessage), 'Choose Color')
  await sku.getByRole('button', { name: 'Blue' }).click()
  assert.equal(await query('sku-picker', 'status').textContent(), '4 in stock')
  await set('zh-CN')
  assert.equal(await query('sku-picker', 'status').textContent(), '库存 4 件')
  assert.equal(await sku.evaluate((el) => el.value), 'blue')
  await set('en')
  assert.equal(await query('cart-bar', 'action').innerText(), 'Checkout')
  const reactions = page.locator('grow-reactions')
  assert.match(await reactions.locator('button').first().innerText(), /Like/)
  await reactions.evaluate((el) => (el.items = [{ label: '喜欢', value: 'custom' }]))
  assert.match(await reactions.locator('button').first().innerText(), /喜欢/)
  const handle = query('sortable', 'handle').first()
  await handle.press('Space')
  await set('zh-CN')
  assert.equal(await handle.getAttribute('aria-pressed'), 'true')
  await page.keyboard.press('ArrowDown')
  await set('en')
  await page.keyboard.press('Space')
  assert.equal(await page.locator('grow-sortable').evaluate((el) => el.children[0].textContent), 'B')
  await query('code', 'copy').click()
  const note = page.locator('grow-code small')
  await note.waitFor()
  assert.match(await note.textContent(), /Clipboard/)
  await set('zh')
  assert.match(await note.textContent(), /剪贴板/)
  await set('en')
  assert.equal(await query('video', 'fullscreen').getAttribute('aria-label'), 'Full screen')
  assert.equal(await query('cropper', 'choose').innerText(), 'Choose image')
  assert.equal(await query('cropper', 'choose').locator('svg').count(), 1)
  assert.equal(await query('signature', 'type').innerText(), 'Type name')
  assert.equal(await query('avatar', 'base').getAttribute('aria-label'), 'Meg, Online')
}
