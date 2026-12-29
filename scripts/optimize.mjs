import { readFile } from 'node:fs/promises'
import { transformSync } from 'esbuild'
import { colorRules, tokenSheet } from '../src/palette.js'

// Preserve a single lazy ES module alongside each independent grow-ui bundle.
// A standalone grow-icons entry resolves ./motion.js in its own distribution.
export const optimize = {
  name: 'grow-ui-static-styles',
  setup(build) {
    build.onResolve({ filter: /^\.\/motion\.js$/ }, (args) => {
      if (args.importer.replaceAll('\\', '/').endsWith('/icons/element.js'))
        return { path: './icons/motion.js', external: true }
    })
    build.onLoad({ filter: /[\\/]src[\\/]palette\.js$/ }, () => ({
      contents:
        'export const tokenSheet=()=>' +
        JSON.stringify(tokenSheet()) +
        ',colorRules=()=>' +
        JSON.stringify(colorRules())
    }))
    // Normalize whitespace only in complete, static shadow stylesheets.
    // Interpolated CSS, HTML, comments and custom content are left intact.
    build.onLoad({ filter: /[\\/]src[\\/][a-z-]+\.js$/ }, async ({ path }) => {
      const text = await readFile(path, 'utf8')
      return {
        contents: text.replace(/\x60([^\x60]+)\x60/g, (original, css) => {
          if (!css.includes(':host') || /[<$\\]/.test(css)) return original
          const result = transformSync(css, { loader: 'css', minifyWhitespace: true, logLevel: 'silent' })
          return result.warnings.length ? original : JSON.stringify(result.code.trim())
        })
      }
    })
  }
}
