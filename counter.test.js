const test = require('node:test')
const assert = require('node:assert/strict')
const { day, total, sum, change } = require('./counter')

test('新片段从零开始，连续点击不会得到负数', () => {
  const part = { days: {} }
  assert.equal(total(part), 0)
  for (let i = 0; i < 100; i++) change(part, 1)
  assert.equal(total(part), 100)
  for (let i = 0; i < 101; i++) change(part, -1)
  assert.equal(total(part), 0)
})

test('项目按片段汇总，减号先撤销最近一次', () => {
  const a = { days: {} }, b = { days: {} }
  const project = { parts: [a, b] }
  const yesterday = day(-1), today = day()
  change(a, 1, yesterday)
  change(a, 1, today)
  change(b, 1, today)
  assert.equal(sum(project), 3)
  assert.equal(sum(project, today), 2)
  change(a, -1)
  assert.equal(sum(project, yesterday), 1)
  assert.equal(sum(project, today), 1)
  change(a, -1)
  assert.equal(sum(project, yesterday), 0)
  assert.equal(total(b), 1)
})

test('本地日期覆盖跨年和闰日', () => {
  assert.equal(day(-1, new Date(2026, 0, 1, 0, 30)), '2025-12-31')
  assert.equal(day(-1, new Date(2024, 2, 1)), '2024-02-29')
})
