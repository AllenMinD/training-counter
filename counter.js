// Dates follow the local practice day, including across daylight saving changes.
const Counter = (() => {
  function day(offset = 0, now = new Date()) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
      .map(n => String(n).padStart(2, '0')).join('-')
  }

  function initial() {
    const examples = [
      ['第 1–4 小节', '左手分解和弦', [1, 2, 0, 2, 1, 3, 3]],
      ['第 5–8 小节', '右手旋律', [0, 0, 1, 1, 2, 2, 2]],
      ['第 9–12 小节', '双手配合', [2, 1, 1, 3, 1, 2, 5]],
      ['第 13–16 小节', '踏板衔接', [0, 1, 0, 0, 1, 1, 2]]
    ]
    return {
      active: 0,
      projects: [{
        name: '月光奏鸣曲', demo: true,
        parts: examples.map(([name, note, counts], tone) => ({
          name, note, tone,
          days: Object.fromEntries(counts.map((count, i) => [day(i - 6), count]))
        }))
      }]
    }
  }

  function total(part) {
    return Object.values(part.days).reduce((sum, value) => sum + value, 0)
  }

  function sum(project, date) {
    return project.parts.reduce((n, part) => n + (date ? part.days[date] || 0 : total(part)), 0)
  }

  function change(part, delta, today = day()) {
    if (delta === 1) {
      part.days[today] = (part.days[today] || 0) + 1
    } else if (delta === -1) {
      // Undo the most recent repetition, including yesterday's if today is empty.
      const latest = Object.keys(part.days).filter(key => part.days[key] > 0).sort().pop()
      if (latest && --part.days[latest] === 0) delete part.days[latest]
    }
  }

  return { day, initial, total, sum, change }
})()

if (typeof module !== 'undefined') module.exports = Counter
