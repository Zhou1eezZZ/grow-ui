import { readFile } from 'node:fs/promises'
import { transformSync } from 'esbuild'
import { colorRules, tokenSheet } from '../src/palette.js'

export const paletteSource = () =>
  'export const tokenSheet=()=>' +
  JSON.stringify(tokenSheet()) +
  ',colorRules=()=>' +
  JSON.stringify(colorRules())

export function compactStyles(text) {
  return text.replace(/\x60([^\x60]+)\x60/g, (original, css) => {
    if (!css.includes('{') || !css.includes(':') || /[<$\\]/.test(css)) return original
    const result = transformSync(css, { loader: 'css', minifyWhitespace: true, logLevel: 'silent' })
    return result.warnings.length ? original : JSON.stringify(result.code.trim())
  })
}

// Classic modules are separately bundled. The public export must refer to
// the original registered class, even if a different bundle registered first.
export function shareConstructors(text) {
  return text.replace(/^define\(\s*['"]([^'"]+)['"]\s*,\s*(Grow\w+)\s*\);?$/gm, (line, tag, name) => {
    if (!text.includes('export class ' + name + ' ')) return line
    return name + ' = ' + line
  })
}

// Preserve a single lazy ES module alongside each independent grow-ui bundle.
// A standalone grow-icons entry resolves ./motion.js in its own distribution.
export const optimize = {
  name: 'grow-ui-static-styles',
  setup(build) {
    build.onResolve({ filter: /^\.\/number-motion\.js$/ }, () => ({
      path: './number-motion.js',
      external: true
    }))
    build.onResolve({ filter: /^\.\/motion\.js$/ }, (args) => {
      if (args.importer.replaceAll('\\', '/').endsWith('/icons/element.js'))
        return { path: './icons/motion.js', external: true }
    })
    build.onLoad({ filter: /[\\/]src[\\/]palette\.js$/ }, () => ({
      contents: paletteSource()
    }))
    // Normalize whitespace only in complete, static shadow stylesheets.
    // Interpolated CSS, HTML, comments and custom content are left intact.
    build.onLoad({ filter: /[\\/]src[\\/][a-z-]+\.js$/ }, async ({ path }) => {
      const text = await readFile(path, 'utf8')
      return { contents: shareConstructors(compactStyles(text)) }
    })
  }
}
