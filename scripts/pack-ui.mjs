// Keep the developer README useful after installation. Files referenced by
// repository-relative links are deliberately excluded from the runtime package.
import { execFileSync } from 'node:child_process'
import { cp, copyFile, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

export async function packUI(version) {
  const directory = await mkdtemp(join(tmpdir(), 'grow-ui-pack-'))
  try {
    const source = await readFile('README.md', 'utf8')
    const readme = source.replace(/\]\(\.\/([^\s)]+)\)/g, (original, path) => {
      if (['LICENSE', 'tokens.json'].includes(path)) return original
      const url = /\.(?:png|gif|webp)$/i.test(path)
        ? 'https://raw.githubusercontent.com/Zhou1eezZZ/grow-ui/v' + version + '/'
        : 'https://github.com/Zhou1eezZZ/grow-ui/blob/v' + version + '/'
      return '](' + url + path + ')'
    })
    await writeFile(join(directory, 'README.md'), readme)
    for (const file of ['package.json', 'tokens.json', 'LICENSE']) await copyFile(file, join(directory, file))
    await cp('dist', join(directory, 'dist'), { recursive: true })
    execFileSync('npm', ['pack', '--ignore-scripts', '--pack-destination', resolve('public'), '--silent'], {
      cwd: directory,
      stdio: 'inherit'
    })
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
}
