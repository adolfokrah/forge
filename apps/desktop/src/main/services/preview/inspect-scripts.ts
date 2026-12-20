// Scripts Forge runs inside the user's site (the live preview's frame) to pick
// elements and read the page. Each one cleans up whatever it adds.

// Runs inside the user's site. Highlights what's under the mouse; a click picks
// it. Shift- or Cmd-click adds to a numbered selection instead; Enter or a plain click
// finishes, Escape cancels. In "several" mode (Annotate) every click opens a small popover
// by the element to type a note about it: Enter saves the note, Escape drops it, and the
// numbered mark can be clicked again to edit or remove it. The picked elements stay in
// window.__forgePicked so Forge can photograph each one. Everything it adds is removed
// afterwards.
export const picker = (multi: boolean): string => `new Promise((resolve) => {
  const MULTI = ${multi}
  const css = (el, s) => { el.style.cssText = s; return el }
  const layer = css(document.createElement('div'), 'position:fixed;inset:0;pointer-events:none;z-index:2147483647')
  const box = css(document.createElement('div'), 'position:fixed;pointer-events:none;border:2px solid #0078D4;background:rgba(0,120,212,.12);border-radius:2px;transition:all .05s')
  const tag = css(document.createElement('div'), 'position:fixed;pointer-events:none;background:#0078D4;color:#fff;font:600 11px -apple-system,system-ui,sans-serif;padding:2px 6px;border-radius:3px')
  layer.append(box, tag)
  document.documentElement.append(layer)
  const picked = []
  const marks = []
  const notes = new Map()
  let current = null
  let editing = null
  let editingNew = false
  // The note popover: a textarea with Remove (for one already picked), Cancel and Save.
  const pop = css(document.createElement('div'), 'position:fixed;pointer-events:auto;display:none;width:292px;box-sizing:border-box;padding:10px;background:#161619;color:#f3f3f5;border:1px solid #2a2a30;border-radius:12px;box-shadow:0 18px 44px -14px rgba(0,0,0,.6);font:450 13px/1.4 -apple-system,system-ui,sans-serif;text-align:left')
  const what = css(document.createElement('div'), 'margin:0 2px 6px;color:#8d8d97;font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis')
  const ta = css(document.createElement('textarea'), 'display:block;width:100%;box-sizing:border-box;height:68px;resize:none;margin:0;padding:8px 9px;background:#0d0d0f;color:#f3f3f5;border:1px solid #2a2a30;border-radius:8px;font:inherit;outline:none')
  ta.placeholder = 'What should change here?'
  ta.addEventListener('focus', () => { ta.style.borderColor = '#2f71e3' })
  ta.addEventListener('blur', () => { ta.style.borderColor = '#2a2a30' })
  const row = css(document.createElement('div'), 'display:flex;align-items:center;gap:6px;margin-top:8px')
  const btn = (label, style) => {
    const b = css(document.createElement('button'), 'height:28px;padding:0 11px;border:0;border-radius:7px;font:inherit;font-weight:500;cursor:pointer;' + style)
    b.type = 'button'; b.textContent = label
    return b
  }
  const removeBtn = btn('Remove', 'background:transparent;color:#ff8a80;padding:0 6px;margin-right:auto')
  const cancelBtn = btn('Cancel', 'background:transparent;color:#bcbdc6')
  const saveBtn = btn('Save', 'background:#f3f3f5;color:#111114')
  row.append(removeBtn, cancelBtn, saveBtn)
  pop.append(what, ta, row)
  layer.append(pop)
  const selectorFor = (el) => {
    const parts = []
    while (el && el.nodeType === 1 && parts.length < 5 && el !== document.body) {
      let part = el.tagName.toLowerCase()
      if (el.id) { parts.unshift(part + '#' + CSS.escape(el.id)); break }
      const cls = [...el.classList].slice(0, 2).map((c) => '.' + CSS.escape(c)).join('')
      const parent = el.parentElement
      const same = parent ? [...parent.children].filter((c) => c.tagName === el.tagName) : []
      part += cls + (same.length > 1 ? ':nth-of-type(' + (same.indexOf(el) + 1) + ')' : '')
      parts.unshift(part)
      el = parent
    }
    return parts.join(' > ')
  }
  // Numbered outlines on everything selected so far; they follow scrolling.
  const drawMarks = () => {
    marks.forEach((m) => m.remove()); marks.length = 0
    picked.forEach((el, i) => {
      const r = el.getBoundingClientRect()
      const m = css(document.createElement('div'), 'position:fixed;pointer-events:none;border:2px solid #0078D4;border-radius:2px;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px')
      const n = css(document.createElement('div'), 'position:absolute;left:-2px;top:-20px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#0078D4;color:#fff;font:700 11px/18px -apple-system,system-ui,sans-serif;text-align:center')
      n.textContent = String(i + 1)
      const note = notes.get(el)
      if (note) n.textContent = i + 1 + '  ' + (note.length > 28 ? note.slice(0, 28) + '…' : note)
      m.append(n); layer.append(m); marks.push(m)
    })
    window.__forgePickCount = picked.length
    placePop()
    layer.append(pop)
  }
  // Under the element, or above it when there is no room; always inside the window.
  const placePop = () => {
    if (!editing) return
    const r = editing.getBoundingClientRect()
    const h = pop.offsetHeight || 150
    const below = innerHeight - r.bottom >= h + 16
    const top = below ? r.bottom + 8 : Math.max(8, r.top - h - 8)
    Object.assign(pop.style, {
      left: Math.max(8, Math.min(r.left, innerWidth - 300)) + 'px',
      top: Math.max(8, Math.min(top, innerHeight - h - 8)) + 'px'
    })
  }
  const closeNote = () => { pop.style.display = 'none'; editing = null; drawMarks() }
  const openNote = (el, isNew) => {
    editing = el; editingNew = isNew
    what.textContent = el.tagName.toLowerCase() + (el.classList[0] ? '.' + el.classList[0] : '')
    ta.value = notes.get(el) || ''
    removeBtn.style.display = isNew ? 'none' : 'block'
    pop.style.display = 'block'
    drawMarks()
    box.style.display = 'none'; tag.style.display = 'none'
    requestAnimationFrame(() => ta.focus())
  }
  const saveNote = () => {
    if (!editing) return
    const text = ta.value.trim()
    if (text) notes.set(editing, text); else notes.delete(editing)
    closeNote()
    box.style.display = ''; tag.style.display = ''
  }
  const cancelNote = () => {
    if (!editing) return
    if (editingNew) picked.splice(picked.indexOf(editing), 1)
    closeNote()
    box.style.display = ''; tag.style.display = ''
  }
  const removeNote = () => {
    if (!editing) return
    picked.splice(picked.indexOf(editing), 1); notes.delete(editing)
    closeNote()
    box.style.display = ''; tag.style.display = ''
  }
  saveBtn.onclick = saveNote
  cancelBtn.onclick = cancelNote
  removeBtn.onclick = removeNote
  const move = (e) => {
    if (editing) return
    const el = document.elementFromPoint(e.clientX, e.clientY)
    if (!el || el === current || layer.contains(el)) return
    current = el
    const r = el.getBoundingClientRect()
    Object.assign(box.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' })
    tag.textContent = el.tagName.toLowerCase() + (el.classList[0] ? '.' + el.classList[0] : '')
    Object.assign(tag.style, { left: r.left + 'px', top: Math.max(0, r.top - 20) + 'px' })
  }
  const off = () => {
    removeEventListener('mousemove', move, true)
    removeEventListener('click', click, true)
    removeEventListener('keydown', key, true)
    removeEventListener('scroll', drawMarks, true)
    window.__forgePickCancel = window.__forgePickFinish = undefined
  }
  const finish = () => {
    saveNote()
    off()
    layer.remove()
    window.__forgePicked = picked
    // Each picked element's details; its picture is taken next, one at a time.
    resolve(picked.map((el) => ({
      selector: selectorFor(el),
      tag: el.tagName.toLowerCase(),
      text: (el.innerText || '').trim().slice(0, 300),
      html: el.outerHTML.slice(0, 1500),
      ...(notes.get(el) ? { comment: notes.get(el) } : {})
    })))
  }
  const cancel = () => { picked.length = 0; finish() }
  const click = (e) => {
    // The popover's own buttons and text box work as usual.
    if (pop.contains(e.target)) return
    e.preventDefault(); e.stopPropagation()
    if (editing) saveNote()
    const el = document.elementFromPoint(e.clientX, e.clientY)
    if (!el || layer.contains(el)) return
    if (MULTI) {
      // Every click is a note: a new element opens an empty one, a marked one opens its note.
      const known = picked.indexOf(el) >= 0
      if (!known) picked.push(el)
      openNote(el, !known)
      return
    }
    const adding = MULTI || e.shiftKey || e.metaKey || e.ctrlKey
    const at = picked.indexOf(el)
    if (adding) {
      if (at >= 0) picked.splice(at, 1)
      else picked.push(el)
      drawMarks()
      return
    }
    if (at < 0) picked.push(el)
    finish()
  }
  const key = (e) => {
    if (editing) {
      // Typing in the note: Enter saves it, Escape drops it (Shift+Enter is a new line).
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancelNote() }
      else if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); e.stopPropagation(); saveNote() }
      return
    }
    if (e.key === 'Escape') { e.preventDefault(); cancel() }
    else if (e.key === 'Enter' && picked.length) { e.preventDefault(); finish() }
  }
  window.__forgePickCancel = cancel
  window.__forgePickFinish = () => (picked.length ? finish() : cancel())
  window.__forgePickClear = () => { editing = null; pop.style.display = 'none'; picked.length = 0; notes.clear(); drawMarks() }
  window.__forgePickCount = 0
  addEventListener('mousemove', move, true)
  addEventListener('click', click, true)
  addEventListener('keydown', key, true)
  addEventListener('scroll', drawMarks, true)
})`

