import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import ts from 'typescript'
import { core, extensions } from './modules.mjs'

// Read observed attributes from the same built classes shipped to consumers.
// Use the public type declarations for the external API, not private fields.
const text = (s) => ({ text: s.replace(/\s+/g, ' ').trim() })
const named = (n) => n?.getText().replace(/^['"]|['"]$/g, '')
function publicInfo(source) {
  const nodes = ts.createSourceFile('public.d.ts', source, ts.ScriptTarget.Latest, true)
  const classes = new Map(nodes.statements.filter(ts.isClassDeclaration).map((n) => [n.name.text, n]))
  return (name) => {
    let node = classes.get(name)
    assert.ok(node, 'Missing element declaration ' + name)
    const members = new Map(),
      events = new Map()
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
          if (has(ts.SyntaxKind.ReadonlyKeyword) || ts.isGetAccessor(m)) item.readonly = true
        } else continue
        members.set(key, item)
      }
      const base = node.heritageClauses?.[0]?.types?.[0]
      const type = base?.typeArguments?.[0]
      if (type && ts.isTypeLiteralNode(type))
        for (const member of type.members) {
          if (!member.name || !member.type) continue
          const key = named(member.name),
            typeName = member.type.getText()
          events.set(key, {
            name: key,
            type: text(named(base.expression) === 'EventElement' ? typeName : 'CustomEvent<' + typeName + '>')
          })
        }
      node = classes.get(named(base?.expression))
    }
    return { members: [...members.values()], events: [...events.values()] }
  }
}
const strings = (source, re) =>
  [...new Set([...source.matchAll(re)].map((m) => m[1] || ''))].map((name) => ({ name }))

export async function describeElements(records) {
  const runtime = await import('../dist/esm/all.js')
  const decls = new Map(),
    sources = new Map(),
    descriptions = new Map()
  for (const group of new Set(records.map((r) => r.group))) {
    const file = core.includes(group) ? 'grow-ui' : group
    if (!decls.has(file)) decls.set(file, publicInfo(await readFile('dist/' + file + '.d.ts', 'utf8')))
    if (extensions[group]) {
      const { default: examples } = await import('../site/' + group + '.js')
      for (const row of examples) descriptions.set('grow-' + row.id, row.description)
    }
    const input = ts.createSourceFile(
      group + '.js',
      await readFile('src/' + group + '.js', 'utf8'),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.JS
    )
    for (const node of input.statements)
      if (ts.isClassDeclaration(node)) sources.set(node.name.text, node.getText())
  }
  const modules = records.map(({ tag, group, name }) => {
    const path = 'dist/esm/register/' + tag.slice(5) + '.js'
    const Type = runtime[name]
    assert.equal(typeof Type, 'function', 'Not exported ' + name)
    const { members, events } = decls.get(core.includes(group) ? 'grow-ui' : group)(name)
    const attr = new Set(Type.observedAttributes || [])
    // Include attributes consumed exclusively by CSS and unscheduled getters.
    const source = sources.get(name) || ''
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
      cssParts: strings(source, /\bpart="([a-z][a-z-]*)"/g),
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
