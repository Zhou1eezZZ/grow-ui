import { notify } from './grow-ui.js'
import { sitePaletteCSS } from './themes.js'

// The gallery never imports the editor. A saved, validated design can style
// the current template and its exports without replacing the surrounding site.
export function connectBlockDesign(main, signal, onChange) {
  const control = main.querySelector('[data-use-studio]')
  const scope = main.querySelector('[data-block]')
  const download = main.querySelector('[data-download-block]')
  const original = download.getAttribute('href')
  const skin = { theme: sitePaletteCSS(), studio: false }
  let studio,
    saved,
    restore,
    file,
    loading,
    revision = 0

  function releaseFile() {
    if (file) URL.revokeObjectURL(file)
    file = undefined
  }

  async function prepare() {
    const id = ++revision
    download.setAttribute('href', original)
    releaseFile()
    if (!skin.theme) {
      download.disabled = false
      return
    }
    download.disabled = true
    try {
      loading ??= fetch(original, { signal }).then(async (r) => {
        if (!r.ok) throw Error('missing example')
        const text = await r.text()
        if (!text.startsWith('<!doctype html>') || !text.includes('<style id="block-theme"></style>'))
          throw Error('old example')
        return text
      })
      const page = await loading
      if (signal.aborted || id !== revision) return
      let text = page.replace(
        '<style id="block-theme"></style>',
        () => '<style id="block-theme">' + skin.theme + '</style>'
      )
      if (skin.studio) text = text.replace('<section data-block=', '<section data-grow-studio data-block=')
      file = URL.createObjectURL(new Blob([text], { type: 'text/html;charset=utf-8' }))
      download.setAttribute('href', file)
    } catch {
      if (signal.aborted || id !== revision) return
      loading = undefined
      notify('无法生成当前方案的离线文件，仍可复制完整代码。', { tone: 'error' })
      download.setAttribute('title', '重新生成离线文件')
      download.removeAttribute('href')
    } finally {
      if (!signal.aborted && id === revision) download.disabled = false
    }
  }

  function update() {
    restore?.()
    restore = undefined
    skin.studio = !!(saved && control.checked)
    skin.theme = skin.studio ? studio.studioCSS(saved) : sitePaletteCSS()
    if (skin.studio) restore = studio.applyStudioScheme(scope, saved)
    prepare()
    onChange()
  }

  async function load() {
    try {
      if (!localStorage.getItem('grow-ui:studio:v1')) return
      studio = await import('./studio-scheme.js')
      if (signal.aborted) return
      saved = studio.readStudioScheme()
      control.hidden = !saved
    } catch {
      // Storage is optional. The regular palette remains fully usable.
    }
  }
  control.addEventListener('change', update, { signal })
  document.documentElement.addEventListener(
    'grow-palette-change',
    (event) => {
      if (event.target === document.documentElement && !skin.studio) update()
    },
    { signal }
  )
  download.addEventListener(
    'click',
    () => {
      if (!download.hasAttribute('href')) {
        download.removeAttribute('title')
        prepare()
      }
    },
    { signal }
  )
  signal.addEventListener(
    'abort',
    () => {
      restore?.()
      releaseFile()
      loading = undefined
    },
    { once: true }
  )
  load()
  if (skin.theme) prepare()
  return skin
}
