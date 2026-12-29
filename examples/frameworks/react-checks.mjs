import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

export async function checkTypes(home, temp) {
  for (const file of ['RegionForm.tsx', 'ReactContract.tsx']) {
    await copyFile(join(home, file), join(temp, file))
  }
  const tsc = join(home, 'node_modules/.bin/tsc')
  const compilerOptions = {
    strict: true,
    skipLibCheck: false,
    noEmit: true,
    module: 'ESNext',
    moduleResolution: 'bundler',
    target: 'ES2022',
    jsx: 'react-jsx',
    lib: ['ES2022', 'DOM', 'DOM.Iterable'],
    types: ['react', 'react-dom'],
    exactOptionalPropertyTypes: true,
    noUncheckedIndexedAccess: true,
    noUncheckedSideEffectImports: true,
    noUnusedLocals: true,
    noUnusedParameters: true,
    verbatimModuleSyntax: true
  }
  const config = async (include) =>
    writeFile(join(temp, 'tsconfig.json'), JSON.stringify({ compilerOptions, include }))
  await config(['tsx/*.tsx', '*.tsx'])
  execFileSync(tsc, ['--pretty', 'false'], { cwd: temp, stdio: 'inherit' })

  // Fail if any of the invalid examples starts compiling, or if a declaration
  // error elsewhere masquerades as the expected diagnostic for a bad prop.
  const invalid = [
    '<grow-button variant="missing" />',
    '<grow-switch checked="false" />',
    '<grow-stepper reportValidity={() => true} />',
    '<grow-calendar complete />',
    '<grow-number effect="unknown" />',
    '<grow-icon size="large" />',
    '<grow-icon unknownProperty />',
    '<grow-icon ref={createRef<GrowCascader>()} />',
    '<grow-cascader options={[{ value: 2 }]} />',
    '<grow-cascader onChange={e=>e.nativeEvent.detail.unknownField} />',
    '<grow-menu onselect={e=>e.detail.noSuchPath} />',
    '<grow-table rows={[true]} />',
    '<grow-pull-refresh onrefresh={e=>e.detail.finish(true)} />',
    '<grow-unknown />'
  ]
  const lines = [
    "import type {} from 'grow-ui/react-types'",
    "import type { GrowCascader } from 'grow-ui/choices'",
    "import { createRef } from 'react'"
  ]
  const expected = invalid.map((_, i) => lines.length + i + 1)
  await writeFile(join(temp, 'invalid.tsx'), [...lines, ...invalid.map((el) => el + ';')].join('\n'))
  await config(['invalid.tsx'])
  const result = spawnSync(tsc, ['--pretty', 'false'], { cwd: temp, encoding: 'utf8' })
  const output = result.stdout + '\n' + result.stderr
  const diagnostics = [...output.matchAll(/^(\S+?)\((\d+),\d+\): error TS/gm)]
  assert.ok(result.status > 0 && diagnostics.every(([, file]) => file === 'invalid.tsx'), output)
  assert.deepEqual([...new Set(diagnostics.map(([, , line]) => Number(line)))], expected, output)
  console.log('Strict TSX, tag coverage, refs, events and', invalid.length, 'invalid cases verified')
}
