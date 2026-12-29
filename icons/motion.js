// Each path owns a short sequence of poses in viewBox units. The SVG itself
// stays still so layout, focus rings and a host's transforms are unaffected.
const running = new WeakMap()
const handoff = new WeakMap()
const noop = () => {}
const center = [12, 12]
const floor = [12, 21]
const hinge = [12, 4]
const press = [
  [0, 0, 0, 0.9, 0.86],
  [0, 0, 0, 1.04]
]
const size = (n) => [0, 0, 0, n]
const turn = (n) => [0, 0, n]
const offset = (y) => [0, y]

function middle(path) {
  const { x, y, width, height } = path.getBBox()
  return [x + width / 2, y + height / 2]
}

export function playIcon(svg, motion) {
  running.get(svg)?.()
  const doc = svg?.ownerDocument
  const win = doc?.defaultView
  const first = svg?.children[0]
  const d = first?.getAttribute('d')
  if (!win || !svg.isConnected || !first?.animate || !d) return noop
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  if (reduce.matches) return noop
  const detail = svg.children[1]?.getAttribute('d')
  const second = detail ? svg.children[1] : null
  const accent = second || first
  const previous = handoff.get(svg)
  const start =
    previous && previous.motion === motion && previous.d === d && previous.detail === detail
      ? previous.poses
      : []
  handoff.delete(svg)
  const tracks = []
  const animations = []
  const extra = []

  function copy(line, { stroke, fill, color }) {
    const piece = doc.createElementNS(svg.namespaceURI, 'path')
    piece.setAttribute('d', line)
    piece.style.pointerEvents = 'none'
    extra.push(piece)
    svg.append(piece)
    // Let theme changes reach pieces through the existing selectors where
    // possible, including secondary strokes in two-tone shadow DOM icons.
    const paint = win.getComputedStyle(piece)
    if (paint.stroke !== stroke) piece.style.stroke = stroke === color ? 'currentColor' : stroke
    if (paint.fill !== fill) piece.style.fill = fill === color ? 'currentColor' : fill
    return piece
  }

  // Poses are [x, y, degrees, scaleX, scaleY, opacity, unwritten fraction].
  function move(path, poses, pivot, pace = 112, delay = 0, ink = false) {
    if (!path) return
    const [ox, oy] = pivot || (path === first ? center : middle(path))
    const length = ink && (+path.getAttribute('pathLength') || path.getTotalLength())
    if (length) {
      // Keep a quiet guide under a moving stroke, including single-path ticks.
      const guide = copy(path.getAttribute('d'), win.getComputedStyle(path))
      guide.style.fill = 'none'
      guide.style.opacity = '.3'
    }
    const loop = motion === 'turn' || motion === 'spin'
    const frames = [[], ...poses, loop ? turn(360) : motion === 'tumble' ? turn(90) : []].map(
      ([x = 0, y = 0, angle = 0, w = 1, h = w, opacity = 1, rest = 0]) => ({
        transformOrigin: ox + 'px ' + oy + 'px',
        transform: `translate(${x}px,${y}px) rotate(${angle}deg) scale(${w},${h})`,
        opacity,
        ...(length && { strokeDasharray: String(length), strokeDashoffset: String(rest * length) }),
        easing: 'cubic-bezier(.37,0,.24,1)'
      })
    )
    if (loop) {
      frames[1].offset = 0.19
      frames[2].offset = 0.82
      frames[1].easing = 'cubic-bezier(.33,0,.17,1)'
    }
    const dot = motion === 'orbit' && path !== first && path !== second
    if (dot) {
      frames[0].strokeDashoffset = '0'
      frames.at(-1).strokeDashoffset = '-.98'
    }
    if (path === scanLine || dot) {
      frames[0].opacity = frames.at(-1).opacity = 0
    }
    Object.assign(frames[0], start[tracks.length])
    tracks.push(path)
    animations.push(path.animate(frames, { duration: pace * (poses.length + 1), delay, fill: 'both' }))
  }
  function both(poses, pivot = center, pace, delay = 0) {
    move(first, poses, pivot, pace)
    move(second, poses, pivot, pace, delay)
  }
  // Only absolute moves can start independent pieces. Keep relative commands
  // with their own prefix and never overwrite d, even for a single frame.
  function parts(path, action) {
    const lines = path.getAttribute('d').split(/(?=M)/)
    if (lines.length < 2 || lines.length > 8 || !lines[0].startsWith('M')) return action(path, 0)
    const { stroke, fill, color } = win.getComputedStyle(path)
    animations.push(path.animate({ opacity: [0, 0] }, { duration: 1, fill: 'both' }))
    lines.map((line) => copy(line, { stroke, fill, color })).forEach(action)
  }

  let scanLine
  switch (motion) {
    case 'right':
    case 'left':
    case 'up':
    case 'down':
    case 'fly': {
      const x = motion === 'left' ? -1 : motion === 'right' || motion === 'fly' ? 1 : 0
      const y = motion === 'down' ? 1 : motion === 'right' || motion === 'left' ? 0 : -1
      const lead = (a, s) => [a * x, a * y, 0, x ? s : 2 - s, y ? s : 2 - s]
      both([lead(-0.8, 0.93), lead(1.23, 1.014), lead(-0.24, 0.99)], center, 98, 12)
      break
    }
    case 'lift':
      both(
        [
          [0, 0.72, 0, 1.035, 0.92],
          [-0.13, -1.21, -2, 0.98, 1],
          [0.12, 0.24, 1]
        ],
        center,
        129,
        21
      )
      break
    case 'take':
    case 'drop': {
      const dir = motion === 'take' ? -1 : 1
      move(first, [offset(-0.5 * dir), offset(0.45 * dir)], center, 138, 70)
      move(second, [offset(-1.2 * dir), offset(2.25 * dir), offset(-0.3 * dir)], center, 116)
      break
    }
    case 'swap':
      move(first, [[-1.35], [0.48]])
      move(second, [[1.35], [-0.48]])
      break
    case 'fold':
      both(
        [
          [0, 0, 0, 0.69, 1.04],
          [0, 0, 0, 1.06, 1]
        ],
        center,
        148
      )
      break
    case 'expand':
      move(first, [
        [0, 0, 0, 0.82, 1],
        [0, 0, 0, 1.07, 1]
      ])
      move(second, [[1.4, 0, 0, 1.08, 1], [-0.45]], center, 110, 42)
      break
    case 'stack':
      move(first, [
        [0, -1.35, -4],
        [0, 0.28, 1.4]
      ])
      move(
        second,
        [
          [0, 1.25, 2],
          [0, -0.5, -0.6]
        ],
        center,
        132,
        32
      )
      break
    case 'plus':
      move(first, press)
      move(second, [[0, 0, -16, 0.7], [0, 0, 9, 1.1], turn(-2)], undefined, 121)
      break
    case 'snap':
      both(
        [
          [0, 0.5, 0, 0.9, 0.94],
          [0, -0.22, 0, 1.03]
        ],
        center,
        87,
        34
      )
      break
    case 'cross':
      if (second) move(first, press)
      move(accent, [[0, 0, 20, 0.74], [0, 0, -7, 1.06], turn(1.5)], undefined, 97)
      break
    case 'focus':
      move(first, [size(0.95), size(1.025)])
      move(second, [[0, 0, 0, 0.58], [0, 0, 0, 1.2], size(0.97)], undefined, 102, 22)
      break
    case 'scan':
      if (second) move(first, [size(1.015), size(0.998)])
      parts(accent, (path, i) =>
        move(
          path,
          i
            ? [size(0.96), size(1.025)]
            : [
                [0, -2.85, 0, 0.8, 1],
                [0, 2.85, 0, 0.8, 1]
              ],
          center,
          172
        )
      )
      break
    case 'read':
      both([size(0.96), size(1.02)], center, 147)
      scanLine = copy('M3 12h18', win.getComputedStyle(accent))
      move(
        scanLine,
        [
          [0, -5, 0, 0.88, 1, 0.75],
          [0, 5, 0, 0.94, 1, 0.8]
        ],
        center,
        158
      )
      break
    case 'check':
    case 'draw':
    case 'pulse': {
      const dot = motion === 'pulse' && second && second.getBBox().width < 1
      if (second && !dot) move(first, [size(0.96), size(1.02)])
      move(
        dot ? first : accent,
        [
          [0, 0, 0, 0.95, 1, 0.55, motion === 'check' ? 0.92 : 0.78],
          [0, 0, 0, 1.05, 1.08, 1, 0.24],
          size(1.03)
        ],
        undefined,
        115,
        0,
        true
      )
      if (dot) move(second, [size(1.7), size(0.9)], undefined, 88, 232)
      break
    }
    case 'write':
      move(
        first,
        [
          [-0.86, 0.48, -3.2, 0.97],
          [0.86, -0.38, 3.1, 0.965],
          [-0.18, -0.4, -1]
        ],
        center
      )
      move(second, [[0, 0, 0, 1, 1, 0.6, 0.82]], undefined, 159, 84, true)
      break
    case 'cursor':
      move(first, [[0.78], [-0.12]])
      move(second, [[0, 0, 0, 0.75, 1, 0.08], [], [0, 0, 0, 0.88, 1, 0.28]], undefined, 132, 57)
      break
    case 'toggle':
      move(first, [[0, 0, 0, 1.04, 0.98], size(0.99)])
      move(second, [[-2.65, 0, 0, 0.95, 1.1], [0.5, 0, 0, 1.07, 0.96], [-0.15]], undefined, 126)
      break
    case 'spring':
      move(first, [[0, 0, -3, 1.04, 0.88], [0, 0, 3, 0.97, 1.05], turn(-1)], floor, 142)
      move(second, [[0, 0, 3, 1, 0.9], [0, 0, -4, 1, 1.04], turn(2)], floor, 128, 62)
      break
    case 'sun':
      move(first, [size(0.91), size(1.06)])
      move(second, [[0, 0, -15, 0.78], [0, 0, 9, 1.025], turn(-1)], undefined, 139)
      break
    case 'spark':
      move(first, [[0, 0, -10, 0.85], [0, 0, 7, 1.07], turn(-2)], middle(first), 125)
      move(second, [[0, 0, -28, 0.57], [0, 0, 20, 1.17], turn(-4)], undefined, 105, 124)
      break
    case 'turn':
    case 'spin': {
      // Pull in the arrowheads before the turn, then settle at 360°.
      const scale = motion === 'spin' ? 0.985 : 0.87
      const sequence = [
        [0, 0, -10, scale],
        [0, 0, 366, scale]
      ]
      if (motion === 'spin')
        move(accent, sequence, first.getBBox().width < 6 ? middle(first) : middle(accent), 193)
      else both(sequence, center, 174)
      break
    }
    case 'tune':
      move(first, [[0, 0, 0, 0.94, 1], size(1.015)])
      move(second, [[-1.33], [0.38], [-0.12]], center, 102)
      break
    case 'weigh':
      move(first, [size(0.965), size(1.02)])
      if (second)
        parts(second, (p, i) =>
          move(p, i ? [turn(-21), turn(9), turn(-2)] : [size(0.94), size(1.04)], [12, 12], 129)
        )
      break
    case 'needle': {
      // These pointers turn around the root of their first stroke.
      const { x, y } = accent.getPointAtLength(0)
      move(accent, [turn(-25), turn(7), turn(-2)], [x, y], 124)
      break
    }
    case 'dial':
      move(accent, [turn(-29), turn(13), turn(-4), turn(1.5)], center, 117)
      break
    case 'orbit': {
      // The sphere and band share a tilt so the band always passes through
      // the cut-outs. A short, rounded dash follows the actual orbital path.
      const band = [[0, 0, -10, 0.96], [0, 0, 7, 1.025], turn(-2)]
      move(first, [[0, 0, -10, 0.94], [0, 0, 7, 1.01], turn(-2)], center, 158)
      if (second) {
        move(second, band, center, 158)
        const style = win.getComputedStyle(second)
        const outer = Math.min(4.9, Math.max(2.48, parseFloat(style.strokeWidth) * 1.73))
        for (const core of [false, true]) {
          const dot = copy(detail, style)
          dot.setAttribute('pathLength', '1')
          dot.style.fill = 'none'
          dot.style.strokeWidth = core ? outer * 0.34 : outer
          if (core) dot.style.stroke = 'var(--grow-surface, Canvas)'
          dot.style.strokeLinecap = 'round'
          dot.style.strokeDasharray = '.002 .998'
          move(dot, band, center, 158)
        }
      }
      break
    }
    case 'axis':
      move(first, [size(0.965), size(1.015)], center, 154)
      move(second, [[0, 0, -3, 0.56, 0.965], [0, 0, 2, 1.07, 1.015], turn(-1)], center, 154)
      break
    case 'facet':
      both([[0, 0, -8, 0.78, 0.96], [0, 0, 5, 1.04, 1], turn(-1.3)], center, 139)
      break
    case 'signal':
      move(first, [[0, 0, 0, 1, 1, 0.6, 0.68], size(1.01)], center, 138, 0, true)
      if (second) parts(second, (p, i) => move(p, [size(0.84), size(1.1)], undefined, 109, i * 47))
      break
    case 'cells':
      parts(first, (p, i) => move(p, [size(0.74), size(1.07)], middle(p), 104, i * 42))
      move(second, [[0, 0, -22, 0.73], turn(8)], undefined, 116, 100)
      break
    case 'beat':
      if (second) move(first, press)
      move(accent, [size(0.92), size(1.12), size(0.97), size(1.06)], undefined, 92)
      break
    case 'sound':
      move(first, [
        [0.5, 0, 0, 0.9, 1],
        [0, 0, 0, 1.07, 1]
      ])
      if (second)
        parts(second, (p, i) =>
          move(
            p,
            [
              [-0.72, 0, 0, 0.82, 0.8, 0.4],
              [0.6, 0, 0, 1.1, 1.08]
            ],
            undefined,
            131,
            46 * i + 37
          )
        )
      break
    case 'music':
      move(first, [[0, 0.79, -5], [0, -0.86, 4], turn(-1)], [12, 16], 102)
      move(second, [[0, 0.73, -5, 1.035, 0.93], [0, -0.78, 4, 0.98, 1.07], turn(-1)], [12, 16], 102, 13)
      break
    case 'drum':
      move(first, [[0, 0, 0, 1.03, 0.93], size(1.01)], floor, 112, 57)
      if (second)
        parts(second, (p, i) =>
          move(
            p,
            [
              [0, 0.86, i ? -16 : 16],
              [0, -0.16, i ? 6 : -6]
            ],
            undefined,
            108,
            i * 124
          )
        )
      break
    case 'bars':
      parts(accent, (p, i) =>
        move(
          p,
          [
            [0, 0, 0, 1, 0.49],
            [0, 0, 0, 1, 1.12],
            [0, 0, 0, 1, 0.89]
          ],
          undefined,
          93,
          i * 29
        )
      )
      break
    case 'flash':
      if (second) move(first, [size(0.97), size(1.025)])
      move(
        accent,
        [
          [0.5, -0.72, 0, 0.9, 0.94, 0.22],
          [0, 0.64, 0, 1.06],
          [0, 0, 0, 0.97, 1, 0.53]
        ],
        undefined,
        97
      )
      break
    case 'ring':
      both([turn(-7), turn(6), turn(-4), turn(2), turn(-1)], center, 77)
      break
    case 'bell':
      move(first, [turn(-13), turn(10), turn(-5), turn(2)], second ? hinge : center, 102)
      move(second, [[1.6, 0.22, -9], [-1.18, 0.26, 7], [0.63, 0, -3], [-0.32]], undefined, 98, 74)
      break
    case 'dots':
      if (second) move(first, [offset(0.43), offset(-0.18)], center, 127)
      parts(accent, (p, i) =>
        move(p, [[0, 0.38, 0, 1.14, 0.79], [0, -2.17, 0, 0.98, 1.12], offset(0.3)], middle(p), 95, i * 66)
      )
      break
    case 'land':
    case 'hop':
      both(
        [
          [0, 0, 0, 1.04, 0.9],
          [0, motion === 'hop' ? -1.49 : -1.18, 0, 0.98, 0.98],
          [0, 0, 0, 1.04, 0.93],
          size(1.01)
        ],
        floor,
        109,
        23
      )
      break
    case 'swing':
      both([turn(8), turn(-6), turn(2.2), turn(-0.68)], hinge, 123, 24)
      break
    case 'roll':
      move(
        first,
        [
          [-0.64, 0.2, 1.5],
          [0.87, -1.08, -3.2],
          [0.48, 0.31, 1.5],
          [-0.13, 0, -0.6]
        ],
        floor,
        108
      )
      if (second)
        parts(second, (p, i) => {
          const single = p.getBBox().width < 9
          move(
            p,
            [
              [-0.64, 0.12, single ? -15 : 1, 1.01, 0.95],
              [0.87, -1.16, single ? 23 : -3],
              [0.48, 0.17, 1, 1.09, 0.88],
              [-0.14]
            ],
            undefined,
            108,
            single && !i ? 18 : 0
          )
        })
      break
    case 'hover':
      move(first, [size(0.96), size(1.03)], center, 161)
      if (second)
        parts(second, (p, i) =>
          move(
            p,
            [[0, 0.16, 0, 0.86, 0.86, 0.63, 0.31], [0, -0.32, 0, 1.07, 1.07, 1, 0.08], size(0.98)],
            undefined,
            106,
            23 * i,
            true
          )
        )
      break
    case 'rotor':
      move(first, [offset(0.45), offset(-0.83), offset(0.2)], center, 133)
      if (second)
        parts(second, (p, i) =>
          move(
            p,
            [[0, 0.33, 0, 0.18, 1], [], [0, -0.8, 0, 0.16, 1], [], [0, 0.2, 0, 0.43, 1]],
            undefined,
            89,
            i * 16
          )
        )
      break
    case 'float':
      move(first, [[-0.52, -0.87, -4], [0.57, 0.53, 3], turn(-1)], center, 163)
      move(
        second,
        [
          [0.72, 0.5, 2],
          [-0.68, -0.36, -2]
        ],
        center,
        194,
        52
      )
      break
    case 'drift':
      both([[-0.74, -0.45, -3], [0.71, 0.23, 2], turn(-0.65)], center, 159, 24)
      break
    case 'gust':
      move(
        first,
        [
          [-0.88, 0, 0, 0.96, 1],
          [0.88, 0, 0, 1.02, 1]
        ],
        center,
        168
      )
      if (second)
        parts(second, (p, i) => move(p, [[-0.76, 0, 0, 0.81, 1, 0.54], [0.7]], undefined, 150, i * 36 + 61))
      break
    case 'steam':
    case 'rain': {
      const sign = motion === 'rain' ? 1 : -1
      if (second) move(first, [[0, 0.45, 0, 1.03, 0.97], offset(-0.24)], floor, 148)
      parts(accent, (p, i) =>
        move(
          p,
          [
            [-0.35, 1.17 * sign, 0, 1, 1, 0.86],
            [-0.56, 1.76 * sign, 0, 0.97, 0.65, 0.03],
            [0.26, -1.05 * sign, 0, 0.97, 0.63, 0.09],
            [0.22, -0.59 * sign, 0, 1, 0.87, 0.77]
          ],
          undefined,
          85,
          (sign < 0 ? 102 : 53) * i
        )
      )
      break
    }
    case 'drive':
      both([[-0.65, 0, -2], [1.08, -0.43, 1], [-0.12]], floor, 121, 19)
      break
    case 'serve':
      move(first, [offset(0.4), offset(-0.2)])
      move(second, [offset(0.76), [0, -1.35, -3], offset(0.35)], center, 137)
      break
    case 'candle':
      if (second) move(first, press)
      parts(accent, (p, i) =>
        move(
          p,
          i < 3
            ? [offset(0.4), offset(-0.18)]
            : [
                [0.4, -0.35, 0, 1.12],
                [-0.25, 0.2, 0, 0.76, 0.83, 0.46]
              ],
          undefined,
          120,
          42 * i
        )
      )
      break
    case 'swim':
      move(first, [[0.6, 0.31, 3], [-0.78, -0.28, -3], turn(1)], center, 119)
      move(second, [[0.36, -0.42, -11], [-0.55, 0.38, 8], turn(-2)], undefined, 129, 33)
      break
    case 'wings':
      move(
        first,
        [[0, 0.31, 0, 0.61, 0.97], [0, -0.43, 0, 1.035, 1], [0, -0.8, 0, 0.74, 0.96], size(1.025)],
        center,
        114
      )
      move(second, [offset(0.38), offset(-0.77), offset(0.14)], center, 135)
      break
    case 'flutter':
      move(first, [offset(0.6), offset(-0.94), offset(0.27)], center, 106)
      move(
        second,
        [[0, 0, 0, 0.56, 0.75], [], [0, -0.7, 0, 0.62, 0.78], [], [0, 0, 0, 0.81, 0.9]],
        undefined,
        83
      )
      break
    case 'pearls':
      move(first, [turn(4), turn(-1.5)])
      if (second)
        parts(second, (p, i) => move(p, [offset(0.68), [0.56, -1.17], offset(0.28)], center, 105, i * 53))
      break
    case 'pour':
      both([turn(4), [0, 0, -12, 0.975], turn(2)], center, 139, 28)
      break
    case 'race':
      move(first, [[-0.78, 0.42, -3, 0.98], [0.94, -0.55, 3.8, 0.96], [-0.26]], floor, 106)
      move(
        second,
        [
          [0.88, -0.64, 5],
          [-0.67, 0.27, -4]
        ],
        center,
        128,
        38
      )
      break
    case 'wave':
      both([[0, 0, -9, 0.985], [0, 0, 7, 0.985], turn(-5), turn(2)], floor, 117, 17)
      break
    case 'nod':
      move(first, [turn(-4), turn(1.5)])
      move(second, [[0.43, 0.95, -7], [0, -0.58, 3], offset(0.12)], undefined, 115)
      break
    case 'pop':
      move(
        first,
        [
          [0, 0.5, 0, 1.02, 0.92],
          [0, -0.39, 0, 0.98, 1.018]
        ],
        floor
      )
      move(
        second,
        second && second.getBBox().height > 12
          ? [size(0.94), [0, -0.35, 0, 1.05], size(0.99)]
          : [[0, 0.57, 0, 0.7], [0, -0.77, 0, 1.17], size(0.96)],
        undefined,
        107,
        70
      )
      break
    case 'blink':
      move(first, [[0, 0, 0, 1, 0.92], size(1.02)])
      if (second)
        parts(second, (p, i) =>
          move(
            p,
            i === 2 ? [offset(0.23), offset(-0.51)] : [[-0.85], [0.6, 0, 0, 1, 0.1], [0.52, 0, 0, 1, 1.09]],
            undefined,
            102
          )
        )
      break
    case 'screen':
      move(
        first,
        [
          [0, 0.52, 0, 0.94, 0.875],
          [0, -0.14, 0, 1.015, 1.025]
        ],
        [12, 16],
        121
      )
      move(
        second,
        [
          [0, 0.52, 0, 0.94, 0.875, 0.48],
          [0, -0.14, 0, 1.015, 1.025]
        ],
        [12, 16],
        121,
        11
      )
      break
    case 'charge':
      if (second) move(first, [size(0.97), size(1.024)])
      parts(accent, (p, i) =>
        move(
          p,
          [
            [0, 0, 0, 1, 0.61, 0.21],
            [0, 0, 0, 1, 1.09]
          ],
          undefined,
          101,
          i * 63
        )
      )
      break
    case 'shutter':
      move(first, [size(0.95), size(1.02)])
      move(
        second,
        [
          [0, 0, 0, 1.12, 0.36, 0.35],
          [0, 0, 0, 0.96, 1.12]
        ],
        undefined,
        112
      )
      break
    case 'shake':
      both(
        [
          [-0.54, 0, -4],
          [0.85, 0, 4],
          [-0.82, 0, -3],
          [0.41, 0, 1]
        ],
        center,
        73
      )
      break
    case 'lock':
      move(first, [offset(-1), offset(0.42), offset(-0.14)], floor, 94)
      move(second, [turn(-18), turn(11), turn(-2)], undefined, 97, 72)
      break
    case 'lid':
      move(
        first,
        [
          [0, -0.85, -5],
          [0, 0.3, 2]
        ],
        floor
      )
      move(second, [offset(1), offset(-0.53)], center, 121, 48)
      break
    case 'swipe':
      move(first, [turn(-5), turn(2)])
      move(
        second,
        [
          [-1.5, 0, -4, 0.86, 1],
          [1.33, 0, 1]
        ],
        center,
        141
      )
      break
    case 'coin':
      move(first, [size(0.96), size(1.015)], floor)
      move(
        second,
        [[0, 0.15, 0, 1.05, 0.93], [-0.4, -3, -9, 0.36, 1], [0, 0.27, 3, 1.08, 0.91], offset(-0.26)],
        undefined,
        118
      )
      break
    case 'flip':
      both(
        [
          [0, 0.36, 0, 1.02, 0.95],
          [0, -0.94, 0, 0.28, 0.98],
          [0, 0.23, 0, 1.04, 0.96]
        ],
        center,
        131
      )
      break
    case 'tumble':
      // A quarter turn preserves the visible face and the five pip positions.
      both([[0, 0.4, -7, 0.94], [0, -0.74, 46, 0.86], [0, 0.2, 96, 0.97], turn(89)], center, 113)
      break
    case 'piece':
      both(
        [[-0.56, 0.2, -4, 0.97], [0.78, -1.04, 3, 0.97], [0.16, 0.36, 0, 1.04, 0.97], offset(-0.15)],
        center,
        122
      )
      break
    case 'tap':
      both([turn(-9), turn(5), turn(-3), turn(0.8)], [5, 19], 109, 8)
      break
    case 'twist':
      both([turn(5), turn(-4), turn(2)], [19, 5], 121)
      break
    case 'sweep':
      both([turn(-4), turn(5), turn(-1)], [18, 4], 142, 14)
      break
    case 'pivot':
      move(first, [turn(5), turn(-6), turn(1)], [12, 14], 139)
      break
    case 'inject':
      // Only the rod and thumb pad move. The barrel and needle stay fixed.
      parts(first, (p, i) => {
        if (i >= 3 || p === first)
          move(
            p,
            [
              [-1.26, 1.26],
              [0.13, -0.13]
            ],
            center,
            159
          )
      })
      break
    case 'rock':
      both([[-0.62, 0.38, -9, 0.96], [0.78, -0.5, 5, 1.02], turn(-1)], center, 121)
      break
    case 'curl':
      both([[0, 0, -6, 0.9, 0.92], [0, 0, 4, 1.02], turn(-1)], [7, 9], 115, 12)
      break
    case 'slice':
      both([turn(-5), turn(4), turn(-1)], [3, 21], 119, 46)
      break
    case 'scoop':
      move(first, [turn(-3), turn(2)], floor)
      move(second, [[0, 0, -6, 1.07, 0.87], [0, 0, 4, 0.94, 1.08], turn(-1)], [12, 11.5], 126)
      break
    case 'fries':
      move(first, [offset(0.28), offset(-0.14)])
      if (second)
        parts(second, (p, i) => {
          if (i < 3) move(p, [offset(0.34), offset(-1.32), offset(0.14)], center, 97, i * 53)
        })
      break
    case 'leaf':
      move(first, [size(1.03), size(0.99)])
      move(second, [turn(-7), turn(5), turn(-2)], [12, 8], 126)
      break
    case 'level':
      parts(first, (p, i) => {
        if (i === 2 || p === first) move(p, [turn(9), turn(-4), turn(1)], [12, 6], 131)
      })
      if (second)
        parts(second, (p, i) => move(p, [offset(i ? 1 : -1), offset(i ? -0.45 : 0.45)], center, 131))
      break
    case 'snip': {
      const close = (p, i) =>
        move(p, [turn(i ? 18 : -18), turn(i ? -3 : 3), turn(i ? 0.8 : -0.8)], center, 118)
      parts(first, close)
      if (second) parts(second, close)
      break
    }
    case 'cap':
      parts(first, (p, i) => {
        if (i !== 1) move(p, [turn(-9), turn(2), turn(-1)], [5, 6], 129)
      })
      break
    case 'latch':
      parts(first, (p, i) => {
        if (i === 1 || p === first) move(p, [offset(-0.85), offset(0.54), offset(-0.22)], center, 114)
      })
      move(second, [size(0.76), size(1.1)], undefined, 108, 55)
      break
    case 'pair':
      move(first, [turn(5), turn(-2)], floor, 141)
      move(second, [turn(-5), turn(2)], floor, 141, 27)
      break
    case 'tip':
      both([turn(10), turn(-4), turn(1)], center, 113, 26)
      break
    case 'fill':
      move(first, [size(1.04), size(0.98)])
      move(
        second,
        [
          [0, 0, 0, 1, 0.64],
          [0, 0, 0, 1, 1.06]
        ],
        floor,
        167
      )
      break
    case 'rows':
    case 'lines':
      if (motion === 'lines' && second) move(first, [[0, 0.46, 0, 0.97, 0.94], size(1.02)])
      parts(motion === 'rows' ? first : accent, (p, i) =>
        move(
          p,
          [
            [0, 0, 0, 0.54, 1, 0.5],
            [0, 0, 0, 1.09, 1]
          ],
          [p.getBBox().x, 12],
          114,
          i * 69
        )
      )
      break
    default:
      both(press, center, 103, 21)
  }

  function stop(transfer) {
    if (running.get(svg) !== cancel) return
    running.delete(svg)
    reduce.removeEventListener('change', end)
    doc.removeEventListener('visibilitychange', end)
    // Synchronous replay starts exactly where the old motion stopped. A
    // later event, another glyph or a different gesture gets a clean slate.
    if (transfer && svg.isConnected) {
      const poses = tracks.map((path) => {
        const { transform, opacity, strokeDashoffset } = win.getComputedStyle(path)
        return { transform, opacity, ...(parseFloat(strokeDashoffset) && { strokeDashoffset }) }
      })
      const state = { motion, d, detail, poses }
      handoff.set(svg, state)
      queueMicrotask(() => {
        if (handoff.get(svg) === state) handoff.delete(svg)
      })
    }
    for (const a of animations) a.cancel()
    for (const path of extra) path.remove()
    tracks.length = animations.length = extra.length = 0
  }
  const cancel = () => stop(true)
  const end = () => stop(false)
  running.set(svg, cancel)
  reduce.addEventListener('change', end)
  doc.addEventListener('visibilitychange', end)
  Promise.all(animations.map((a) => a.finished)).then(end, end)
  return cancel
}
