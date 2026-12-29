// Optional JVM check. No Gradle project, Android SDK or emulator is needed.
import { execFileSync } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { cases, times, turn, checkSamples } from './spring-fixtures.mjs'

const source = fileURLToPath(new URL('../examples/android/GrowSpring.kt', import.meta.url))
const java = process.env.JAVA_HOME ? join(process.env.JAVA_HOME, 'bin', 'java') : 'java'
const double = (n) => (Number.isInteger(n) ? n.toFixed(1) : String(n))
const calls = cases.map(([, from, to, options]) => {
  const args = Object.entries({ from, to, ...options }).map(([key, value]) => key + ' = ' + double(value))
  return `    sample(GrowSpring(${args.join(', ')}), ${double(from)})`
})

const work = await mkdtemp(join(tmpdir(), 'grow-kotlin-spring-'))
try {
  const main = join(work, 'Compare.kt')
  const jar = join(work, 'compare.jar')
  await writeFile(
    main,
    `import grow.ui.GrowSpring

fun sample(curve: GrowSpring, returningTo: Double) {
    val turn = ${double(turn)}
    val next = curve.retarget(turn, returningTo)
    check(next.target == returningTo && next.at(0.0) == curve.at(turn))
    for (ms in doubleArrayOf(${times.map(double).join(', ')})) {
        val a = curve.at(ms)
        val b = next.at(ms)
        println(listOf(a.value, a.velocity, b.value, b.velocity).joinToString(" "))
    }
}

fun main() {
    check(runCatching { GrowSpring(0.0, 1.0, mass = 0.0) }.exceptionOrNull() is IllegalArgumentException)
    check(runCatching { GrowSpring(0.0, 1.0).at(-1.0) }.exceptionOrNull() is IllegalArgumentException)
${calls.join('\n')}
}
`
  )
  execFileSync(process.env.KOTLINC || 'kotlinc', ['-Werror', source, main, '-include-runtime', '-d', jar], {
    stdio: 'inherit'
  })
  const rows = execFileSync(java, ['-jar', jar], { encoding: 'utf8' }).trim().split(/\r?\n/)
  checkSamples(rows)
} finally {
  await rm(work, { recursive: true, force: true })
}
