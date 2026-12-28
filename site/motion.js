import { solve, describe } from './spring.js'
import { icon, link } from './catalog.js'

const presets = { quick: [1, 1024, 48], bounce: [1, 420, 19], calm: [1.4, 350, 45] }
export function motionView() {
  return `<section data-page id="lab">
    <h1>动效实验室</h1>
    <p>调整弹簧的质量、刚度与阻尼，观察它如何起步、越过终点并停稳。</p>
    <grow-grid id="bench" gap="20">
      <grow-card>
        <grow-stack row wrap spread>
          <h2>弹簧曲线</h2>
          <grow-segmented id="presets" value="quick" label="弹簧预设">
            <grow-option value="quick">轻快</grow-option>
            <grow-option value="bounce">弹性</grow-option>
            <grow-option value="calm">沉稳</grow-option>
          </grow-segmented>
        </grow-stack>
        <figure>
          <svg id="plot" viewBox="0 0 560 230" role="img" aria-label="弹簧位移随时间变化的曲线">
            <defs>
              <linearGradient id="subtle" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="var(--grow-active)" stop-opacity=".16"/>
                <stop offset="100%" stop-color="var(--grow-active)" stop-opacity="0"/>
              </linearGradient>
            </defs>
            <g stroke="var(--grow-line)" fill="none">
              <path d="M12 10V212H548V10M146 10V212M280 10V212M414 10V212M12 112H548M12 162H548"/>
              <path id="goal" stroke-dasharray="5 5" stroke="var(--grow-border)"/>
              <path id="shade" fill="url(#subtle)" stroke="none"/>
              <path id="trace" stroke-width="2.7" stroke="var(--grow-active)" stroke-linecap="round"/>
            </g>
            <circle id="marker" r="5" fill="var(--grow-active)" stroke="var(--grow-surface)" stroke-width="2"/>
          </svg>
          <figcaption><span>0 ms</span><span id="spanTime"></span></figcaption>
        </figure>
        <div id="runway" aria-hidden="true"><span id="orb"></span></div>
        <grow-stack row spread wrap id="playActions">
          <grow-button id="replay" size="sm">${icon('replay', 15)}重播</grow-button>
          <grow-button id="reverse" size="sm" variant="secondary">${icon('motion', 16)}反向</grow-button>
        </grow-stack>
      </grow-card>
      <grow-card>
        <grow-stack gap="17" id="adjust">
          <grow-stack row spread>
            <h2>参数</h2><grow-button id="restore" variant="ghost" size="sm">重置</grow-button>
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
      </grow-card>
    </grow-grid>
    <p id="explain">试着在光点到达终点前按「反向」，它会保留当时的速度，再减速折返。</p>
    <grow-stack row wrap spread data-sectionhead>
      <h2>带回你的项目</h2>${link('motion-guide', '动效与可访问性 ' + icon('arrow', 16))}
    </grow-stack>
    <grow-code id="snippet" language="CSS"></grow-code>
    <p data-help>在引入组件后使用这两个变量，控制开关滑块的完整行程。时长为采样值，最后一点校正到终点。开启减少动态时直接切换状态。</p>
  </section>`
}

export function connectMotion(root, signal) {
  const $ = (selector) => root.querySelector('#' + selector)
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const sliders = ['mass', 'stiffness', 'damping']
  let params,
    config,
    frame,
    start,
    initial,
    speed,
    goal = 1
  function draw(x, offset) {
    const progress = solve(params, (offset * config.duration) / 1000).x
    $('marker').setAttribute('cx', 12 + 536 * offset)
    $('marker').setAttribute('cy', 212 - (195 * progress) / (1.08 + config.peak))
    $('orb').style.left = 30 + 40 * x + '%'
  }
  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
    draw(goal, 1)
  }
  function tick(now) {
    const s = Math.max(0, (now - start) / 1000)
    if (media.matches || document.hidden || s >= config.duration / 1000) return stop()
    draw(solve(params, s, initial, speed, goal).x, (s * 1000) / config.duration)
    frame = requestAnimationFrame(tick)
  }
  function run(reverse = false) {
    const now = performance.now()
    const state =
      reverse && frame ? solve(params, (now - start) / 1000, initial, speed, goal) : { x: goal, v: 0 }
    cancelAnimationFrame(frame)
    initial = reverse ? state.x : 0
    speed = reverse ? state.v : 0
    goal = reverse ? 1 - goal : 1
    start = now
    tick(now)
  }
  function update() {
    params = Object.fromEntries(sliders.map((n) => [n, $(n).valueAsNumber]))
    config = describe(params)
    const { duration, ratio, peak, css } = config
    const h = 195 / (1.08 + peak)
    const path = Array.from({ length: 241 }, (_, i) => {
      const x = 12 + (536 * i) / 240,
        y = 212 - h * solve(params, (duration * i) / 240000).x
      return (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2)
    }).join('')
    $('goal').setAttribute('d', 'M12 ' + (212 - h) + 'H548')
    $('shade').setAttribute('d', path + 'V212H12Z')
    $('trace').setAttribute('d', path)
    $('ratio').textContent = ratio.toFixed(2)
    $('peak').textContent = (peak * 100).toFixed(1) + '%'
    $('duration').textContent = duration + ' ms'
    $('spanTime').textContent = duration + ' ms'
    $('snippet').code = css
    run()
  }
  function apply(key) {
    $('presets').value = key
    presets[key].forEach((v, i) => {
      $(sliders[i]).value = v
    })
    update()
  }
  const respectMotion = () => {
    $('playActions').hidden = media.matches
    $('explain').textContent = media.matches
      ? '系统已开启减少动态，曲线和数值仍会随参数更新。'
      : '试着在光点到达终点前按「反向」，它会保留当时的速度，再减速折返。'
    if (media.matches) stop()
  }
  $('presets').addEventListener('change', (e) => apply(e.target.value))
  sliders.forEach((n) => $(n).addEventListener('input', update))
  $('restore').addEventListener('click', () => apply('quick'))
  $('replay').addEventListener('click', () => run())
  $('reverse').addEventListener('click', () => run(true))
  signal.addEventListener('abort', () => cancelAnimationFrame(frame))
  media.addEventListener('change', respectMotion, { signal })
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) stop()
    },
    { signal }
  )
  update()
  respectMotion()
}
