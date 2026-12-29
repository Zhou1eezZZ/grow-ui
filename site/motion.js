import { describe } from './spring.js'
import { icon, link } from './catalog.js'

// app.js imports this module only for #motion. Keep physics and its stylesheet
// out of the component gallery, docs and first paint of the home page.
const [{ spring, motionValue, drag, magnet, rubber, snap, shared, feedback }] = await Promise.all([
  import('./motion/index.js'),
  new Promise((loaded, failed) => {
    const sheet = document.createElement('link')
    sheet.rel = 'stylesheet'
    sheet.href = new URL('./motion.css', import.meta.url).href
    sheet.onload = loaded
    sheet.onerror = () => failed(Error('Grow Motion CSS'))
    document.head.append(sheet)
  })
])

const presets = {
  quick: [1, 1024, 48],
  bounce: [1, 420, 19],
  calm: [1.4, 350, 45]
}
const photos = {
  aurora: ['极光', '夜空里的光带'],
  tide: ['海浪', '浪花的纹理'],
  dune: ['沙丘', '光影的分界线']
}
const scenes = { spring: '弹簧改向', drag: '拖拽吸附', shared: '共享元素' }
const hints = {
  spring: '打开慢放，中途按「反向」，观察光点折返。',
  drag: '慢拖或快甩滑块，也可以用左右方向键。',
  shared: '点照片展开，再点一次收起。试试在途中折返。'
}
const reset = (id) => `<grow-button id="${id}" variant="ghost" size="sm">重置</grow-button>`
function options(id, label, values, initial, icons = {}) {
  return `<grow-segmented id="${id}" label="${label}" value="${initial}">
    ${Object.entries(values)
      .map(
        ([value, title]) =>
          `<grow-option value="${value}">${icons[value] ? icon(icons[value], 17) : ''}${title}</grow-option>`
      )
      .join('')}
  </grow-segmented>`
}

function springPanel() {
  return `<grow-card data-lab-panel="spring" data-lab-preview>
    <grow-stack row wrap spread>
      <h2>弹簧曲线</h2>
      ${options('presets', '弹簧预设', { quick: '轻快', bounce: '弹性', calm: '沉稳', custom: '自定' }, 'quick')}
    </grow-stack>
    <figure>
      <svg id="plot" viewBox="0 0 560 230" role="img" aria-label="弹簧位移随时间变化的曲线">
        <defs>
          <linearGradient id="subtle" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="var(--grow-active)" stop-opacity=".19"/>
            <stop offset="100%" stop-color="var(--grow-active)" stop-opacity="0"/>
          </linearGradient>
          <clipPath id="labProgress"><rect id="labReveal" width="560" height="230"/></clipPath>
        </defs>
        <g stroke="var(--grow-line)" fill="none">
          <path d="M12 10V212H548V10M146 10V212M280 10V212M414 10V212M12 112H548M12 162H548"/>
          <path id="goal" stroke-dasharray="5 5" stroke="var(--grow-border)"/>
          <path id="labGuide" stroke="var(--grow-active)" opacity=".27" stroke-width="2"/>
          <g clip-path="url(#labProgress)">
            <path id="shade" fill="url(#subtle)" stroke="none"/>
            <path id="trace" stroke-width="2.7" stroke="var(--grow-active)" stroke-linecap="round"/>
          </g>
        </g>
        <circle id="marker" r="5.5" fill="var(--grow-active)" stroke="var(--grow-surface)" stroke-width="2"/>
      </svg>
      <figcaption>
        <span>0 ms</span>
        <span data-lab-measure aria-hidden="true"><span id="springPosition"></span> · <span id="springSpeed"></span></span>
        <span id="spanTime"></span>
      </figcaption>
    </figure>
    <div id="runway" aria-hidden="true"><span id="orb"></span></div>
    <grow-stack row spread wrap id="playActions">
      <grow-button id="replay" size="sm">${icon('replay', 15)}重播</grow-button>
      <grow-button id="reverse" size="sm" variant="secondary">${icon('motion', 16)}反向</grow-button>
      <grow-switch id="slow" label="慢放"></grow-switch>
    </grow-stack>
  </grow-card>
  <grow-card data-lab-panel="spring">
    <grow-stack gap="17" id="adjust">
      <grow-stack row spread>
        <grow-stack row gap="10"><h2>参数</h2><grow-badge id="springKind"></grow-badge></grow-stack>
        ${reset('restore')}
      </grow-stack>
      <grow-slider id="mass" label="质量" min="0.5" max="2" step="0.1" value="1"></grow-slider>
      <grow-slider id="stiffness" label="刚度" min="100" max="1400" step="1" value="1024"></grow-slider>
      <grow-slider id="damping" label="阻尼" min="8" max="90" step="1" value="48"></grow-slider>
      <grow-grid columns="3" gap="10" data-stats>
        <grow-stack gap="4">阻尼比<strong id="ratio"></strong></grow-stack>
        <grow-stack gap="4">过冲<strong id="peak"></strong></grow-stack>
        <grow-stack gap="4">时长<strong id="duration"></strong></grow-stack>
      </grow-grid>
    </grow-stack>
  </grow-card>`
}

