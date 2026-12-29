// node scripts/check-swift-spring.mjs
// GROW_IOS=1 also checks the SwiftUI example with the iPhoneOS SDK.
import { execFileSync } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { cases, times, turn, checkSamples } from './spring-fixtures.mjs'

const source = (name) => fileURLToPath(new URL('../examples/ios/' + name + '.swift', import.meta.url))
const work = await mkdtemp(join(tmpdir(), 'grow-swift-spring-'))
try {
  const main = join(work, 'main.swift'),
    binary = join(work, 'compare')
  const calls = cases.map(([, from, to, options]) => {
    const args = Object.entries({ from, to, ...options }).map(([name, value]) => name + ': ' + value)
    return `sample(GrowSpring(${args.join(', ')}), returningTo: ${from})`
  })
  await writeFile(
    main,
    `func sample(_ curve: GrowSpring, returningTo target: Double) {
    let next = curve.retarget(${turn}, to: target)
    precondition(next.at(0) == curve.at(${turn}))
    for ms: Double in ${JSON.stringify(times)} {
        let first = curve.at(ms)
        let back = next.at(ms)
        print(first.value, first.velocity, back.value, back.velocity)
    }
}
${calls.join('\n')}
`
  )
  const flags = ['-swift-version', '6', '-warnings-as-errors', '-module-cache-path', join(work, 'modules')]
  execFileSync(process.env.SWIFTC || 'swiftc', [...flags, '-O', source('GrowSpring'), main, '-o', binary], {
    stdio: 'inherit'
  })
  const rows = execFileSync(binary, { encoding: 'utf8' }).trim().split('\n')
  checkSamples(rows)
  if (process.env.GROW_IOS === '1') {
    const sdk = execFileSync('xcrun', ['--sdk', 'iphoneos', '--show-sdk-path'], { encoding: 'utf8' }).trim()
    execFileSync(
      'xcrun',
      [
        '--sdk',
        'iphoneos',
        'swiftc',
        ...flags,
        '-sdk',
        sdk,
        '-target',
        'arm64-apple-ios15.0',
        '-typecheck',
        source('GrowSpring'),
        source('GrowSpringDemo')
      ],
      { stdio: 'inherit' }
    )
    console.log('GrowSpringDemo type-checked for iOS 15')
  }
} finally {
  await rm(work, { recursive: true, force: true })
}
