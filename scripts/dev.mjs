import { watch } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { serve } from './serve.mjs'
const rebuild = () => {
  try {
    execFileSync(process.execPath, ['scripts/build.mjs', '--fast'], { stdio: 'inherit' })
  } catch {
    console.warn('Build failed. Edit a source file to try again.')
  }
}
rebuild()
console.log((await serve({ port: +(process.env.PORT || 4173) })).url)
let timer
for (const file of ['tokens.json', 'src', 'site', 'docs', 'motion/src', 'icons']) {
  watch(file, { recursive: true }, (_, name) => {
    if (file === 'icons' && (!name || /^(?:dist|node_modules)(?:\/|$)/.test(name))) return
    clearTimeout(timer)
    timer = setTimeout(rebuild, 140)
  })
}