function dragPanel() {
  return `<grow-card data-lab-panel="drag" data-lab-preview hidden>
    <grow-stack row spread wrap>
      <h2>拖动滑块</h2>
      <span data-lab-state id="dragState"></span>
    </grow-stack>
    <div data-lab-field id="dockField">
      <div id="dockRail">
        <div data-lab-points aria-hidden="true">
          ${[0, 1, 2, 3, 4].map((i) => `<i style="left:${i * 25}%"><span>${i + 1}</span></i>`).join('')}
        </div>
        <span id="dockTail" aria-hidden="true"></span>
        <grow-button id="puck" shape="circle" aria-label="拖动滑块，点按移至下一档">
          <i aria-hidden="true" data-lab-grip></i>
        </grow-button>
      </div>
      <div data-lab-readout aria-hidden="true">
        <span>位置 <strong id="dragPosition"></strong></span>
        <span>速度 <strong id="dragSpeed"></strong></span>
      </div>
    </div>
    <grow-stack row center wrap gap="10" data-lab-actions>
      <grow-button id="dockPrev" variant="secondary" size="sm" shape="square" aria-label="向左移一档">${icon('back', 17)}</grow-button>
      <grow-button id="flick" size="sm">${icon('pointer', 16)}轻推一下</grow-button>
      <grow-button id="dockNext" variant="secondary" size="sm" shape="square" aria-label="向右移一档">${icon('arrow', 17)}</grow-button>
    </grow-stack>
    <span data-sr role="status" id="dockLive"></span>
  </grow-card>
  <grow-card data-lab-panel="drag" hidden>
    <grow-stack gap="17" data-lab-controls>
      <grow-stack row spread><h2>松手之后</h2>${reset('dragReset')}</grow-stack>
      ${options('releaseMode', '松手方式', { dock: '吸附停靠', free: '自由滑行' }, 'dock')}
      <grow-slider id="friction" label="滑行阻力" min="3" max="14" step=".5" value="7"></grow-slider>
      <grow-slider id="attraction" label="磁吸强度" min="0" max="100" step="5" value="55"></grow-slider>
      <grow-slider id="elasticLimit" label="越界余量（px）" min="4" max="20" step="1" value="16" hidden></grow-slider>
      <p data-lab-note id="dragNote"></p>
    </grow-stack>
  </grow-card>`
}

function sharedPanel() {
  return `<grow-card data-lab-panel="shared" data-lab-preview hidden>
    <grow-stack row wrap spread><h2>照片转场</h2><span data-lab-state id="photoState"></span></grow-stack>
    <div data-lab-field id="photoStage">
      <grow-button id="sharedPhoto" variant="ghost" aria-expanded="false">
        <img alt="" draggable="false" id="motionPhoto" width="640" height="400"/>
      </grow-button>
      <div id="photoCaption">
        <strong id="photoTitle"></strong>
        <p id="photoSubtitle"></p>
      </div>
    </div>
    <grow-stack row center data-lab-actions>
      <grow-button size="sm" id="togglePhoto">${icon('layers', 16)}<span>展开照片</span></grow-button>
    </grow-stack>
  </grow-card>
  <grow-card data-lab-panel="shared" hidden>
    <grow-stack gap="17" data-lab-controls>
      <grow-stack row spread><h2>转场参数</h2>${reset('photoReset')}</grow-stack>
      <grow-stack gap="8"><span>照片</span>
        ${options('photoChoice', '照片', Object.fromEntries(Object.entries(photos).map(([id, [name]]) => [id, name])), 'aurora')}
      </grow-stack>
      <grow-slider id="photoDuration" label="时长（ms）" min="140" max="900" step="20" value="420"></grow-slider>
      ${options('photoEase', '转场曲线', { smooth: '平稳收速', bouncy: '轻微回弹' }, 'smooth')}
      <p data-lab-note>展开与收起复用原按钮，保留键盘焦点。</p>
    </grow-stack>
  </grow-card>`
}

