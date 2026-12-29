const test = require('node:test')
const assert = require('node:assert/strict')
const { day, initial, removeLegacyDemo, total, sum, change, period, summarize } = require('./counter')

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

test('首次打开和旧版只有示例时都显示空项目列表', () => {
  const state = { active: 0, projects: [{ demo: true, parts: [] }] }
  assert.deepEqual(initial(), { active: 0, projects: [] })
  assert.equal(removeLegacyDemo(state), true)
  assert.deepEqual(state, initial())
  assert.equal(removeLegacyDemo(state), false)
})

test('移除旧示例时保留同名个人项目、练习记录和选中项', () => {
  const personal = { name: '同名曲目', parts: [{ days: { '2026-10-15': 9 } }] }
  const demo = { name: personal.name, demo: true, parts: [] }
  const state = { active: 1, projects: [demo, personal] }
  removeLegacyDemo(state)
  assert.equal(state.projects.length, 1)
  assert.equal(state.projects[state.active], personal)
  assert.equal(sum(personal), 9)
})

test('原先选中示例时自动切换到第一个个人项目', () => {
  const project = { name: '练习曲', parts: [] }
  const state = { active: 1, projects: [project, { demo: true }] }
  removeLegacyDemo(state)
  assert.equal(state.projects[state.active], project)
})

const practice = { parts: [
  { days: { '2023-12-31': 3, '2024-01-01': 2, '2024-02-29': 4, '2024-12-31': 1 } },
  { days: { '2024-02-01': 5, '2024-02-29': 6, '2025-01-01': 8 } }
] }

test('近七天包含今天，跨年补零并排除第八天', () => {
  const range = period('week', 0, new Date(2024, 0, 6))
  assert.deepEqual(summarize(practice, range).counts, [3, 2, 0, 0, 0, 0, 0])
  assert.equal(summarize(practice, period('week', 0, new Date(2024, 0, 7))).total, 2)
})

test('三月末回看闰年二月，日期对齐星期，按片段汇总', () => {
  const range = period('month', -1, new Date(2024, 2, 31))
  assert.equal(range.weekday, 3)
  assert.equal(range.keys.length, 29)
  const result = summarize(practice, range)
  assert.equal(result.counts[0], 5)
  assert.equal(result.counts[28], 10)
  assert.deepEqual(result.parts, [4, 11])
  assert.equal(result.total, 15)
  assert.equal(period('month', -1, new Date(2025, 2, 31)).keys.length, 28)
})

test('按月跨年切换，按年汇总十二个月且隔离相邻年份', () => {
  const jan = new Date(2025, 0, 31)
  assert.equal(summarize(practice, period('month', -1, jan)).total, 1)
  const range = period('year', -1, jan)
  const result = summarize(practice, range)
  assert.deepEqual(result.counts, [2, 15, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1])
  assert.deepEqual(result.parts, [7, 11])
  assert.equal(result.total, 18)
  assert.equal(summarize({ parts: [] }, range).total, 0)
  assert.equal(summarize(practice, period('year', 0, jan)).total, 8)
})
