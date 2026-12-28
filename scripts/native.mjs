import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { isAbsolute, join } from 'node:path'

const source = new URL('../tokens.json', import.meta.url)

// All generated member names have a fixed prefix. Reject collisions such as
// on-accent and onAccent rather than silently changing the public API.
function suffix(key) {
  if (!/^[a-z][A-Za-z0-9]*(?:-[a-z][A-Za-z0-9]*)*$/.test(key)) {
    throw new TypeError(`Invalid token key: ${key}`)
  }
  return key.replace(/(?:^|-)([a-z])/g, (_, initial) => initial.toUpperCase())
}

function entries(group) {
  if (!group || typeof group !== 'object' || Array.isArray(group) || !Object.keys(group).length) {
    throw new TypeError('Expected a non-empty token group')
  }
  return Object.entries(group)
}

function constants({ version, color, space, radius, size, type, motion }) {
  const values = new Map()
  function add(name, value, kind = 'double') {
    if (values.has(name)) throw new TypeError(`Duplicate native token: ${name}`)
    let literal
    if (kind === 'color') {
      if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) {
        throw new TypeError(`${name} must be #RRGGBB`)
      }
      literal = '0xFF' + value.slice(1).toUpperCase()
    } else if (kind === 'int') {
      if (!Number.isInteger(value) || value < 0 || value > 0x7fffffff) {
        throw new TypeError(`${name} must be a non-negative 32-bit integer`)
      }
      literal = String(value)
    } else {
      if (!Number.isFinite(value) || Math.abs(value) > Number.MAX_SAFE_INTEGER) {
        throw new TypeError(`Invalid number for ${name}`)
      }
      literal = Number.isInteger(value) ? value + '.0' : String(value)
    }
    values.set(name, { name, kind, literal })
  }

  add('version', version, 'int')
  for (const mode of ['light', 'dark']) {
    for (const [key, value] of entries(color[mode])) {
      if (!Object.hasOwn(color.light, key) || !Object.hasOwn(color.dark, key)) {
        throw new TypeError(`Missing light or dark color: ${key}`)
      }
      add(mode + suffix(key), value, 'color')
    }
  }
  if (!Array.isArray(space) || !space.length) throw new TypeError('Expected a spacing scale')
  space.forEach((value, i) => add('space' + i, value))
  for (const [prefix, group] of Object.entries({ radius, type, size })) {
    for (const [key, value] of entries(group)) add(prefix + suffix(key), value)
  }
  for (const [key, value] of entries(motion.durationMs)) add('duration' + suffix(key) + 'Ms', value, 'int')
  for (const [key, points] of entries(motion.curve)) {
    if (!Array.isArray(points) || points.length !== 4 || [points[0], points[2]].some((x) => x < 0 || x > 1)) {
      throw new TypeError(`Invalid cubic Bézier: ${key}`)
    }
    points.forEach((value, i) => add('curve' + suffix(key) + ['X1', 'Y1', 'X2', 'Y2'][i], value))
  }
  const { mass, stiffness, damping, sampleMs } = motion.spring
  if (!(mass > 0 && stiffness > 0 && damping >= 0 && sampleMs > 0)) throw new TypeError('Invalid spring')
  add('springMass', mass)
  add('springStiffness', stiffness)
  add('springDamping', damping)
  add('springSampleMs', sampleMs, 'int')
  return [...values.values()]
}

export async function exportNative(destination) {
  if (typeof destination !== 'string' || !isAbsolute(destination)) {
    throw new TypeError('Native token output must be an absolute directory path')
  }
  const data = constants(JSON.parse(await readFile(source, 'utf8')))
  const header =
    '// Generated from grow-ui/tokens.json. Edit the source and rebuild.\n' +
    '// Colors are sRGB 0xAARRGGBB. Times are milliseconds. Dimensions are logical units.\n\n'
  const files = {
    'GrowTokens.swift': [
      'public enum GrowTokens',
      { color: 'UInt32', int: 'Int', double: 'Double' },
      (name, type, value) => `    public static let ${name}: ${type} = ${value}`
    ],
    'GrowTokens.kt': [
      'package grow.ui\n\nobject GrowTokens',
      { color: 'Long', int: 'Int', double: 'Double' },
      (name, type, value) => `    const val ${name}: ${type} = ${value}${type === 'Long' ? 'L' : ''}`
    ],
    'grow_tokens.dart': [
      'abstract final class GrowTokens',
      { color: 'int', int: 'int', double: 'double' },
      (name, type, value) => `  static const ${type} ${name} = ${value};`
    ]
  }
  await mkdir(destination, { recursive: true })
  await Promise.all(
    Object.entries(files).map(([file, [declaration, types, member]]) => {
      const body = data.map(({ name, kind, literal }) => member(name, types[kind], literal)).join('\n')
      return writeFile(join(destination, file), `${header}${declaration} {\n${body}\n}\n`)
    })
  )
}
