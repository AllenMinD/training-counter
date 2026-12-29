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

  function change(part, delta, today = day()) {
    if (delta === 1) {
      part.days[today] = (part.days[today] || 0) + 1
    } else if (delta === -1) {
      // Undo the most recent repetition, including yesterday's if today is empty.
      const latest = Object.keys(part.days).filter(key => part.days[key] > 0).sort().pop()
      if (latest && --part.days[latest] === 0) delete part.days[latest]
    }
  }

  return { day, initial, removeLegacyDemo, total, sum, change }
})()

if (typeof module !== 'undefined') module.exports = Counter
