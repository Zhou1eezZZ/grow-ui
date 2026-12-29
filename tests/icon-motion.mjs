import assert from 'node:assert/strict'
import { collect } from '../icons/catalog.js'
import { motionFor, motionLabels } from '../icons/meaning.js'
import { playIcon } from '../icons/motion.js'

export async function testIconMotion(page, base) {
  // The build and Node image exporters must be able to import both files.
  assert.equal(typeof playIcon(null, 'bell'), 'function')
  assert.equal(motionFor('unknown-local-symbol'), 'press')
  assert.equal(motionFor('toString'), 'press')
  const icons = (await collect()).map(({ name, paths }) => ({ name, paths, id: motionFor(name) }))
  assert.deepEqual(
    icons.filter(({ id }) => id === 'press' || !motionLabels[id]).map((i) => i.name),
    []
  )
  for (const [name, id] of Object.entries({
    heart: 'beat',
    bell: 'bell',
    check: 'check',
    camera: 'focus',
    cart: 'roll',
    coffee: 'steam'
  })) {
    assert.equal(motionFor(name), id)
  }
  await page.goto(base + 'bare.html')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  try {
    const results = await page.evaluate(
      async ({ icons, ids }) => {
        const { playIcon } = await import('./icons/motion.js')
        const make = (paths, normalize = true) => {
          const ns = 'http://www.w3.org/2000/svg'
          const svg = document.createElementNS(ns, 'svg')
          svg.setAttribute('viewBox', '0 0 24 24')
          svg.setAttribute('width', '20')
          svg.setAttribute('fill', 'none')
          svg.setAttribute('stroke', 'currentColor')
          svg.style.transform = 'scale(.9)'
          for (const [i, d] of paths.entries()) {
            const path = document.createElementNS(ns, 'path')
            path.setAttribute('d', d)
            if (i) path.setAttribute('stroke', '#3366aa')
            if (normalize) path.setAttribute('pathLength', '1')
            svg.append(path)
          }
          document.body.append(svg)
          return svg
        }
        const animations = (svg) => svg.getAnimations({ subtree: true })
        function seek(svg, time) {
          for (const a of animations(svg)) {
            a.pause()
            a.currentTime = time
          }
        }
        const pose = (svg) =>
          Array.from(svg.children, (p) => {
            const s = getComputedStyle(p)
            const { a, b, c, d, e, f } = new DOMMatrix(s.transform)
            return [a, b, c, d, e, f, Number(s.opacity), parseFloat(s.strokeDashoffset)]
          }).flat()
        const defects = []
        for (const { id, paths, name } of icons) {
          const svg = make(paths)
          const before = svg.outerHTML
          const cancel = playIcon(svg, id)
          if (!animations(svg).length || svg.getAnimations().length) defects.push(name + ' target')
          cancel()
          cancel()
          if (before !== svg.outerHTML || animations(svg).length) defects.push(name + ' cleanup')
          svg.remove()
        }
        // Exercise every action ID against the same geometry so a missing
        // implementation can't silently pass via the generic press gesture.
        const fixture = make(['M4 18L12 3L20 18Z', 'M5 11h2M11 11h2M17 11h2'])
        function signature(id) {
          const cancel = playIcon(fixture, id)
          const value = JSON.stringify(animations(fixture).map((a) => a.effect.getKeyframes()))
          cancel()
          return value
        }
        const fallback = signature('press')
        if (fallback !== signature('custom-unknown') || fallback !== signature(undefined))
          defects.push('unknown ID')
        for (const id of ids) if (id !== 'press' && signature(id) === fallback) defects.push(id + ' fallback')
        fixture.remove()

        // Check the viewBox in local units, even when the host is scaled.
        // These include a rotating arrowhead, a long signal and a high jump.
        for (const [name, size] of Object.entries({
          sync: 16,
          pulse: 20,
          planet: 32,
          rabbit: 24,
          scan: 16,
          battery: 20,
          dice: 24,
          scissors: 32
        })) {
          const { paths, id } = icons.find((i) => i.name === name)
          const svg = make(paths)
          svg.setAttribute('width', size)
          svg.setAttribute('height', size)
          const cancel = playIcon(svg, id)
          let extreme = 0
          for (const t of [85, 130, 171, 221, 276, 360]) {
            seek(svg, t)
            const inverse = svg.getScreenCTM().inverse()
            for (const p of svg.children) {
              const matrix = inverse.multiply(p.getScreenCTM())
              const len = p.getTotalLength()
              for (let n = 0; n <= 24; n++) {
                const { x, y } = p.getPointAtLength((len * n) / 24).matrixTransform(matrix)
                extreme = Math.max(extreme, -x, -y, x - 24, y - 24)
              }
            }
          }
          if (extreme > 0.1) defects.push(name + ' bounds')
          cancel()
          svg.remove()
        }

        // Interrupt both through playIcon directly and through the element's
        // explicit cancel-then-play sequence. Old handles must be harmless.
        for (const name of [
          'bell',
          'check',
          'coffee',
          'dots',
          'camera',
          'replay',
          'arrow',
          'heart',
          'planet',
          'chat',
          'scissors',
          'syringe',
          'dice',
          'coins',
          'lock'
        ]) {
          const { paths, id } = icons.find((i) => i.name === name)
          const svg = make([paths[0], paths[1] || ''], name !== 'check')
          const original = svg.outerHTML
          const old = playIcon(svg, id)
          seek(svg, 141)
          const start = pose(svg)
          if (name === 'bell' && !(start[1] < 0 && start[12] > 0)) defects.push('clapper lag')
          if (
            name === 'coffee' &&
            (svg.children.length !== 5 ||
              getComputedStyle(svg.lastElementChild).stroke !== getComputedStyle(svg.children[1]).stroke)
          )
            defects.push('steam color')
          if (name !== 'bell') old()
          const latest = playIcon(svg, id)
          old()
          seek(svg, 0)
          const after = pose(svg)
          if (
            !animations(svg).length ||
            start.length !== after.length ||
            start.some((n, i) => Math.abs(n - after[i]) > 0.012)
          )
            defects.push(name + ' interrupted')
          latest()
          if (svg.outerHTML !== original) defects.push(name + ' original')
          svg.remove()
        }
        const relative = make(['M3 8h2m2 0h4M15 8h2'])
        const outside = relative.firstElementChild.animate({ strokeWidth: [1, 2] }, 500)
        outside.pause()
        const clear = playIcon(relative, 'dots')
        if (relative.children[1].getAttribute('d') !== 'M3 8h2m2 0h4') defects.push('relative move')
        clear()
        if (outside.playState !== 'paused') defects.push('unrelated animation')
        outside.cancel()
        relative.remove()
        const themed = make(icons.find((i) => i.name === 'coffee').paths)
        themed.id = 'themed'
        const style = document.createElement('style')
        style.textContent = '#themed path+path{stroke:var(--ink)}'
        document.head.append(style)
        themed.style.setProperty('--ink', '#0088aa')
        const clearTheme = playIcon(themed, 'steam')
        const oldColor = getComputedStyle(themed.lastElementChild).stroke
        themed.style.setProperty('--ink', '#ff6622')
        const changed = getComputedStyle(themed.lastElementChild).stroke
        if (oldColor === changed || changed !== getComputedStyle(themed.children[1]).stroke)
          defects.push('animated color')
        clearTheme()
        style.remove()
        themed.remove()

        const removed = make(icons.find((i) => i.name === 'coffee').paths)
        const clearRemoved = playIcon(removed, 'steam')
        removed.remove()
        clearRemoved()
        if (removed.children.length !== 2 || animations(removed).length) defects.push('detached')

        const coffee = make(icons.find((i) => i.name === 'coffee').paths)
        coffee.id = 'coffee'
        playIcon(coffee, 'steam')
        seek(coffee, 127)
        return defects
      },
      { icons, ids: Object.keys(motionLabels) }
    )
    assert.deepEqual(results, [])

    // Paused animations cannot end on their own. A preference change must
    // actively release both the animations and temporary path fragments.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForFunction(() => document.querySelector('#coffee').children.length === 2)
    const reduced = await page.evaluate(async () => {
      const svg = document.querySelector('#coffee')
      const { playIcon } = await import('./icons/motion.js')
      const stop = playIcon(svg, 'steam')
      const state = [svg.children.length, svg.getAnimations({ subtree: true }).length]
      stop()
      return state
    })
    assert.deepEqual(reduced, [2, 0])
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.waitForFunction(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
    await page.evaluate(async () => {
      const svg = document.querySelector('#coffee')
      const { playIcon } = await import('./icons/motion.js')
      playIcon(svg, 'steam')
      if (svg.children.length !== 5) throw Error('Animation did not restart')
    })
    await page.waitForFunction(() => {
      const svg = document.querySelector('#coffee')
      return svg.children.length === 2 && !svg.getAnimations({ subtree: true }).length
    })
  } finally {
    await page.emulateMedia({ reducedMotion: null })
  }
}
