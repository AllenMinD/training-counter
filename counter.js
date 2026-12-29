// Dates follow the local practice day, including across daylight saving changes.
const Counter = (() => {
  function day(offset = 0, now = new Date()) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
      .map(n => String(n).padStart(2, '0')).join('-')
  }

  function initial() {
    return { active: 0, projects: [] }
  }

  function removeLegacyDemo(state) {
    const selected = state.projects[state.active]
    const projects = state.projects.filter(project => project.demo !== true)
    if (projects.length === state.projects.length) return false
    state.projects = projects
    state.active = Math.max(0, projects.indexOf(selected))
    return true
  }

  function total(part) {
    return Object.values(part.days).reduce((sum, value) => sum + value, 0)
  }

  function sum(project, date) {
    return project.parts.reduce((n, part) => n + (date ? part.days[date] || 0 : total(part)), 0)
  }

  // Anchor at the first of the month so stepping back from March 31 reaches February.
  function period(mode, offset = 0, now = new Date()) {
    const year = now.getFullYear()
    const month = now.getMonth()
    if (mode === 'week') {
      const keys = Array.from({ length: 7 }, (_, i) => day(i - 6, now))
      return { mode, keys, label: '近 7 天' }
    }
    if (mode === 'year') {
      const keys = Array.from({ length: 12 }, (_, i) => day(0, new Date(year + offset, i, 1)).slice(0, 7))
      return { mode, keys, label: `${year + offset} 年` }
    }
    const start = new Date(year, month + offset, 1)
    const length = new Date(year, month + offset + 1, 0).getDate()
    return {
      mode, keys: Array.from({ length }, (_, i) => day(i, start)),
      label: `${start.getFullYear()} 年 ${start.getMonth() + 1} 月`,
      weekday: (start.getDay() + 6) % 7
    }
  }

  function summarize(project, range) {
    const counts = new Map(range.keys.map(key => [key, 0]))
    const parts = project.parts.map(part => {
      let count = 0
      for (const [date, value] of Object.entries(part.days)) {
        const key = range.mode === 'year' ? date.slice(0, 7) : date
        if (!counts.has(key)) continue
        counts.set(key, counts.get(key) + value)
        count += value
      }
      return count
    })
    return { counts: [...counts.values()], parts, total: parts.reduce((a, b) => a + b, 0) }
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

  return { day, initial, removeLegacyDemo, total, sum, change, period, summarize }
})()

if (typeof module !== 'undefined') module.exports = Counter
