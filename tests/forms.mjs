import assert from 'node:assert/strict'

export async function testForms(page, base) {
  await page.goto(base + 'fixture.html')
  await page.evaluate(async () => {
    await import('./forms.js')
    document.body.innerHTML = `
      <form id="profile">
        <fieldset style="display:grid;gap:10px;max-width:230px;min-width:0">
          <grow-textarea id="bio" name="bio" value="初稿" label="签名" rows="2" max-rows="3" maxlength="50" autosize></grow-textarea>
          <grow-radio-group id="audio" name="audio" label="音质" required>
            <grow-radio value="standard" checked>标准</grow-radio>
            <grow-radio value="studio" disabled>录音室</grow-radio>
            <grow-radio value="hd">无损</grow-radio>
          </grow-radio-group>
          <grow-stepper id="qty" name="qty" label="份量" min="0.1" step="0.1" max="0.5" value="0.2" required></grow-stepper>
          <grow-rating id="stars" name="stars" label="星级" required clearable></grow-rating>
          <grow-pin-input id="pin" name="pin" label="取件码" required></grow-pin-input>
          <grow-tag-input id="tags" name="genre" label="曲风" value="爵士,电子" max="3" required></grow-tag-input>
          <grow-search id="query" name="q" label="查找" placeholder="输入关键词"></grow-search>
          <grow-date-picker id="date" name="date" label="日期" min="2027-03-01" max="2027-03-31"
            value="2027-03-14" required></grow-date-picker>
          <grow-time-picker id="time" name="time" label="时间" min="09:00" max="18:00" step="900" value="10:15"></grow-time-picker>
          <grow-file-picker id="photos" name="photos" label="相册" accept="image/png,.jpg" multiple preview></grow-file-picker>
        </fieldset>
      </form>`
    window.events = []
    for (const name of ['input', 'change', 'grow-complete', 'search', 'clear']) {
      document.querySelector('form').addEventListener(name, (e) => {
        window.events.push({
          type: e.type,
          id: e.target.id,
          value: e.target.value,
          crosses: e.composed && e.bubbles,
          detail: e.detail?.value
        })
      })
    }
  })

  const field = (id) => page.locator('#' + id)
  const form = field('profile')
  const data = () =>
    form.evaluate((f) => [...new FormData(f)].map(([k, v]) => [k, v instanceof File ? v.name : v]))
  const events = () => page.evaluate(() => window.events.splice(0))
  const value = (id) => field(id).evaluate((el) => el.value)
  const change = async (id, expected) => {
    const rows = await events()
    assert.deepEqual(
      rows.map((e) => [e.type, e.id, e.value, e.crosses]),
      [
        ['input', id, expected, true],
        ['change', id, expected, true]
      ]
    )
  }
  const initial = await data()
  assert.deepEqual(initial, [
    ['bio', '初稿'],
    ['audio', 'standard'],
    ['qty', '0.2'],
    ['pin', ''],
    ['genre', '爵士'],
    ['genre', '电子'],
    ['q', ''],
    ['date', '2027-03-14'],
    ['time', '10:15']
  ])
  assert.equal(
    await form.evaluate(
      (f) => [...f.elements].filter((el) => el.localName.startsWith('grow-') && el.form === f).length
    ),
    10
  )

  assert.equal(await field('date').locator('input[type=date]').count(), 0)
  assert.equal(await field('date').getByRole('combobox', { name: '日期' }).count(), 1)
  assert.equal(await field('time').locator('input[type=time]').count(), 1)
  const bio = page.getByRole('textbox', { name: '签名' })
  const original = (await bio.boundingBox()).height
  const paragraphs = 'A\nB\nC\nD\nE'
  await bio.evaluate((c) => {
    window.nativeEvents = []
    for (const name of ['input', 'change']) c.addEventListener(name, (e) => window.nativeEvents.push(e.type))
  })
  await bio.fill(paragraphs)
  await bio.blur()
  // Engines split multi-line insertion differently. Each original event must be bridged once.
  const bioEvents = await events()
  assert.deepEqual(
    bioEvents.map((e) => e.type),
    await page.evaluate(() => window.nativeEvents)
  )
  assert.equal(bioEvents.at(-1).type, 'change')
  assert.equal(bioEvents.at(-1).value, paragraphs)
  assert.ok(bioEvents.every((e) => e.id === 'bio' && e.crosses))
  assert.ok((await bio.boundingBox()).height > original)
  assert.ok(await bio.evaluate((el) => el.scrollHeight > el.clientHeight))
  assert.equal(await field('bio').locator('[part=counter]').textContent(), '9 / 50')
  assert.deepEqual(
    await field('bio').evaluate((el) => {
      el.focus()
      const c = el.shadowRoot.activeElement
      el.error = '<b>请改短</b>'
      const result = [
        el.checkValidity(),
        el.validationMessage,
        el.shadowRoot.activeElement === c,
        el.shadowRoot.querySelectorAll('b').length
      ]
      el.setCustomValidity('')
      return [...result, el.checkValidity()]
    }),
    [false, '<b>请改短</b>', true, 0, true]
  )

  const group = field('audio')
  const normal = group.getByRole('radio', { name: '标准' })
  const lossless = group.getByRole('radio', { name: '无损' })
  assert.ok(await normal.isChecked())
  await normal.press('ArrowRight')
  await change('audio', 'hd')
  assert.ok(await lossless.isChecked())
  await lossless.press('Home')
  await change('audio', 'standard')
  await lossless.click()
  await change('audio', 'hd')
  assert.deepEqual(
    await group.evaluate((el) => {
      el.options[2].disabled = true
      const missing = el.validity.valueMissing
      el.options[2].disabled = false
      el.options[0].checked = true
      return [missing, el.value, el.options[2].checked]
    }),
    [true, 'standard', false]
  )
  assert.deepEqual(await events(), [])

  // Attribute order must not clamp a negative initial value against a default minimum.
  assert.deepEqual(
    await page.evaluate(() => {
      const parent = document.createElement('div')
      parent.innerHTML =
        '<grow-stepper value="-3" min="-8" max="1"></grow-stepper><grow-stepper min="3"></grow-stepper>'
      document.body.append(parent)
      const values = Array.from(parent.children, (el) => el.valueAsNumber)
      parent.remove()
      return values
    }),
    [-3, 3]
  )

  const plus = field('qty').getByRole('button', { name: '增加数量' })
  await plus.click()
  await change('qty', '0.3')
  assert.equal(
    await field('qty').evaluate((el) => {
      el.stepUp(2)
      return el.valueAsNumber
    }),
    0.5
  )
  assert.ok(await plus.isDisabled())
  await field('qty').evaluate((el) => {
    el.value = '-1'
  })
  assert.ok(await field('qty').getByRole('button', { name: '减少数量' }).isDisabled())
  assert.deepEqual(await events(), [])
  await page.getByRole('spinbutton', { name: '份量' }).press('ArrowUp')
  assert.equal(await value('qty'), '0.2')
  await events()

  const stars = field('stars')
  assert.equal(await stars.evaluate((el) => el.validity.valueMissing), true)
  const fourth = stars.getByRole('radio', { name: '4 星' })
  await fourth.hover()
  assert.equal(await value('stars'), '0')
  await fourth.click()
  await change('stars', '4')
  await fourth.press('ArrowRight')
  await change('stars', '5')
  await stars.getByRole('button', { name: '清空评分' }).click()
  await change('stars', '0')
  assert.deepEqual(
    await stars.evaluate((el) => {
      el.max = 3
      el.valueAsNumber = 5
      return [el.valueAsNumber, el.shadowRoot.querySelectorAll('input').length]
    }),
    [3, 3]
  )

  const pin = page.getByRole('textbox', { name: '取件码' })
  const completed = async () => {
    await page.waitForFunction(() => window.events.some((e) => e.type === 'grow-complete'))
    const rows = (await events()).map((e) => e.type)
    assert.equal(rows.filter((type) => type === 'grow-complete').length, 1)
    assert.ok(rows.includes('input') && rows.indexOf('input') < rows.indexOf('grow-complete'))
  }
  await pin.fill('０2 - 7 1A23')
  assert.equal(await value('pin'), '027123')
  await completed()
  assert.equal(await field('pin').getAttribute('value'), null)
  const bounds = await pin.boundingBox()
  await pin.click({ position: { x: Math.round(bounds.width * 0.42), y: 22 } })
  await page.keyboard.press('9')
  assert.equal(await value('pin'), '029123')
  await completed()
  await pin.press('Backspace')
  assert.equal(await field('pin').evaluate((el) => el.validity.patternMismatch), true)
  await events()
  const paste = (target, content) =>
    target.evaluate((input, content) => {
      const event = new Event('paste', { cancelable: true, bubbles: true })
      Object.defineProperty(event, 'clipboardData', { value: { getData: () => content } })
      input.dispatchEvent(event)
      return event.defaultPrevented
    }, content)
  assert.ok(await paste(pin, '012 345'))
  assert.equal(await value('pin'), '012345')
  await completed()
  await pin.blur()
  await events()

  // A candidate-selection Enter belongs to the IME, not to the field.
  const ime = async (target, content) => {
    await target.focus()
    await target.evaluate((el, content) => {
      el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
      el.value = content
      el.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, isComposing: true }))
      el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
      el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }))
    }, content)
  }
  const tags = field('tags')
  const draft = tags.getByRole('textbox', { name: '曲风' })
  await ime(draft, '摇滚')
  assert.equal(await value('tags'), '爵士,电子')
  assert.deepEqual(await events(), [])
  await draft.press('Enter')
  await change('tags', '爵士,电子,摇滚')
  await draft.press('Backspace')
  await change('tags', '爵士,电子')
  await tags.getByRole('button', { name: '移除标签 爵士' }).click()
  await change('tags', '电子')
  await paste(draft, '电子，民谣\n古典,放克')
  await change('tags', '电子,民谣,古典')
  assert.equal(await draft.inputValue(), '放克')
  assert.deepEqual(await form.evaluate((f) => new FormData(f).getAll('genre')), ['电子', '民谣', '古典'])
  assert.deepEqual(
    await tags.evaluate((el) => {
      el.clear()
      const missing = el.validity.valueMissing
      const ok = el.addTag('<img src=x>')
      const duplicate = el.addTag('<img src=x>')
      return [
        missing,
        ok,
        duplicate,
        el.shadowRoot.querySelectorAll('img').length,
        el.removeTag('<img src=x>')
      ]
    }),
    [true, true, false, 0, true]
  )
  await tags.evaluate((el) => {
    el.values = ['弦乐', '管乐']
  })
  assert.deepEqual(await events(), [])

  const query = page.getByRole('searchbox', { name: '查找' })
  await ime(query, '月光')
  assert.equal((await events()).filter((e) => e.type === 'search').length, 0)
  await query.press('Enter')
  assert.deepEqual(
    (await events()).filter((e) => e.type === 'search').map((e) => e.detail),
    ['月光']
  )
  await query.press('Escape')
  assert.deepEqual(
    (await events()).map((e) => e.type),
    ['input', 'change', 'clear']
  )
  assert.equal(await value('query'), '')
  await query.fill('雨天')
  await field('query').getByRole('button', { name: '搜索', exact: true }).click()
  assert.deepEqual(
    (await events()).filter((e) => e.type === 'search').map((e) => e.detail),
    ['雨天']
  )
  await field('query').getByRole('button', { name: '清空搜索' }).click()
  assert.equal(await query.inputValue(), '')
  await events()

  assert.deepEqual(
    await field('date').evaluate((el) => {
      el.stepUp()
      const date = el.value
      el.value = '2027-04-01'
      return [date, el.validity.rangeOverflow]
    }),
    ['2027-03-15', true]
  )
  assert.deepEqual(
    await field('time').evaluate((el) => {
      el.stepDown()
      const hour = el.value
      el.value = '10:13'
      return [hour, el.validity.stepMismatch]
    }),
    ['10:00', true]
  )
  await field('date').getByRole('button', { name: '清空日期' }).click()
  await change('date', '')
  assert.ok(await field('date').evaluate((el) => el.validity.valueMissing))

  const photos = field('photos')
  const image = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    'base64'
  )
  await photos
    .locator('input')
    .setInputFiles(
      ['one', 'two'].map((name) => ({ name: name + '.png', mimeType: 'image/png', buffer: image }))
    )
  assert.deepEqual(
    (await events()).map((e) => e.type),
    ['input', 'change']
  )
  assert.deepEqual(
    (await data()).filter(([name]) => name === 'photos'),
    [
      ['photos', 'one.png'],
      ['photos', 'two.png']
    ]
  )
  assert.equal(await photos.locator('img').count(), 2)
  await page.waitForFunction(
    () => document.querySelector('#photos').shadowRoot.querySelector('img')?.naturalWidth === 1
  )
  await photos.getByRole('button', { name: '移除文件 one.png' }).click()
  assert.equal(await photos.evaluate((el) => el.files[0].name), 'two.png')
  assert.deepEqual(
    (await events()).map((e) => e.type),
    ['input', 'change']
  )
  assert.deepEqual(
    await photos.evaluate((el) => {
      el.files = [new File(['demo'], 'readme.txt', { type: 'text/plain' })]
      const invalid = el.validity.customError
      el.clear()
      return [invalid, el.files.length, el.validity.valid]
    }),
    [true, 0, true]
  )

  assert.deepEqual(
    await photos.evaluate((el) => {
      const data = new DataTransfer()
      data.items.add(new File(['demo'], 'dropped.txt', { type: 'text/plain' }))
      const event = new Event('drop', { cancelable: true, bubbles: true })
      Object.defineProperty(event, 'dataTransfer', { value: data })
      el.shadowRoot.querySelector('input').dispatchEvent(event)
      return [event.defaultPrevented, el.files[0].name, el.validity.customError]
    }),
    [true, 'dropped.txt', true]
  )
  assert.deepEqual(
    (await events()).map((e) => e.type),
    ['input', 'change']
  )

  await form.evaluate((f) => f.reset())
  assert.deepEqual(await data(), initial)
  assert.deepEqual(await events(), [])
  await page.locator('fieldset').evaluate((el) => {
    el.disabled = true
  })
  assert.deepEqual(await data(), [])
  assert.ok(await form.evaluate((f) => [...f.querySelectorAll('fieldset>*')].every((el) => !el.willValidate)))
  await page.locator('fieldset').evaluate((el) => {
    el.disabled = false
  })
  assert.deepEqual(await data(), initial)

  // A centered flex column gives the host its intrinsic width, unlike the grid fixture.
  assert.ok(
    await page.evaluate(() => {
      const wrapper = document.createElement('section')
      wrapper.style.cssText = 'display:flex;flex-direction:column;align-items:center'
      wrapper.innerHTML = '<grow-rating clearable value="4" label="这次体验如何？"></grow-rating>'
      document.body.append(wrapper)
      const host = wrapper.firstElementChild
      const items = [...host.shadowRoot.querySelectorAll('[part=star]')]
      const fits = [230, 264, 320].every((width) => {
        wrapper.style.width = width + 'px'
        return (
          items.every((star) => star.offsetTop === items[0].offsetTop && star.offsetWidth >= 36) &&
          host.offsetWidth <= width
        )
      })
      wrapper.remove()
      return fits
    })
  )
  await page.emulateMedia({ reducedMotion: 'reduce' })
  try {
    await stars.evaluate((el) => {
      el.max = 5
    })
    assert.ok(
      await stars.evaluate((el) => {
        const all = el.shadowRoot.querySelectorAll('[part=star]')
        return [...all].every(
          (star) =>
            star.offsetTop === all[0].offsetTop &&
            getComputedStyle(star.querySelector('svg')).transitionDuration === '0s'
        )
      })
    )
    assert.deepEqual(
      await form.evaluate((f) =>
        [...f.querySelectorAll('fieldset>*')]
          .filter((el) => el.scrollWidth > el.clientWidth + 1)
          .map((el) => el.localName)
      ),
      []
    )
  } finally {
    await page.emulateMedia({ reducedMotion: null })
  }
}
