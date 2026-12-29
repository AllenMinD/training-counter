(() => {
  'use strict'
  const { day, initial, total, sum, change } = Counter
  const key = 'practice-counter.v1'
  const $ = selector => document.querySelector(selector)
  const dialog = $('dialog')
  const panel = $('#panel')
  const content = $('#content')
  const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;')
  const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`
  const badge = project => project.demo ? '<span class="demo">示例</span>' : ''
  const mark = tone => `<span class="tone tone-${tone}">${icon('note' + tone)}</span>`
  const current = () => state.projects[state.active]
  let state, page = 'practice', today = day(), readError = false

  function warning(message) {
    $('#warning').hidden = !message
    $('#warning').textContent = message
  }

  function read() {
    try {
      const raw = localStorage.getItem(key)
      state = raw ? JSON.parse(raw) : initial()
      if (!raw) save()
    } catch {
      readError = true
      state = { active: 0, projects: [] }
      warning('无法读取本机数据，新记录仅在本页有效。')
    }
  }

  function save() {
    if (readError) return
    try {
      localStorage.setItem(key, JSON.stringify(state))
      warning('')
    } catch {
      warning('无法保存到本机，刷新后可能丢失本次修改。')
    }
  }

  function render() {
    today = day()
    document.querySelectorAll('[data-page]').forEach(b => {
      if (b.dataset.page === page) b.setAttribute('aria-current', 'page')
      else b.removeAttribute('aria-current')
    })
    const project = current()
    $('#summary').innerHTML = project ? `
      <div class="eyebrow">当前项目 ${badge(project)}</div>
      <h1><button class="btn switch" data-action="projects" aria-label="切换或管理项目，当前为${escape(project.name)}">
        <span>${escape(project.name)}</span>${icon('down')}
      </button></h1>
      <div class="metrics">
        <div><span>今日练习</span><strong id="today">${sum(project, today)}</strong> 次</div>
        <div><span>累计练习</span><strong id="total">${sum(project)}</strong> 次</div>
      </div>` : `
      <h1>我的练习</h1>
      <button class="btn primary" data-action="new-project">${icon('plus')}新建项目</button>`
    if (!project) {
      content.innerHTML = '<div class="empty">创建训练项目后，就能添加片段并记录练习次数。</div>'
    } else if (page === 'practice') {
      content.innerHTML = `
        <div class="toolbar">
          <h2>练习片段 <span class="quantity">${project.parts.length}</span></h2>
          <button class="btn primary" data-action="new-part">${icon('plus')}添加片段</button>
        </div>
        ${project.parts.length ? `<ul class="parts">${project.parts.map(partRow).join('')}</ul>`
          : '<button class="empty empty-action" data-action="new-part">' + icon('practice') + '添加第一个练习片段</button>'}`
    } else {
      content.innerHTML = stats(project)
    }
  }

  function partRow(part, i) {
    const name = escape(part.name)
    const count = total(part)
    return `<li class="part" data-index="${i}">
      ${mark(part.tone)}
      <div class="part-name"><h3>${name}</h3>${part.note ? '<p>' + escape(part.note) + '</p>' : ''}</div>
      <div class="stepper">
        <button class="btn step minus" data-action="minus" aria-label="${name} 减一次" ${count ? '' : 'disabled'}>${icon('minus')}</button>
        <output aria-label="${name} 练习次数">${count}</output>
        <button class="btn step plus" data-action="plus" aria-label="${name} 加一次">${icon('plus')}</button>
      </div>
      <button class="btn icon-btn more" data-action="edit-part" aria-label="管理片段 ${name}">${icon('more')}</button>
    </li>`
  }

  function countStep(row, delta) {
    const project = current()
    const part = project.parts[row.dataset.index]
    today = day()
    change(part, delta, today)
    save()
    const count = total(part)
    const number = row.querySelector('output')
    number.textContent = count
    row.querySelector('.minus').disabled = !count
    $('#today').textContent = sum(project, today)
    $('#total').textContent = sum(project)
    if (number.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      number.animate([{ transform: 'scale(1.12)', color: '#df4825' }, { transform: 'scale(1)' }], 180)
    }
  }

  function bars(rows) {
    const max = Math.max(1, ...rows.map(r => r.count))
    return rows.map(({ label, count, tone }) => `
      <div class="bar-row">
        <div class="bar-heading"><span>${escape(label)}</span><b>${count} 次</b></div>
        <div class="track"><div class="fill tone-${tone}" style="width:${count / max * 100}%"></div></div>
      </div>`).join('')
  }

  function stats(project) {
    const week = Array.from({ length: 7 }, (_, i) => {
      const date = day(i - 6)
      return { label: i === 6 ? '今天' : date.slice(5).replace('-', '/'), count: sum(project, date) }
    })
    const peak = Math.max(1, ...week.map(d => d.count))
    const comparison = state.projects.filter(p => !p.demo)
    return `<div class="toolbar"><h2>练习统计</h2></div>
      <div class="charts">
        <section class="chart">
          <h3>近 7 天练习次数</h3>
          <div class="week">
            ${week.map(d => `<div class="day"><b>${d.count}</b>
              <div style="height:${d.count / peak * 75}%"></div><span>${d.label}</span></div>`).join('')}
          </div>
        </section>
        <section class="chart">
          <h3>片段累计次数</h3>
          ${bars(project.parts.map(p => ({ label: p.name, count: total(p), tone: p.tone }))) ||
            '<p class="blank">在练习页添加片段后，即可查看统计。</p>'}
        </section>
        ${project.demo ? '' : `<section class="chart comparison">
          <h3>各项目累计次数</h3>
          ${bars(comparison.map(p => ({ label: p.name, count: sum(p), tone: 0 })))}
        </section>`}
      </div>`
  }

  function show(title, html) {
    $('#dialog-title').textContent = title
    panel.innerHTML = html
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
    const input = panel.querySelector('input')
    if (input) {
      input.focus()
      input.select()
    }
  }

  function commit() {
    save()
    dialog.close()
    render()
  }

  function projects() {
    show('我的项目', `
      <div class="projects">${state.projects.map((p, i) => `
        <div class="project" data-index="${i}">
          <button class="select-project" data-action="select">
            <span><strong>${escape(p.name)} ${badge(p)}</strong><small>${p.parts.length} 个片段 · ${sum(p)} 次练习</small></span>
            ${i === state.active ? icon('check') : ''}
          </button>
          <button class="btn icon-btn" data-action="edit-project" aria-label="管理项目 ${escape(p.name)}">${icon('pencil')}</button>
        </div>`).join('')}</div>
      <button class="btn primary wide" data-action="new-project">${icon('plus')}新建项目</button>`)
  }

  function editor(isProject, index) {
    const entries = isProject ? state.projects : current().parts
    const existing = entries[index]
    const type = isProject ? '项目' : '片段'
    const title = existing ? '编辑' + type : isProject ? '新建项目' : '添加片段'
    const placeholder = isProject ? '例如，夜曲 Op. 9 No. 2' : '例如，第 1–4 小节'
    show(title, `
      <form>
        <label>${type}名称<input name="name" required maxlength="80" autocomplete="off" placeholder="${placeholder}" value="${escape(existing?.name ?? '')}"></label>
        ${isProject ? '' : `<label>练习提示（选填）<input name="note" maxlength="120" autocomplete="off" placeholder="例如，左手分解和弦" value="${escape(existing?.note ?? '')}"></label>`}
        <div class="actions">
          ${existing ? `<button type="button" class="btn danger" data-remove>${icon('trash')}删除${type}</button>` : ''}
          <button type="button" class="btn btn--secondary" data-action="close">取消</button>
          <button class="btn primary" type="submit">${existing ? '保存' : isProject ? '创建项目' : '添加片段'}</button>
        </div>
      </form>`)
    const form = panel.querySelector('form')
    const input = form.elements.namedItem('name')
    input.oninput = () => input.setCustomValidity('')
    form.onsubmit = e => {
      e.preventDefault()
      const name = input.value.trim()
      if (!name) {
        input.setCustomValidity('请填写' + type + '名称')
        input.reportValidity()
        return
      }
      if (isProject) {
        if (existing) existing.name = name
        else {
          entries.unshift({ name, parts: [] })
          state.active = 0
          page = 'practice'
        }
      } else {
        const note = form.elements.namedItem('note').value.trim()
        if (existing) Object.assign(existing, { name, note })
        else entries.push({ name, note, tone: entries.length % 4, days: {} })
      }
      commit()
      if (!existing && !isProject) $('.part:last-child').scrollIntoView({ block: 'nearest' })
      if (!existing && isProject) window.scrollTo(0, 0)
    }
    if (existing) panel.querySelector('[data-remove]').onclick = () => {
      const detail = isProject ? '项目内的所有片段和练习记录也会删除。' : '该片段的练习记录也会删除。'
      show('删除' + type + '？', `
        <p class="confirm">确定删除「${escape(existing.name)}」吗？${detail}</p>
        <div class="actions">
          <button class="btn btn--secondary" data-action="close">取消</button>
          <button class="btn primary destructive" data-confirm>确认删除</button>
        </div>`)
      panel.querySelector('[data-confirm]').onclick = () => {
        const active = current()
        entries.splice(index, 1)
        if (isProject) state.active = Math.max(0, entries.indexOf(active))
        commit()
      }
    }
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('button')
    if (!button || button.disabled) return
    if (button.dataset.page) {
      page = button.dataset.page
      render()
      window.scrollTo(0, 0)
      return
    }
    const row = button.closest('[data-index]')
    const index = Number(row?.dataset.index)
    switch (button.dataset.action) {
      case 'close': dialog.close(); break
      case 'projects': projects(); break
      case 'select':
        state.active = index
        commit()
        window.scrollTo(0, 0)
        break
      case 'new-project': editor(true); break
      case 'new-part': editor(false); break
      case 'edit-project': editor(true, index); break
      case 'edit-part': editor(false, index); break
      case 'minus': countStep(row, -1); break
      case 'plus': countStep(row, 1); break
    }
  })
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close()
  })
  window.addEventListener('storage', e => {
    if (e.key !== key) return
    dialog.close()
    read()
    render()
  })
  function refreshDate() {
    if (day() !== today) render()
  }
  document.addEventListener('visibilitychange', refreshDate)
  setInterval(refreshDate, 15000)
  read()
  render()
  if (location.protocol !== 'file:') import('./assets/motion/motion.js')
  document.documentElement.dataset.ready = 'true'
})()
