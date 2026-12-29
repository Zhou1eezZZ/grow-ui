import assert from 'node:assert/strict'
import { mkdir, copyFile, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { build } from 'esbuild'
import { blockFile } from '../site/block-file.js'
import { assetNames } from './modules.mjs'

// Order is editorial. Routes and deploy paths are always a closed set.
export const blockIds = [
  'assistant',
  'booking',
  'login',
  'cart',
  'checkout',
  'member',
  'publish',
  'comments',
  'profile'
]

export async function buildBlocks(groups, map, version) {
  const index = []
  const notice =
    '/* grow-ui ' +
    version +
    ' · https://github.com/Zhou1eezZZ/grow-ui\n' +
    'MIT covers the original code and icons. Example media are separate.\n' +
    (await readFile('LICENSE', 'utf8')).trim() +
    '\n*/\n'
  await mkdir('public/blocks', { recursive: true })
  for (const id of blockIds) {
    const { default: block } = await import('../site/blocks/' + id + '.js')
    const { title, summary, category, imports } = block
    assert.equal(block.id, id)
    assert.ok(imports.every((group) => groups.includes(group)))
    assert.match(block.mount.toString(), /^mount\(/)
    const source = await readFile('site/blocks/' + id + '.js', 'utf8')
    const css =
      (id === 'checkout' ? (await readFile('site/checkout.css', 'utf8')) + '\n' : '') +
      (await readFile('site/blocks/' + id + '.css', 'utf8'))
    const files = ['grow-ui', ...imports]
    const components = [
      ...new Set(
        [
          ...(block.html() + '\n' + source + '\n' + (block.source?.() || '')).matchAll(
            /(?:<|['"])(grow-[a-z-]+)(?=[\s'"\/>])/g
          )
        ]
          .map(([, tag]) => tag)
          .filter((tag) => map[tag])
      )
    ].map((tag) => tag.slice(5))
    index.push({ id, title, summary, category, imports, components })
    await copyFile('site/blocks/' + id + '.js', 'public/blocks/' + id + '.js')
    await writeFile('public/blocks/' + id + '.css', css)
    // Offline exports are separate artifacts. The gallery never preloads
    // them. Include only the controls a template creates, including in JS.
    const uses = components.map((tag) => "import './register/" + tag + ".js'")
    if (files.includes('symbols')) uses.push("import './symbols.js'")
    const result = await build({
      stdin: { contents: uses.join('\n'), resolveDir: resolve('dist/esm') },
      write: false,
      bundle: true,
      format: 'iife',
      target: 'es2022',
      minify: true,
      charset: 'utf8',
      legalComments: 'none',
      metafile: true
    })
    assert.deepEqual(Object.values(result.metafile.outputs)[0].imports, [])
    let html = blockFile(block, css, {
      runtime: result.outputFiles[0].text,
      notice
    })
    const images = new Set([...html.matchAll(/\.\/assets\/([a-z-]+\.webp)/g)].map(([, file]) => file))
    for (const file of images) {
      assert.ok(assetNames.includes(file))
      const data = await readFile('site/assets/' + file)
      html = html.replaceAll('./assets/' + file, 'data:image/webp;base64,' + data.toString('base64'))
    }
    assert.ok(!html.includes('./assets/'), 'Unresolved local asset in ' + id)
    assert.ok(Buffer.byteLength(html) < 600 * 1024, id + ' offline file exceeds 600 KiB')
    await writeFile('public/blocks/' + id + '.html', html)
  }
  await writeFile('public/blocks.json', JSON.stringify(index))
  console.log('Grow Blocks · ' + index.length + ' standalone templates')
}
