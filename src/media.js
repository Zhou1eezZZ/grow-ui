import { svg } from '../icons/internal.js'
import { compareHorizontal } from '../icons/paths/ui.js'
import { define, emit, mount, bindLanguage, message as msg } from './core.js'
import './icon.js'

function stamp(seconds) {
  const n = Math.floor(Number.isFinite(seconds) ? Math.max(0, seconds) : 0)
  const pad = (x) => String(x).padStart(2, '0')
  return (n >= 3600 ? Math.floor(n / 3600) + ':' : '') + pad(Math.floor(n / 60) % 60) + ':' + pad(n % 60)
}

const css = `
  :host{display:block;max-width:100%;width:100%;min-width:0;color:var(--grow-fg);
    line-height:1.5;font-size:14px;container-type:inline-size}
  section{min-width:0;display:grid;grid-template-columns:minmax(0,1fr);gap:9px;background:var(--grow-surface);border-radius:20px;
    border:1px solid var(--grow-line);padding:14px}
  [part=cover]{width:60px;height:60px;object-fit:cover;flex:none;border-radius:13px;background:var(--grow-soft)}
  video{display:block;width:100%;object-fit:contain;aspect-ratio:var(--grow-video-ratio,16/9);background:#070c0d;border-radius:12px}
  video:fullscreen{border-radius:0}
  section:fullscreen{padding:16px;border:none;border-radius:0;display:flex;flex-direction:column}
  section:fullscreen video{min-height:0;flex:1;object-fit:contain;border-radius:0}
  header{display:flex;min-width:0;align-items:center;gap:12px}
  header>div{flex:1;min-width:0}
  b,small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  b{font-size:16px;font-weight:650}
  small{font-size:13px;color:var(--grow-muted);margin-top:2px}
  [part=controls]{display:flex;align-items:center;gap:4px;min-width:0;flex-wrap:wrap}
  [part=clock]{font-variant-numeric:tabular-nums;font-size:12px;color:var(--grow-muted);margin-inline:4px auto;white-space:nowrap}
  button{display:grid;place-items:center;flex:none;border:none;background:transparent;color:var(--grow-fg);
    min-width:42px;height:44px;padding:0 7px;font-size:13px;font-weight:620;white-space:nowrap;
    cursor:pointer;border-radius:24px;touch-action:manipulation;outline-offset:0;
    transition:transform var(--grow-time-press) var(--grow-ease),background-color .16s}
  [part=play]{color:var(--grow-on-accent);background:var(--grow-accent);width:44px}
  [part=play] grow-icon[name=play]{margin-inline-start:2px}
  @media(prefers-reduced-motion:no-preference){button:active{transform:translateY(1px) scale(.95)}}
  button:disabled{opacity:.55;cursor:not-allowed}
  @media(hover:hover){button:enabled:not([part=play]):hover{background:var(--grow-soft)}}
  [part=seek]{display:block;width:100%;min-width:0;height:30px;accent-color:var(--grow-active);margin:0;padding:0;
    cursor:pointer;appearance:none;touch-action:pan-y pinch-zoom;background:none;border-radius:7px}
  input::-webkit-slider-runnable-track{height:5px;border-radius:5px;background:var(--fill)}
  input::-moz-range-track{height:5px;border-radius:5px;background:var(--fill)}
  input::-webkit-slider-thumb{width:14px;height:14px;appearance:none;border-radius:50%;background:var(--grow-active);margin-top:-4.5px}
  input::-moz-range-thumb{width:14px;height:14px;border:0;border-radius:50%;background:var(--grow-active)}
  .timeline{display:grid;grid-template-columns:minmax(0,1fr);align-items:center}
  .timeline>*{grid-area:1/1}
  .timeline:has([part=error]:not([hidden])) input{visibility:hidden}
  [part=error]{font-size:13px;color:var(--grow-danger);margin:0;overflow-wrap:anywhere}
  @container (max-width:290px){
    header{gap:9px}
    [part=cover]{width:46px;height:46px;border-radius:10px}
    small{white-space:normal;overflow-wrap:anywhere;text-wrap:balance}
    section{padding:11px}
  }
  @container (max-width:215px){
    [part=cover]{display:none}
    [part=clock]{flex-basis:100%}
    header{gap:6px}
  }
  @media(forced-colors:active){[part=seek]{appearance:auto}button{border:1px solid ButtonText}}
`
const control = (
  part,
  label,
  icon
) => `<button type="button" part="${part}" aria-label="${label}" title="${label}">
  <grow-icon name="${icon}" size="19"></grow-icon></button>`