export function motionView() {
  return `<section data-page id="lab">
    <grow-stack row spread wrap gap="12" id="labHeading">
      <grow-stack row gap="15" wrap><h1>动效实验室</h1><span data-lab-name>Grow Motion</span></grow-stack>
      <grow-stack row gap="20" role="group" aria-label="仅在实验室启用的反馈" id="labFeedback">
        <grow-switch id="labSound" label="声音"></grow-switch>
        <grow-switch id="labHaptics" label="触感"></grow-switch>
      </grow-stack>
    </grow-stack>
    <grow-stack row spread wrap gap="14" id="labNavigation">
      ${options('labModes', '交互实验', scenes, 'spring', { spring: 'motion', drag: 'pointer', shared: 'layers' })}
      <p id="explain"></p>
    </grow-stack>
    <grow-grid id="bench" gap="20">
      ${springPanel()}${dragPanel()}${sharedPanel()}
    </grow-grid>
    <grow-stack row wrap spread data-sectionhead>
      <grow-stack row gap="18" wrap>
        <h2>带回你的项目</h2>
        ${options('sourceMode', '代码类型', { css: 'CSS', js: 'JavaScript' }, 'css')}
      </grow-stack>
      <grow-stack row gap="20" wrap>
        ${link('motion-api', '安装与接口 ' + icon('arrow', 15))}
        ${link('physics-lab', '实验用法 ' + icon('arrow', 15))}
        ${link('motion-guide', '动效与可访问性 ' + icon('arrow', 15))}
      </grow-stack>
    </grow-stack>
    <grow-code id="snippet" language="CSS"></grow-code>
    <p data-help id="codeHelp"></p>
  </section>`
}

