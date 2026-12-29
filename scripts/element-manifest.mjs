import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import ts from 'typescript'
import { core, extensions } from './modules.mjs'

// Read observed attributes from the same built classes shipped to consumers.
// Use the public type declarations for the external API, not private fields.
const text = (s) => ({ text: s.replace(/\s+/g, ' ').trim() })
const named = (n) => n?.getText().replace(/^['"]|['"]$/g, '')
// Resolve actual instantiated event maps, including aliases, mapped types,
// intersections and generic base classes. Reading just the nearest type
// argument would wrap some native events twice and miss inherited events.
function eventReader() {
  const program = ts.createProgram(['dist/all.d.ts'], {
    types: [],
    skipLibCheck: true,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.Latest
  })
  const checker = program.getTypeChecker()
  const file = program.getSourceFile('dist/all.d.ts')
  const exports = new Map(
    checker.getExportsOfModule(checker.getSymbolAtLocation(file)).map((s) => [s.name, s])
  )
  return (name) => {
    const symbol = checker.getAliasedSymbol(exports.get(name))
    const element = checker.getDeclaredTypeOfSymbol(symbol)
    const field = element
      .getProperties()
      .find((p) => p.declarations?.some((d) => named(d.name) === '[eventMap]'))
    if (!field) return []
    const at = symbol.valueDeclaration
    const map = checker.getTypeOfSymbolAtLocation(field, at)
    return map.getProperties().map((prop) => {
      const type = checker.getTypeOfSymbolAtLocation(prop, at)
      return { name: prop.name, type: text(checker.typeToString(type, at, ts.TypeFormatFlags.NoTruncation)) }
    })
  }
}
function publicInfo(source) {
  const nodes = ts.createSourceFile('public.d.ts', source, ts.ScriptTarget.Latest, true)
  const classes = new Map(nodes.statements.filter(ts.isClassDeclaration).map((n) => [n.name.text, n]))
  return (name) => {
    let node = classes.get(name)
    assert.ok(node, 'Missing element declaration ' + name)
    const members = new Map()
    while (node) {
      for (const m of node.members) {
        const key = named(m.name)
        if (!key || members.has(key) || key.startsWith('[')) continue
        const item = { name: key }
        const has = (kind) => m.modifiers?.some((v) => v.kind === kind)
        if (has(ts.SyntaxKind.StaticKeyword)) item.static = true
        if (ts.isMethodDeclaration(m)) {
          item.kind = 'method'
          item.parameters = m.parameters.map((p) => ({
            name: named(p.name),
            type: text(p.type?.getText() || 'unknown'),
            ...(p.questionToken ? { optional: true } : {})
          }))
          if (m.type) item.return = { type: text(m.type.getText()) }
        } else if (ts.isPropertyDeclaration(m) || ts.isGetAccessor(m)) {
          item.kind = 'field'
          if (m.type) item.type = text(m.type.getText())
          if (
            has(ts.SyntaxKind.ReadonlyKeyword) ||
            (ts.isGetAccessor(m) && !node.members.some((p) => ts.isSetAccessor(p) && named(p.name) === key))
          )
            item.readonly = true
        } else continue
        members.set(key, item)
      }
      const base = node.heritageClauses?.[0]?.types?.[0]
      node = classes.get(named(base?.expression))
    }
    return [...members.values()]
  }
}
const strings = (source, re) =>
  [...new Set([...source.matchAll(re)].map((m) => m[1] || ''))].map((name) => ({ name }))

// Read imported templates and inherited controls without constructing any DOM.
// Use the compiler's lexical bindings so that unrelated classes named Picker,
// Field, etc. in different source files never leak parts into each other.
function templates(groups) {
  const program = ts.createProgram(
    groups.map((group) => 'src/' + group + '.js'),
    {
      allowJs: true,
      noLib: true,
      types: [],
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      target: ts.ScriptTarget.Latest
    }
  )
  const checker = program.getTypeChecker()
  const resolve = (symbol) =>
    symbol && (symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol)
  const symbols = new Map()
  for (const group of groups) {
    const file = program.getSourceFile('src/' + group + '.js')
    const exports = checker.getExportsOfModule(checker.getSymbolAtLocation(file))
    for (const item of exports) symbols.set(group + '/' + item.name, resolve(item))
  }
  return (group, name) => {
    const seen = new Set()
    function collect(symbol) {
      for (const node of symbol?.declarations ?? []) {
        if (seen.has(node)) continue
        if (
          !ts.isClassDeclaration(node) &&
          !ts.isFunctionDeclaration(node) &&
          !ts.isVariableDeclaration(node)
        )
          continue
        const top = ts.isVariableDeclaration(node) ? node.parent.parent : node
        if (!ts.isSourceFile(top.parent)) continue
        if (
          !/(?:^|\/)(?:src\/[a-z-]+|icons\/element)\.js$/.test(
            node.getSourceFile().fileName.replaceAll('\\', '/')
          )
        )
          continue
        seen.add(node)
        const scan = (child) => {
          if (ts.isIdentifier(child)) {
            const next = resolve(checker.getSymbolAtLocation(child))
            if (!next || next === symbol) return
            // A different custom element inside this one has its own boundary.
            if (next.name.startsWith('Grow') && !ts.isExpressionWithTypeArguments(child.parent)) return
            collect(next)
          } else ts.forEachChild(child, scan)
        }
        ts.forEachChild(node, scan)
      }
    }
    collect(symbols.get(group + '/' + name))
    assert.ok(seen.size, 'Missing component source ' + name)
    return [...seen].map((node) => node.getText()).join('\n')
  }
}

async function coreDescriptions() {
  const descriptions = new Map([
    ['grow-option', '分段选择中的一个选项。'],
    ['grow-radio', '单选组中的一个选项。'],
    ['grow-tab', '标签栏中的一页。'],
    ['grow-disclosure', '可独立展开和收起的内容区。']
  ])
  const file = ts.createSourceFile(
    'catalog.js',
    await readFile('site/catalog.js', 'utf8'),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.JS
  )
  function visit(node) {
    if (ts.isArrayLiteralExpression(node) && node.elements.length >= 6) {
      const [id, , , , description] = node.elements
      if (ts.isStringLiteral(id) && ts.isStringLiteral(description) && /^[a-z-]+$/.test(id.text))
        descriptions.set('grow-' + id.text, description.text)
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  return descriptions
}

export async function describeElements(records) {
  const runtime = await import('../dist/esm/all.js')
  const decls = new Map(),
    groups = [...new Set(records.map((r) => r.group))],
    eventsFor = eventReader(),
    templatesFor = templates(groups),
    descriptions = await coreDescriptions()
  for (const group of groups) {
    const file = core.includes(group) ? 'grow-ui' : group
    if (!decls.has(file)) decls.set(file, publicInfo(await readFile('dist/' + file + '.d.ts', 'utf8')))
    if (extensions[group]) {
      const { default: examples } = await import('../site/' + group + '.js')
      for (const row of examples) descriptions.set('grow-' + row.id, row.description)
    }
  }
  const modules = records.map(({ tag, group, name }) => {
    const path = 'dist/esm/register/' + tag.slice(5) + '.js'
    const Type = runtime[name]
    assert.equal(typeof Type, 'function', 'Not exported ' + name)
    const events = eventsFor(name)
    const members = decls.get(core.includes(group) ? 'grow-ui' : group)(name)
    const attr = new Set(Type.observedAttributes || [])
    // Include attributes consumed exclusively by CSS and unscheduled getters.
    const source = templatesFor(group, name)
    for (const [, key] of source.matchAll(/(?:this\.(?:has|get)Attribute\(['"]|:host\(\[)([a-z-]+)/g))
      attr.add(key)
    if (tag === 'grow-icon') for (const key of ['duotone', 'filled']) attr.add(key)
    const attrs = [...attr].map((key) => {
      const item = { name: key }
      const field = members.find(
        (m) => m.kind === 'field' && m.name.toLowerCase() === key.replaceAll('-', '')
      )
      if (field) {
        item.fieldName = field.name
        item.type = field.type
      }
      return item
    })
    const declaration = {
      kind: 'class',
      name,
      tagName: tag,
      customElement: true,
      superclass: { name: 'HTMLElement' },
      description: descriptions.get(tag),
      attributes: attrs,
      members,
      events,
      slots: strings(source, /<slot\b(?:\s+name="([^"$]+)")?(?=[ >])/g),
      cssParts: strings(source, /(?:\bpart=["']|\.part\.add\(["'])([a-z][a-z-]*)["']/g),
      cssProperties: strings(source, /var\((--grow-[\w-]+)/g)
    }
    return {
      kind: 'javascript-module',
      path,
      declarations: [declaration],
      exports: [
        { kind: 'js', name, declaration: { name, module: path } },
        { kind: 'custom-element-definition', name: tag, declaration: { name, module: path } }
      ]
    }
  })
  await writeFile('dist/custom-elements.json', JSON.stringify({ schemaVersion: '1.0.0', modules }) + '\n')
}