class Player extends HTMLElement {
  static observedAttributes = [
    'src',
    'cover',
    'poster',
    'heading',
    'artist',
    'muted',
    'loop',
    'preload',
    'disabled',
    'captions',
    'srclang',
    'label'
  ]
  #element
  #root
  #play
  #mute
  #time
  #seek
  #rate
  #note
  #notice = ''
  #video
  #captions
  #waiting = false
  #active = false
  #request = 0
  #src
  #initialMute
  constructor(video) {
    super()
    this.#video = video
    const trigger = control('play', '播放', 'play')
    // Keep controls below an audio player fixed if decoding fails between
    // pointerdown and pointerup. The idle seek row can carry the retry hint.
    const notice = '<p role="status" dir="auto" part="error" hidden></p>'
    const root = (this.#root = mount(
      this,
      `<section part="player">
      ${video ? '<video part="video" playsinline preload="none"></video>' : '<audio preload="none"></audio>'}
      <header>
        ${video ? '' : '<img part="cover" alt="" loading="lazy">'}
        <div><b part="heading"></b><small part="artist"></small></div>
        ${video ? '' : trigger}
      </header>
      <div class="timeline">
        <input part="seek" type="range" min="0" max="1000" value="0" aria-label="播放进度">
        ${video ? '' : notice}
      </div>
      <div part="controls">
        ${video ? trigger : ''}
        <span part="clock" dir="ltr"></span>
        <button part="speed" dir="ltr" type="button" title="播放倍速">1×</button>
        ${control('mute', '静音', 'volume')}
        ${video ? '<button type="button" part="captions" hidden>字幕</button>' + control('fullscreen', '全屏', 'diagonal') : ''}
      </div>
      ${video ? notice : ''}
    </section>`,
      css
    ))
    const media = (this.#element = root.querySelector(video ? 'video' : 'audio'))
    const part = (n) => root.querySelector('[part=' + n + ']')
    this.#play = part('play')
    this.#mute = part('mute')
    this.#rate = part('speed')
    this.#time = part('clock')
    this.#seek = part('seek')
    this.#note = part('error')
    this.#play.onclick = () => this.toggle()
    this.#mute.onclick = () => {
      media.muted = !media.muted
    }
    this.#rate.onclick = () => {
      const rates = [0.75, 1, 1.25, 1.5, 2]
      this.playbackRate = rates[(rates.indexOf(media.playbackRate) + 1) % rates.length]
    }
    this.#seek.oninput = (e) => {
      e.stopPropagation()
      if (this.duration) this.currentTime = (this.duration * Number(this.#seek.value)) / 1000
    }
    if (video) {
      const screen = part('fullscreen')
      screen.hidden = !media.requestFullscreen && !media.webkitEnterFullscreen
      screen.onclick = async () => {
        try {
          if (media.requestFullscreen) await this.#root.querySelector('section').requestFullscreen()
          else media.webkitEnterFullscreen?.()
        } catch {
          this.#message('当前环境无法进入全屏')
        }
      }
      media.addEventListener('click', () => this.toggle())
      const captions = part('captions')
      captions.onclick = () => {
        const track = media.textTracks[0]
        if (!track) return
        track.mode = track.mode === 'showing' ? 'disabled' : 'showing'
        captions.setAttribute('aria-pressed', String(track.mode === 'showing'))
      }
      root.addEventListener('fullscreenchange', () => this.#sync())
      screen.addEventListener(
        'click',
        (e) => {
          if (this.#root.fullscreenElement) {
            e.stopImmediatePropagation()
            this.ownerDocument.exitFullscreen()
          }
        },
        true
      )
    }
    media.ontimeupdate = () => this.#clock()
    for (const name of [
      'play',
      'pause',
      'playing',
      'ended',
      'waiting',
      'ratechange',
      'volumechange',
      'loadedmetadata',
      'emptied',
      'seeked'
    ]) {
      media.addEventListener(name, () => {
        this.#waiting = name === 'waiting' || (name !== 'playing' && !media.paused && this.#waiting)
        if (name === 'playing' || (name === 'loadedmetadata' && media.paused)) this.#message('')
        this.#sync()
        if (['play', 'pause', 'ended', 'seeked', 'loadedmetadata'].includes(name))
          emit(this, name, { currentTime: this.currentTime, duration: this.duration })
      })
    }
    media.addEventListener('error', () => {
      if (!this.#src) return
      this.#waiting = false
      if (!media.paused) media.pause()
      this.#message('播放失败，请点播放重试')
      this.#sync()
      emit(this, 'error', { code: media.error?.code })
    })
  }
  connectedCallback() {
    bindLanguage(this, () => {
      this.#sync()
      this.#message(this.#notice)
    })
    this.#active = true
    this.#configure()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#active = false
    this.pause()
  }
  attributeChangedCallback(name, before, after) {
    if (before !== after && this.#active) this.#configure()
  }
  #configure() {
    const m = this.#element,
      r = this.#root
    const title = this.getAttribute('heading') || ''
    const byline = this.getAttribute('artist') || ''
    r.querySelector('b').textContent = title
    r.querySelector('small').textContent = byline
    r.querySelector('small').hidden = !byline
    m.loop = this.hasAttribute('loop')
    m.preload = ['metadata', 'auto'].includes(this.getAttribute('preload'))
      ? this.getAttribute('preload')
      : 'none'
    const muted = this.hasAttribute('muted')
    if (muted !== this.#initialMute) {
      m.muted = muted
      this.#initialMute = muted
    }
    if (this.#video) {
      r.querySelector('header').hidden = !title && !byline
      if (this.hasAttribute('poster')) m.poster = this.getAttribute('poster')
      else m.removeAttribute('poster')
      const source = this.getAttribute('captions')
      if (
        source !== this.#captions ||
        (source && m.querySelector('track')?.srclang !== (this.getAttribute('srclang') || 'zh'))
      ) {
        this.#captions = source
        m.replaceChildren()
        r.querySelector('[part=captions]').hidden = !source
        r.querySelector('[part=captions]').setAttribute('aria-pressed', 'false')
        if (source) {
          const t = document.createElement('track')
          t.kind = 'captions'
          t.src = source
          t.srclang = this.getAttribute('srclang') || 'zh'
          m.append(t)
        }
      }
    } else {
      const cover = r.querySelector('img')
      cover.hidden = !this.getAttribute('cover')
      cover.onerror = () => (cover.hidden = true)
      if (!cover.hidden && cover.getAttribute('src') !== this.getAttribute('cover'))
        cover.src = this.getAttribute('cover')
    }
    if (this.src !== this.#src) {
      this.pause()
      this.#src = this.src
      this.#message('')
      if (this.src) m.src = this.src
      else {
        m.removeAttribute('src')
        m.load()
      }
    }
    if (this.disabled) this.pause()
    this.#sync()
  }
  #message(text) {
    this.#notice = text
    this.#note.textContent = msg(this, text)
    this.#note.hidden = !text
  }
  #clock() {
    const elapsed = this.currentTime
    const total = this.duration
    const progress = total ? Math.min(100, (elapsed * 100) / total) : 0
    this.#time.textContent = stamp(elapsed) + ' / ' + (total ? stamp(total) : '--:--')
    this.#seek.value = String(Math.round(progress * 10))
    this.#seek.disabled = !total || this.disabled
    this.#seek.setAttribute('aria-valuetext', this.#time.textContent)
    this.#seek.style.setProperty(
      '--fill',
      'linear-gradient(to ' +
        (this.matches(':dir(rtl)') ? 'left' : 'right') +
        ',var(--grow-active) ' +
        progress +
        '%,var(--grow-line) ' +
        progress +
        '%)'
    )
  }
  #sync() {
    const m = this.#element
    const paused = m.paused || m.ended || !!m.error
    if (this.#video) {
      m.setAttribute(
        'aria-label',
        this.getAttribute('label') || this.getAttribute('heading') || msg(this, '视频')
      )
      const captions = m.querySelector('track')
      if (captions) captions.label = msg(this, '字幕')
      const screen = this.#root.querySelector('[part=fullscreen]')
      screen.title = msg(this, this.#root.fullscreenElement ? '退出全屏' : '全屏')
      screen.setAttribute('aria-label', screen.title)
    }
    for (const button of this.#root.querySelectorAll('button')) button.disabled = !this.src || this.disabled
    const update = (b, label, name) => {
      label = msg(this, label)
      b.title = label
      b.setAttribute('aria-label', label)
      const icon = b.querySelector('grow-icon')
      if (icon.name !== name) icon.name = name
    }
    update(this.#play, paused ? '播放' : '暂停', paused ? 'play' : 'pause')
    update(this.#mute, m.muted ? '取消静音' : '静音', m.muted ? 'minus' : 'volume')
    this.#play.setAttribute('aria-busy', String(this.#waiting))
    this.#rate.textContent = m.playbackRate + '×'
    this.#rate.setAttribute('aria-label', msg(this, '播放倍速 {} 倍', m.playbackRate))
    this.#clock()
  }
  get media() {
    return this.#element
  }
  get src() {
    return this.getAttribute('src') || ''
  }
  set src(v) {
    if (v) this.setAttribute('src', v)
    else this.removeAttribute('src')
  }
  get currentTime() {
    return this.#element.currentTime || 0
  }
  set currentTime(t) {
    if (Number.isFinite(+t)) this.#element.currentTime = Math.min(this.duration || Infinity, Math.max(0, +t))
  }
  get duration() {
    return Number.isFinite(this.#element.duration) ? this.#element.duration : 0
  }
  get playbackRate() {
    return this.#element.playbackRate
  }
  set playbackRate(v) {
    if (Number.isFinite(+v)) this.#element.playbackRate = Math.max(0.5, Math.min(+v, 2))
  }
  get paused() {
    return this.#element.paused
  }
  get muted() {
    return this.#element.muted
  }
  set muted(v) {
    this.#element.muted = !!v
  }
  get disabled() {
    return this.hasAttribute('disabled')
  }
  set disabled(v) {
    this.toggleAttribute('disabled', !!v)
  }
  async play() {
    if (!this.src || this.disabled || !this.isConnected) return false
    const id = ++this.#request
    try {
      if (this.#element.error) {
        this.#message('正在重试播放…')
        this.#element.load()
      }
      await this.#element.play()
      return id === this.#request
    } catch (e) {
      if (id === this.#request && e.name !== 'AbortError') this.#message('播放失败，请点播放重试')
      return false
    }
  }
  pause() {
    this.#request++
    this.#element.pause()
  }
  toggle() {
    if (this.paused || this.#element.error) this.play()
    else this.pause()
  }
}
export class GrowAudio extends Player {
  constructor() {
    super(false)
  }
}
export class GrowVideo extends Player {
  constructor() {
    super(true)
  }
}

export class GrowImageCompare extends HTMLElement {
  static observedAttributes = ['before', 'after', 'before-label', 'after-label', 'value', 'label', 'disabled']
  #range
  constructor() {
    super()
    const root = mount(
      this,
      `<div part="frame">
       <img part="after" alt="" loading="lazy">
       <img part="before" alt="" loading="lazy">
       <span></span><span></span>
       <i aria-hidden="true">${svg(compareHorizontal, 22)}</i>
       <input type="range" min="0" max="100">
    </div>`,
      `
      :host{display:block;min-width:0;width:100%;max-width:100%;font-size:12px}
      div{position:relative;aspect-ratio:var(--grow-compare-ratio,8/5);border-radius:18px;isolation:isolate;
        background:var(--grow-soft);overflow:hidden;--point:50%;user-select:none}
      img,input{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
      img[part=before]{clip-path:inset(0 calc(100% - var(--point)) 0 0)}
      span{position:absolute;top:10px;background:rgba(0,0,0,.65);color:#fff;padding:3px 8px;
        line-height:1.5;border-radius:8px;max-width:42%;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
      span:first-of-type{left:10px}
      span+span{right:10px}
      input{margin:0;opacity:0;cursor:ew-resize;touch-action:pan-y pinch-zoom;direction:ltr;appearance:none}
      input::-webkit-slider-thumb{appearance:none;width:1px;height:100%}
      input::-moz-range-thumb{width:1px;height:100%}
      i{position:absolute;top:0;bottom:0;left:var(--point);width:2px;transform:translateX(-50%);background:white;box-shadow:0 0 6px #0004}
      i svg{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);box-sizing:content-box;
        padding:8px;background:white;border-radius:50%;color:#10161b;box-shadow:0 3px 10px #0003}
      div:has(:focus-visible){outline:3px solid var(--grow-focus);outline-offset:3px}
      :host([disabled]) input{cursor:not-allowed}
    `
    )
    this.#range = root.querySelector('input')
    this.#range.addEventListener('input', (e) => {
      this.setAttribute('value', this.#range.value)
      if (!e.composed) emit(this, 'input', { value: this.value })
    })
    this.#range.addEventListener('change', (e) => {
      if (!e.composed) emit(this, 'change', { value: this.value })
    })
  }
  get value() {
    return Number(this.#range.value)
  }
  set value(v) {
    this.setAttribute('value', v)
  }
  focus(options) {
    this.#range.focus(options)
  }
  connectedCallback() {
    bindLanguage(this, () => this.#sync())
    this.#sync()
  }
  attributeChangedCallback() {
    this.#sync()
  }
  #sync() {
    this.#range.value = this.getAttribute('value') ?? '50'
    this.#range.disabled = this.hasAttribute('disabled')
    this.#range.parentElement.style.setProperty('--point', this.value + '%')
    const captions = []
    for (const [i, name] of ['before', 'after'].entries()) {
      const picture = this.shadowRoot.querySelector('[part=' + name + ']')
      const src = this.getAttribute(name)
      if (src && src !== picture.getAttribute('src')) picture.src = src
      if (!src) picture.removeAttribute('src')
      const text = this.getAttribute(name + '-label') || (i ? msg(this, '之后') : msg(this, '之前'))
      this.shadowRoot.querySelectorAll('span')[i].textContent = text
      captions.push(text)
    }
    this.#range.setAttribute(
      'aria-label',
      this.getAttribute('label') || msg(this, '{}对比', captions.join(msg(this, '与')))
    )
    this.#range.setAttribute(
      'aria-valuetext',
      captions[0] + ' ' + this.value + '%，' + captions[1] + ' ' + (100 - this.value) + '%'
    )
  }
  disconnectedCallback() {
    bindLanguage(this)
  }
}
define('grow-audio', GrowAudio)
define('grow-video', GrowVideo)
define('grow-image-compare', GrowImageCompare)