function springExperiment({ $, on, media, cue, signal, showCode, state }) {
  const sliders = ['mass', 'stiffness', 'damping']
  let params, config, curve, start, duration, ordinate
  let goal = 1,
    frame = 0,
    rate = $('slow').checked ? 0.25 : 1
  const elapsed = (now) => Math.max(0, (now - start) * rate)
  const point = $('marker'),
    orb = $('orb'),
    clip = $('labReveal')
  const position = $('springPosition'),
    speed = $('springSpeed')

  function draw(value, velocity, fraction) {
    const x = 12 + 536 * fraction
    clip.setAttribute('width', x + 1.5)
    point.setAttribute('cx', x)
    point.setAttribute('cy', ordinate(value))
    orb.style.left = rubber(30 + 40 * value, 12, 88, 8) + '%'
    position.textContent = (18 * value).toFixed(1) + ' px'
    speed.textContent = Math.round(18 * velocity) + ' px/s'
  }
  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
    draw(goal, 0, 1)
    $('runway').removeAttribute('data-running')
  }
  function tick(now) {
    const time = elapsed(now)
    if (media.matches || document.hidden || time >= duration) return stop()
    const { value, velocity } = curve.at(time)
    draw(value, velocity, time / duration)
    frame = requestAnimationFrame(tick)
  }
  function plot() {
    const samples = Array.from({ length: 241 }, (_, i) =>
      i === 240 ? goal : curve.at((duration * i) / 240).value
    )
    const lo = Math.min(0, ...samples),
      hi = Math.max(1, ...samples)
    ordinate = (value) => 212 - (195 * (value - lo)) / (hi - lo + 0.08)
    const d = samples
      .map(
        (value, i) => (i ? 'L' : 'M') + (12 + (536 * i) / 240).toFixed(2) + ' ' + ordinate(value).toFixed(2)
      )
      .join('')
    $('goal').setAttribute('d', 'M12 ' + ordinate(goal) + 'H548')
    $('shade').setAttribute('d', d + 'V212H12Z')
    $('trace').setAttribute('d', d)
    $('labGuide').setAttribute('d', d)
    $('spanTime').textContent = duration + ' ms'
    $('plot').setAttribute(
      'aria-label',
      '弹簧位移曲线，从 ' +
        (18 * samples[0]).toFixed(1) +
        ' 像素到 ' +
        18 * goal +
        ' 像素，时长 ' +
        duration +
        ' 毫秒'
    )
  }
  function run(reverse = false) {
    const now = performance.now()
    const previous = goal
    goal = reverse ? 1 - goal : 1
    // The graph and the light share a trajectory, even midway through a
    // reversal. Sample at input time instead of reusing the previous frame.
    if (reverse && frame) {
      curve = curve.retarget(elapsed(now), goal)
      let ms = 40
      for (let t = 0; t < 8000; t += 4) {
        const p = curve.at(t)
        if (Math.abs(p.value - goal) > 0.005 || Math.abs(p.velocity) > 0.15) ms = t + 4
      }
      duration = 20 * Math.ceil(ms / 20)
    } else {
      curve = spring(reverse ? previous : 0, goal, params)
      duration = config.duration
    }
    cancelAnimationFrame(frame)
    start = now
    plot()
    $('runway').setAttribute('data-running', '')
    tick(now)
  }
  function code() {
    if ($('sourceMode').value !== 'js') {
      showCode(
        'CSS',
        config.css,
        '这两个变量可控制开关的完整行程。最后一个采样点校正到终点，不能保留中途改向的速度。'
      )
    } else {
      showCode(
        'JavaScript',
        `import { motionValue } from 'grow-motion/value'

const x = motionValue(0, value => {
  document.querySelector('#dot').style.translate = value + 'px 0'
}, { precision: 0.05, restSpeed: 3 })

const tuning = { mass: ${params.mass}, stiffness: ${params.stiffness}, damping: ${params.damping} }
x.to(18, tuning)
document.querySelector('#reverse').onclick = () => {
  x.to(x.target === 18 ? 0 : 18, tuning)
}`,
        '准备一个 #dot 和一个 #reverse 按钮。改向时保留位置和速度，卸载时调用 x.destroy()。'
      )
    }
  }
  function update() {
    params = Object.fromEntries(sliders.map((id) => [id, $(id).valueAsNumber]))
    config = describe(params)
    $('ratio').textContent = config.ratio.toFixed(2)
    $('springKind').textContent =
      Math.abs(config.ratio - 1) < 0.00001 ? '临界阻尼' : config.ratio < 1 ? '欠阻尼' : '过阻尼'
    $('peak').textContent = (config.peak * 100).toFixed(1) + '%'
    $('duration').textContent = config.duration + ' ms'
    code()
    run()
  }
  function apply(key) {
    $('presets').value = key
    const values = key === 'custom' ? state.custom : presets[key]
    values.forEach((v, i) => {
      $(sliders[i]).value = v
    })
    update()
  }
  function preference() {
    $('playActions').hidden = media.matches
    if (media.matches) stop()
  }
  on('presets', 'change', () => apply($('presets').value))
  for (const n of sliders)
    on(n, 'input', () => {
      state.custom = sliders.map((id) => $(id).valueAsNumber)
      $('presets').value = 'custom'
      update()
    })
  on('slow', 'change', () => {
    const now = performance.now(),
      time = elapsed(now)
    rate = $('slow').checked ? 0.25 : 1
    if (frame) start = now - time / rate
    else run()
  })
  on('restore', 'click', () => {
    $('slow').checked = false
    rate = 1
    apply('quick')
  })
  on('sourceMode', 'change', code)
  on('replay', 'click', (e) => {
    cue(e)
    run()
  })
  on('reverse', 'click', (e) => {
    cue(e, 'snap')
    run(true)
  })
  signal.addEventListener(
    'abort',
    () => {
      cancelAnimationFrame(frame)
      $('runway')?.removeAttribute('data-running')
    },
    {
      once: true
    }
  )
  media.addEventListener('change', preference, { signal })
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) stop()
    },
    { signal }
  )
  update()
  preference()
}

