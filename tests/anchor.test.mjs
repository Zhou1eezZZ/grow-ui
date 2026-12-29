import { test } from 'node:test'
import assert from 'node:assert/strict'
import { inAimTriangle, basePlacement } from '../src/anchor.js'

test('同一路径可在右展开与左展开的菜单中保护斜移，垂直和回退动作不保护', () => {
  const a = { left: 0, right: 208, top: 30, bottom: 400 }
  for (const dir of [-1, 1]) {
    const x = (v) => (dir === 1 ? v : 208 - v)
    const b = { left: dir === 1 ? 200 : -200, right: dir === 1 ? 408 : 8, top: 30, bottom: 400 }
    const pt = (u, v) => ({ x: x(u), y: v })
    assert.equal(inAimTriangle(pt(125, 50), pt(160, 126), a, b), true)
    assert.equal(inAimTriangle(pt(125, 50), pt(125, 120), a, b), false)
    assert.equal(inAimTriangle(pt(125, 50), pt(126, 120), a, b), false)
    assert.equal(inAimTriangle(pt(177, 92), pt(171, 100), a, b), false)
    assert.equal(inAimTriangle(pt(18, 30), pt(75, 76), a, b), false)
  }
})
test('底部、右侧与限高定位先翻转后平移', () => {
  const area = { left: 16, top: 64, right: 384, bottom: 578, width: 368, height: 514 }
  const hint = basePlacement({ left: 312, right: 380, top: 480, bottom: 540 }, area, 220, 197)
  assert.equal(hint.x, 164)
  assert.equal(hint.y, 275)
  assert.equal(hint.up, true)
  const tall = basePlacement({ left: 10, right: 380, top: 68, bottom: 118 }, area, 625, 600)
  assert.equal(tall.width, 368)
  assert.equal(tall.heightMax, 452)
})