/** Brings picked element i into view and says where it is; cleans up after the last one. */
export const PLACE = (i: number): string => `(() => {
  const el = (window.__forgePicked || [])[${i}]
  if (!el) return null
  el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
  const r = el.getBoundingClientRect()
  return { x: r.left, y: r.top, width: r.width, height: r.height }
})()`
/** Forgets the picked elements once their pictures are taken. */
export const CLEAN = `(() => { window.__forgePicked = undefined; return true })()`

// Reads where the site is and which pages it links to. Runs in the site's frame.
export const PAGE_INFO = `(() => {
  const seen = new Set(['/'])
  for (const a of document.querySelectorAll('a[href]')) {
    try {
      const u = new URL(a.getAttribute('href'), location.href)
      if (u.origin === location.origin && !u.pathname.match(/\\.[a-z0-9]+$/i)) seen.add(u.pathname)
    } catch {}
  }
  return { path: location.pathname + location.hash, title: document.title, pages: [...seen].sort().slice(0, 50) }
})()`

// Reads the site's building blocks as the browser draws them (any framework): a few of
// each kind of primitive (buttons, inputs, links, badges, cards, headings) and the header,
// nav and footer, with their markup, computed look and the :hover/:focus rules for them.
export const SITE_COMPONENTS = `(() => {
  const K = ['display','color','background-color','background-image','border','border-radius','padding','font-family','font-size','font-weight','line-height','letter-spacing','text-transform','text-decoration','box-shadow','gap','height','width','opacity','transition']
  const look = (el) => { const s = getComputedStyle(el), o = {}; for (const k of K) { const v = s.getPropertyValue(k); if (v && !/^(none|normal|auto|0px|rgba\\(0, 0, 0, 0\\)|0s ease 0s)$/.test(v)) o[k] = v } return o }
  const found = {}, classes = new Set()
  const add = (kind, el, max = 6, size = 1500) => {
    if (!el.getClientRects().length) return
    const cls = typeof el.className === 'string' ? el.className.trim() : ''
    const key = el.tagName + '|' + cls.split(/\\s+/).sort().join('.')
    const list = found[kind] || (found[kind] = [])
    if (list.length >= max || list.some((x) => x.key === key)) return
    cls.split(/\\s+/).filter(Boolean).forEach((c) => classes.add(c))
    list.push({ key, tag: el.tagName.toLowerCase(), classes: cls.slice(0, 300), text: (el.innerText || el.value || '').trim().slice(0, 80), html: el.outerHTML.slice(0, size), look: look(el) })
  }
  const q = (s) => [...document.querySelectorAll(s)]
  const chrome = (el) => el.closest('header,nav,footer')
  q('button,[role=button],a[class*=btn],a[class*=button],input[type=submit],input[type=button]').forEach((el) => add('button', el))
  q('input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=checkbox]):not([type=radio]),textarea,select').forEach((el) => add('input', el))
  q('input[type=checkbox],[role=checkbox],input[type=radio],[role=radio],[role=switch]').forEach((el) => add('choice', el))
  q('a[href]').filter((a) => !chrome(a) && !/btn|button/i.test(a.className)).forEach((el) => add('link', el, 3))
  q('[class*=badge],[class*=tag],[class*=chip],[class*=pill]').forEach((el) => add('badge', el, 4))
  q('[class*=avatar]').forEach((el) => add('avatar', el, 2))
  q('[class*=card],article').forEach((el) => add('card', el, 4, 3000))
  q('h1,h2,h3,h4,p').forEach((el) => add('text', el, 8, 300))
  q('header,[role=banner]').forEach((el) => add('header', el, 1, 8000))
  q('nav').filter((n) => !n.closest('header')).forEach((el) => add('nav', el, 1, 5000))
  q('footer,[role=contentinfo]').forEach((el) => add('footer', el, 1, 8000))
  const states = []
  const walk = (rules) => { for (const r of rules) { if (states.length >= 60) return; if (r.cssRules && !r.selectorText) { try { walk(r.cssRules) } catch {} continue } const s = r.selectorText || ''; if (/:(hover|focus|focus-visible|active|disabled)/.test(s) && [...classes].some((c) => s.includes('.' + c))) states.push(r.cssText.slice(0, 400)) } }
  for (const sh of document.styleSheets) { try { walk(sh.cssRules) } catch {} }
  return { page: location.pathname, title: document.title, found, states }
})()`