function dragExperiment({ $, on, media, cue, signal, showCode }) {
  const rail = $('dockRail'),
    field = $('dockField'),
    puck = $('puck')
  const stops = [...rail.querySelectorAll('[data-lab-points] i')]
  let width = 0,
    points,
    origin = 0,
    restore = 0,
    holding = false,
    lastDelta = 0,
    ticket = 0
  const docking = () => $('releaseMode').value === 'dock'
  const friction = () => $('friction').valueAsNumber
  const limit = () => (docking() ? 16 : $('elasticLimit').valueAsNumber)
  const bounded = (v) => Math.max(0, Math.min(width, v))
  const nearest = (v) => snap(v, points)
  const signed = (v, max) => Math.max(-max, Math.min(max, v))
  const state = (text) => {
    $('dragState').textContent = text
  }
  const render = (v, velocity) => {
    const pos = rubber(v, -12, width + 12, 9)
    rail.style.setProperty('--dock-position', pos + 'px')
    rail.style.setProperty('--dock-tail', signed(velocity * 0.065, width / 3) + 'px')
    $('dragPosition').textContent = Math.round(pos) + ' px'
    $('dragSpeed').textContent = Math.round(velocity) + ' px/s'
    for (const [i, stop] of stops.entries()) stop.toggleAttribute('data-near', Math.abs(pos - points[i]) < 10)
  }
  const x = motionValue(0, render, { precision: 0.05, restSpeed: 2, signal })
  function report(announce = true) {
    const summary = docking()
      ? '第 ' + (points.indexOf(nearest(x.value)) + 1) + ' 档'
      : '停在 ' + Math.round((100 * x.value) / width) + '%'
    state(summary)
    if (announce) $('dockLive').textContent = summary
  }
  function measure() {
    const extent = rail.clientWidth
    if (!extent || width === extent) return
    const fraction = width ? bounded(x.target) / width : 0.5
    if (holding) restore *= extent / width
    width = extent
    points = stops.map((_, i) => (width * i) / 4)
    x.set(docking() && !holding ? nearest(fraction * width) : fraction * width)
    if (holding) origin = x.value - lastDelta
    else report(false)
  }
  const resize = new ResizeObserver(measure)
  measure()
  resize.observe(rail)
  signal.addEventListener('abort', () => resize.disconnect(), { once: true })

  function slide(promise, label) {
    const id = ++ticket
    state(label)
    promise.then((result) => {
      if (!signal.aborted && id === ticket && result === 'finished') report()
    })
  }
  function go(to, velocity = x.velocity) {
    slide(x.to(to, { stiffness: 570, damping: 36, velocity }), docking() ? '吸附中' : '移动中')
  }
  function release(velocity) {
    const initial = media.matches ? 0 : signed(velocity, width * 4)
    if (docking())
      go(
        snap(x.value, points, {
          velocity: initial,
          projection: 1000 / friction()
        }),
        initial
      )
    else
      slide(
        x.glide(initial, {
          min: 0,
          max: width,
          limit: limit(),
          friction: friction()
        }),
        '滑行中'
      )
  }
  function mapped(raw) {
    const v = rubber(raw, 0, width, limit())
    if (!docking() || raw <= 0 || raw >= width) return v
    return magnet(v, nearest(v), Math.min(32, width / 9), $('attraction').valueAsNumber / 100)
  }
  function follow({ delta, velocity }) {
    lastDelta = delta
    const raw = origin + delta
    const slope = (mapped(raw + 0.1) - mapped(raw - 0.1)) / 0.2
    x.set(mapped(raw), signed(velocity * slope, width * 4))
  }
  function done() {
    holding = false
    field.removeAttribute('data-hold')
  }
  drag(puck, {
    signal,
    axis: 'x',
    threshold: 4,
    onStart() {
      restore = docking() ? nearest(x.target) : bounded(x.value)
      x.stop()
      origin = x.value
      holding = true
      field.setAttribute('data-hold', '')
      state('跟手中')
    },
    onMove: follow,
    onEnd(p) {
      follow(p)
      done()
      cue(p.event, 'snap')
      release(x.velocity)
    },
    onCancel() {
      done()
      if (signal.aborted) return
      go(restore, 0)
    }
  })
  function moveBy(dir, event, wrap = false) {
    if (holding) return
    const current = x.target
    const next =
      dir > 0
        ? points.find((p) => p > current + 0.5)
        : points
            .slice()
            .reverse()
            .find((p) => p < current - 0.5)
    cue(event)
    go(next ?? (wrap ? 0 : dir > 0 ? width : 0))
  }
  on('puck', 'keydown', (e) => {
    if (holding || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
    e.preventDefault()
    if (e.key === 'Home' || e.key === 'End') go(e.key === 'Home' ? 0 : width)
    else moveBy(e.key === 'ArrowRight' ? 1 : -1, e)
  })
  on('puck', 'click', (e) => moveBy(1, e, true))
  on('dockNext', 'click', (e) => moveBy(1, e))
  on('dockPrev', 'click', (e) => moveBy(-1, e))
  on('flick', 'click', (e) => {
    if (holding) return
    const direction = x.value <= width / 2 ? 1 : -1
    if (media.matches) return moveBy(direction, e)
    cue(e, 'snap')
    release(direction * width * 2.36)
  })
  function describeRelease() {
    const dock = docking()
    field.toggleAttribute('data-free', !dock)
    $('attraction').hidden = !dock
    $('elasticLimit').hidden = dock
    $('dragNote').textContent = media.matches
      ? '松手后直接停在选定位置，拖动仍然跟手。'
      : dock
        ? '根据松手速度预测 ' + Math.round(1000 / friction()) + ' ms 后的位置，再吸附到最近一档。'
        : '滑行阻力越小，松手后滑得越远。越过边缘时，滑块会减速回弹。'
    const outcome = dock
      ? `const goal = snap(x.value, points, { velocity, projection: ${Math.round(1000 / friction())} })
    x.to(goal, { velocity })`
      : `x.glide(velocity, { min: 0, max: 180, friction: ${friction()}, limit: ${limit()} })`
    showCode(
      'JavaScript',
      `import { motionValue, drag, rubber${dock ? ', magnet, snap' : ''} } from 'grow-motion'

const el = document.querySelector('#handle')
${dock ? 'const points = [0, 45, 90, 135, 180]\n' : ''}const x = motionValue(0, n => { el.style.translate = n + 'px 0' })
let start = 0
const dispose = drag(el, {
  axis: 'x',
  onStart() { x.stop(); start = x.value },
  onMove({ delta }) {
    const v = rubber(start + delta, 0, 180, ${limit()})
    x.set(${dock ? `magnet(v, snap(v, points), 20, ${$('attraction').valueAsNumber / 100})` : 'v'})
  },
  onEnd({ velocity }) {
    ${outcome}
  },
  onCancel() { x.to(start, { velocity: 0 }) }
})`,
      '示例按 180 px 行程计算。让 #handle 保留 touch-action: pan-y pinch-zoom，并为它提供键盘操作。卸载时调用 dispose() 和 x.destroy()。'
    )
  }
  on('releaseMode', 'change', () => {
    describeRelease()
    if (!holding) release(x.velocity)
  })
  for (const id of ['friction', 'attraction', 'elasticLimit'])
    on(id, 'input', () => {
      describeRelease()
      if (x.active) release(x.velocity)
    })
  on('dragReset', 'click', () => {
    $('releaseMode').value = 'dock'
    $('friction').value = 7
    $('attraction').value = 55
    $('elasticLimit').value = 16
    describeRelease()
    go(width / 2, 0)
  })
  media.addEventListener('change', describeRelease, { signal })
  describeRelease()
}

function sharedExperiment({ $, on, media, cue, signal, showCode }) {
  const stage = $('photoStage'),
    tile = $('sharedPhoto'),
    image = $('motionPhoto')
  const easing = () =>
    $('photoEase').value === 'bouncy' ? 'cubic-bezier(.2,.94,.3,1.2)' : 'cubic-bezier(.22,.8,.3,1)'
  let expanded = false,
    generation = 0
  function photo() {
    const id = $('photoChoice').value
    const [name, description] = photos[id]
    image.src = './assets/' + id + '.webp'
    $('photoTitle').textContent = name
    $('photoSubtitle').textContent = description
    tile.setAttribute('aria-label', name + '照片')
  }
  function layout(next) {
    expanded = next
    stage.toggleAttribute('data-open', expanded)
    tile.setAttribute('aria-expanded', String(expanded))
    $('togglePhoto').querySelector('span').textContent = expanded ? '收起照片' : '展开照片'
    $('photoState').textContent = expanded ? '已展开' : '缩略图'
  }
  async function toggle(e) {
    cue(e)
    const id = ++generation
    const job = shared(tile, () => layout(!expanded), {
      signal,
      duration: $('photoDuration').valueAsNumber,
      easing: easing()
    })
    if (!media.matches) $('photoState').textContent = expanded ? '展开中' : '收起中'
    await job
    if (!signal.aborted && id === generation) $('photoState').textContent = expanded ? '已展开' : '缩略图'
  }
  function code() {
    showCode(
      'JavaScript',
      `import { shared } from 'grow-motion/shared'

const photo = document.querySelector('#photo')
photo.addEventListener('click', () => {
  shared(photo, () => {
    const open = photo.classList.toggle('expanded')
    photo.setAttribute('aria-expanded', String(open))
  }, {
    duration: ${$('photoDuration').valueAsNumber},
    easing: '${easing()}'
  })
})`,
      '为 #photo 和 .expanded 分别设置起始和展开布局。可以反复切换，系统开启减少动态后直接显示新布局。'
    )
  }
  on('sharedPhoto', 'click', toggle)
  on('togglePhoto', 'click', toggle)
  on('photoChoice', 'change', photo)
  on('photoDuration', 'input', code)
  on('photoEase', 'change', code)
  on('photoReset', 'click', () => {
    $('photoChoice').value = 'aurora'
    $('photoDuration').value = 420
    $('photoEase').value = 'smooth'
    generation++
    shared(tile, () => layout(false), { duration: 0, signal })
    photo()
    code()
  })
  layout(false)
  photo()
  code()
}

export function connectMotion(root, signal) {
  const $ = (id) => root.querySelector('#' + id)
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const outputs = feedback({ signal })
  const sound = $('labSound'),
    haptics = $('labHaptics')
  const state = { custom: [1, 640, 32] }
  const experiments = {
    spring: springExperiment,
    drag: dragExperiment,
    shared: sharedExperiment
  }
  let experiment
  const showCode = (language, code, help) => {
    $('snippet').setAttribute('language', language)
    $('snippet').code = code
    $('codeHelp').textContent = help
  }
  function preferences() {
    const reduced = media.matches
    $('explain').textContent = reduced
      ? '系统已开启减少动态，保留直接操作与最终状态。'
      : hints[$('labModes').value]
    for (const [el, available] of [
      [sound, window.AudioContext || window.webkitAudioContext],
      [haptics, navigator.vibrate]
    ]) {
      el.disabled = reduced || !available
      el.title = reduced
        ? '减少动态时不提供提示'
        : !available
          ? '该设备不支持此反馈'
          : '只在本次实验室体验中有效'
    }
    if (reduced) {
      sound.checked = haptics.checked = false
      outputs.disable()
    }
  }
  for (const toggle of [sound, haptics]) {
    toggle.addEventListener(
      'click',
      (event) => {
        // Only the trusted native control activation may opt into output.
        if (event.composedPath()[0]?.localName !== 'input') return
        if (!event.isTrusted || toggle.disabled) return event.preventDefault()
        if (!sound.checked && !haptics.checked) return outputs.disable()
        if (
          !outputs.enable(event, {
            sound: sound.checked,
            haptics: haptics.checked
          })
        )
          event.preventDefault()
      },
      { signal }
    )
  }
  function select() {
    experiment?.abort()
    experiment = new AbortController()
    const mode = $('labModes').value
    $('bench').dataset.experiment = mode
    for (const panel of root.querySelectorAll('[data-lab-panel]'))
      panel.hidden = panel.dataset.labPanel !== mode
    $('sourceMode').hidden = mode !== 'spring'
    preferences()
    const panelSignal = experiment.signal
    experiments[mode]({
      $,
      media,
      state,
      showCode,
      signal: panelSignal,
      on: (id, type, fn) => $(id).addEventListener(type, fn, { signal: panelSignal }),
      cue: (event, name) => outputs.play(event, name)
    })
  }
  $('labModes').addEventListener('change', select, { signal })
  signal.addEventListener('abort', () => experiment?.abort(), { once: true })
  media.addEventListener('change', preferences, { signal })
  select()
}
