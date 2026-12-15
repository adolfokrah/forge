// Added to each frame page when the board shows it (never saved into the file). While the
// board says the frame is selected, hovering outlines elements, a click highlights one (and
// on text, starts retyping it), a double-click sends it to the chat box as a chip, and E or
// Enter retypes highlighted text (the board sends the change to the AI). It only talks to the board through
// postMessage and only sends what's on the page.

export const FRAME_HELPER = String.raw`<script>(() => {
  let on = false, hover = null, editing = null, picked = null, clickTimer = 0
  const send = (m) => parent.postMessage(Object.assign({ forge: 'artifacts' }, m), '*')
  const path = (el) => {
    const parts = []
    for (let e = el; e && e.nodeType === 1 && e !== document.body; e = e.parentElement) {
      if (e.id) { parts.unshift('#' + CSS.escape(e.id)); break }
      let i = 1
      for (let s = e.previousElementSibling; s; s = s.previousElementSibling) if (s.tagName === e.tagName) i++
      parts.unshift(e.tagName.toLowerCase() + ':nth-of-type(' + i + ')')
    }
    return parts.join(' > ') || 'body'
  }
  const mark = (el) => {
    if (hover === el) return
    if (hover) hover.style.outline = hover.dataset.forgeOutline || ''
    hover = el
    if (el) { el.dataset.forgeOutline = el.style.outline; el.style.outline = '1.5px dashed ' + (instanceOf(el) ? '#9747ff' : '#0078d4'); el.style.outlineOffset = '-1px' }
    tagFor()
  }
  // A component hovered or selected gets its name in a purple tag above it, like a design
  // tool, so instances are easy to tell from plain elements.
  const tag = document.createElement('div')
  tag.setAttribute('data-forge-tag', '')
  tag.style.cssText = 'position:absolute;z-index:2147483647;pointer-events:none;display:none;padding:1px 6px;border-radius:3px 3px 0 0;background:#9747ff;color:#fff;font:600 11px/16px system-ui,sans-serif;white-space:nowrap'
  const tagFor = () => {
    const el = (hover && instanceOf(hover) && hover) || (picked && instanceOf(picked) && picked) || null
    if (!el) { tag.style.display = 'none'; return }
    if (!tag.isConnected) document.body.appendChild(tag)
    const name = instanceOf(el).localName.slice(2)
    tag.textContent = '◇ ' + name.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase())
    const b = box(el)
    tag.style.left = b.x + 'px'
    tag.style.top = Math.max(0, b.y - 17) + 'px'
    tag.style.display = 'block'
  }
  // Components (<c-button …>): the outermost one an element is drawn by, the element that
  // shows it (they're display: contents), and its place among the frame's own instances
  // (the ones written in the file, not those drawn inside another component).
  const instanceOf = (el) => { let out = null; for (let n = el; n && n !== document.body; n = n.parentElement) if (n.localName && n.localName.startsWith('c-')) out = n; return out }
  const shown = (inst) => inst.firstElementChild && inst.children.length === 1 ? inst.firstElementChild : inst.firstElementChild || inst
  const instanceInfo = (inst) => {
    const name = inst.localName.slice(2)
    const own = [...document.getElementsByTagName(inst.localName)].filter((x) => !instanceOf(x.parentElement))
    const attrs = {}
    for (const a of inst.attributes) attrs[a.name] = a.value
    return { type: 'instance', name, index: own.indexOf(inst), attrs, html: inst.innerHTML.slice(0, 200000), rect: box(shown(inst)) }
  }
  // Click highlights an element; double-click sends it to the chat box; E or Enter
  // retypes highlighted text.
  const pick = (el) => {
    if (picked === el) return
    if (picked) delete picked.dataset.forgePicked
    picked = el
    // A component instance is picked in purple, anything else in blue.
    if (el) el.dataset.forgePicked = instanceOf(el) ? 'instance' : ''
    tagFor()
  }
  const info = (el) => ({ selector: path(el), tag: el.tagName.toLowerCase(), text: (el.innerText || '').trim().slice(0, 300), html: el.outerHTML.slice(0, 4000), rect: box(el) })
  const box = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height } }
  const usable = (el) => el && el !== document.documentElement && el !== document.body
  // The board shows the whole page, like a design tool's frame: no scrollbars, and it's
  // told how tall the content really is whenever that changes (fonts, images, scripts).
  const style = document.createElement('style')
  // Scroll-linked animations (animation-timeline: view() / scroll()) never move here: the
  // board shows the whole page and nothing scrolls. Show them at rest, the way they look
  // once scrolled into view, by running them on time instead (they jump to their end).
  style.textContent = 'html,body{scrollbar-width:none;overflow:hidden!important}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none}' +
    '[data-forge-picked]{outline:2px solid #0078d4!important;outline-offset:-1px!important;box-shadow:inset 0 0 0 9999px rgba(0,120,212,.07)!important}' +
    '[data-forge-picked=instance]{outline-color:#9747ff!important;box-shadow:inset 0 0 0 9999px rgba(151,71,255,.08)!important}' +
    '@supports (animation-timeline: view()){*,*::before,*::after{animation-timeline:auto!important;animation-range:normal!important}}'
  ;(document.head || document.documentElement).appendChild(style)
  let lastH = 0, lastVh = innerHeight
  // Like a design tool's frame: "100vh" stays the frame's first height (800 for a page)
  // when it grows to show the whole page, instead of stretching with it.
  const firstVh = innerHeight
  const fixVh = (v) => v.replace(/(-?\d*\.?\d+)[dsl]?vh\b/g, (_, n) => (parseFloat(n) * firstVh) / 100 + 'px')
  const PROPS = ['height', 'min-height', 'max-height']
  const pin = (el, props) => { for (const p of PROPS) { const v = props.getPropertyValue(p); if (/vh\b/.test(v)) el.style.setProperty(p, fixVh(v), props.getPropertyPriority(p) || 'important') } }
  const walk = (rules) => {
    for (const r of rules) {
      if (r.cssRules && !r.selectorText) { try { walk(r.cssRules) } catch {} ; continue }
      if (!r.style || !r.selectorText || !PROPS.some((p) => /vh\b/.test(r.style.getPropertyValue(p)))) continue
      let els = []
      try { els = document.querySelectorAll(r.selectorText) } catch {}
      for (const el of els) pin(el, r.style)
    }
  }
  const freeze = () => {
    for (const sheet of document.styleSheets) { try { walk(sheet.cssRules) } catch {} }
    for (const el of document.querySelectorAll('[style*="vh"]')) pin(el, el.style)
  }
  const height = () => {
    freeze()
    const b = document.body
    if (!b) return document.documentElement.scrollHeight
    let bottom = 0
    for (const el of b.querySelectorAll('*')) {
      const p = getComputedStyle(el).position
      if (p === 'fixed') continue
      const r = el.getBoundingClientRect()
      if (r.height) bottom = Math.max(bottom, r.bottom + scrollY)
    }
    const mb = parseFloat(getComputedStyle(b).marginBottom) || 0
    return Math.ceil(Math.max(bottom + mb, b.scrollHeight, b.offsetHeight))
  }
  let queued = false
  const size = () => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => {
      queued = false
      const h = height(), vh = innerHeight
      // Growth that only follows the frame's own height (sections sized 100vh) isn't real.
      const follows = lastH && vh !== lastVh && Math.abs((h - lastH) - (vh - lastVh)) <= 2
      lastVh = vh
      if (follows) { lastH = h; return }
      if (h && Math.abs(h - lastH) > 2) { lastH = h; send({ type: 'size', h }) }
    })
  }
  addEventListener('load', size)
  addEventListener('DOMContentLoaded', () => {
    size()
    new ResizeObserver(size).observe(document.body)
    new MutationObserver(size).observe(document.body, { childList: true, subtree: true, attributes: true })
  })
  if (document.fonts) document.fonts.ready.then(size)
  for (const t of [300, 1000, 2500]) setTimeout(size, t)
  addEventListener('message', (e) => {
    if (e.source !== parent || !e.data || e.data.forge !== 'artifacts') return
    // The site's style changed: a variable set live, or style.css swapped in place (no reload).
    if (e.data.type === 'var' && /^--[a-z0-9-]+$/i.test(e.data.name)) {
      document.documentElement.style.setProperty(e.data.name, String(e.data.value))
      return
    }
    // (Values set live stay on: they win over a frame's own copies of the variables too.)
    if (e.data.type === 'style') {
      for (const old of document.querySelectorAll('link[rel="stylesheet"][href*="style.css"]')) {
        const next = old.cloneNode()
        next.href = old.href.split('?')[0] + '?v=' + e.data.v
        next.onload = () => old.remove()
        old.after(next)
      }
      return
    }
    // What's under a point (an image being dragged over the frame): the image there, if any.
    if (e.data.type === 'hit') {
      let el = document.elementFromPoint(e.data.x, e.data.y), img = null
      for (let n = el, i = 0; n && n !== document.body && i < 4; n = n.parentElement, i++) {
        if (/^(IMG|VIDEO|PICTURE|svg)$/i.test(n.tagName) || getComputedStyle(n).backgroundImage !== 'none') { img = n; break }
      }
      const t = img || el
      send(t && usable(t) ? Object.assign({ type: 'hit', id: e.data.id, image: !!img }, info(t)) : { type: 'hit', id: e.data.id, image: false })
      return
    }
    // A component's variant or property changed on the board: shown at once.
    if (e.data.type === 'set-instance' && /^[a-z][a-z0-9-]*$/.test(e.data.name)) {
      const own = [...document.getElementsByTagName('c-' + e.data.name)].filter((x) => !instanceOf(x.parentElement))
      const inst = own[e.data.index]
      if (inst) { if (e.data.value === null) inst.removeAttribute(e.data.attr); else inst.setAttribute(e.data.attr, e.data.value) }
      return
    }
    if (e.data.type === 'edit') { on = !!e.data.on; if (!on) { mark(null); pick(null) } document.documentElement.style.cursor = on ? 'pointer' : '' }
  })
  addEventListener('mouseover', (e) => { if (on && !editing && usable(e.target)) { const inst = instanceOf(e.target); mark(inst ? shown(inst) : e.target) } }, true)
  addEventListener('mouseleave', () => mark(null))
  addEventListener('click', (e) => {
    if (!on) return
    e.preventDefault(); e.stopPropagation()
    if (editing || !usable(e.target)) return
    const inst = instanceOf(e.target)
    // A component: select it as a whole (its variant and properties show on the board).
    if (inst) { clearTimeout(clickTimer); pick(shown(inst)); send(instanceInfo(inst)); return }
    const el = e.target
    pick(el)
    send(Object.assign({ type: 'selected' }, info(el)))
    // A single click on text retypes it; wait a moment in case it's a double-click.
    clearTimeout(clickTimer)
    if (retypable(el)) clickTimer = setTimeout(() => { if (picked === el && !editing) retype(el) }, 260)
  }, true)
  addEventListener('dblclick', (e) => {
    if (!on || editing || !usable(e.target)) return
    e.preventDefault(); e.stopPropagation()
    clearTimeout(clickTimer)
    const inst = instanceOf(e.target)
    if (inst) {
      const i = instanceInfo(inst)
      pick(shown(inst))
      const tag = '<c-' + i.name + Object.entries(i.attrs).map(([k, v]) => ' ' + k + '="' + String(v).replace(/"/g, '&quot;') + '"').join('') + '>'
      send({ type: 'pick', selector: 'c-' + i.name, tag: 'component', text: i.name, html: tag, rect: i.rect })
      return
    }
    pick(e.target)
    send(Object.assign({ type: 'pick' }, info(e.target)))
  }, true)
  // Only text the person can see as one piece (a heading, a button label, a paragraph).
  const retypable = (el) => (el.innerText || '').trim() && ![...el.children].some((c) => (c.innerText || '').trim() && getComputedStyle(c).display !== 'inline')
  const retype = (el) => {
    mark(null)
    editing = el
    const before = el.innerText
    el.contentEditable = 'true'
    el.focus()
    getSelection().selectAllChildren(el)
    const done = (keep) => {
      if (editing !== el) return
      editing = null
      const after = el.innerText
      el.contentEditable = 'false'
      if (!keep) el.innerText = before
      else if (after.trim() !== before.trim()) send({ type: 'text', selector: path(el), before: before.trim().slice(0, 1000), after: after.trim().slice(0, 1000), rect: box(el) })
    }
    el.addEventListener('blur', () => done(true), { once: true })
    el.addEventListener('keydown', (k) => {
      if (k.key === 'Enter' && !k.shiftKey) { k.preventDefault(); el.blur() }
      if (k.key === 'Escape') { done(false); el.blur() }
    })
  }
  addEventListener('keydown', (e) => {
    if (!on || editing || !picked) return
    if ((e.key === 'e' || e.key === 'E' || e.key === 'Enter') && retypable(picked)) { e.preventDefault(); retype(picked) }
  })
  addEventListener('keydown', (e) => { if (on && !editing && e.key === 'Escape') { pick(null); send({ type: 'escape' }) } })
  // Holding Space pans the board, also while this page has the keyboard (unless typing here).
  // Letting go is always passed on: while panning, the board has turned this page off.
  let spaceHeld = false
  addEventListener('keydown', (e) => {
    if (!on || editing || e.code !== 'Space') return
    const t = e.target
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
    e.preventDefault()
    if (e.repeat || spaceHeld) return
    spaceHeld = true
    send({ type: 'space', down: true })
  })
  const letGo = () => { if (spaceHeld) { spaceHeld = false; send({ type: 'space', down: false }) } }
  addEventListener('keyup', (e) => { if (e.code === 'Space') letGo() })
  addEventListener('blur', letGo)
  // Holding Z is the board's zoom tool, also while this page has the keyboard.
  let zHeld = false
  addEventListener('keydown', (e) => {
    if (!on || editing || e.code !== 'KeyZ' || e.metaKey || e.ctrlKey) return
    const t = e.target
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
    e.preventDefault()
    if (e.repeat || zHeld) return
    zHeld = true
    send({ type: 'zoomkey', down: true })
  })
  const letGoZ = () => { if (zHeld) { zHeld = false; send({ type: 'zoomkey', down: false }) } }
  addEventListener('keyup', (e) => { if (e.code === 'KeyZ') letGoZ() })
  addEventListener('blur', letGoZ)
  // The page doesn't scroll on the board: scrolling and pinching move the board instead.
  addEventListener('wheel', (e) => {
    if (!on) return
    e.preventDefault()
    send({ type: 'wheel', dx: e.deltaX, dy: e.deltaY, zoom: e.ctrlKey || e.metaKey, x: e.clientX, y: e.clientY })
  }, { passive: false })
})()</script>`

/** The frame page with the helper added just before </body> (or at the end). */
export function withHelper(html: string): string {
  // Every frame can use the board's components (<c-button …>): their script goes first,
  // after <head>, else before <body>, else after the doctype (never before it).
  if (!/components\.js/i.test(html)) {
    const head = /<head\b[^>]*>/i.exec(html)
    const body = /<body\b/i.exec(html)
    const doctype = /<!doctype[^>]*>/i.exec(html)
    const at = head
      ? head.index + head[0].length
      : body
        ? body.index
        : doctype
          ? doctype.index + doctype[0].length
          : 0
    html = html.slice(0, at) + COMPONENTS_TAG + html.slice(at)
  }
  const i = html.toLowerCase().lastIndexOf('</body>')
  return i < 0 ? html + FRAME_HELPER : html.slice(0, i) + FRAME_HELPER + html.slice(i)
}

/**
 * The page a frame shows while the AI is still writing it: the board sends everything
 * that has arrived so far and this writes just the new part into an inner page, which
 * the browser lays out as it goes (no reload, no flicker).
 */
export const LIVE_FRAME = String.raw`<!doctype html><html><head><meta charset="utf-8"><style>
html,body{margin:0;height:100%;overflow:hidden;background:#fff}iframe{display:block;border:0;width:100%;min-height:100%}
</style></head><body><iframe id="f"></iframe><script>(() => {
  const f = document.getElementById('f')
  let written = '', doc = null, lastH = 0
  const size = () => {
    if (!doc || !doc.documentElement) return
    const h = Math.ceil(Math.max(doc.documentElement.scrollHeight, doc.body ? doc.body.scrollHeight : 0))
    if (h && Math.abs(h - lastH) > 2) {
      lastH = h
      f.style.height = h + 'px'
      parent.postMessage({ forge: 'artifacts', type: 'size', h }, '*')
    }
  }
  addEventListener('message', (e) => {
    if (e.source !== parent || !e.data || e.data.forge !== 'artifacts' || e.data.type !== 'html') return
    const html = String(e.data.html)
    if (!doc || !html.startsWith(written)) {
      doc = f.contentDocument
      doc.open()
      // Relative links (style.css, images) resolve from the frames folder, as in the saved frame.
      doc.write('<base href="../"><script src="components.js"></script><style>html,body{scrollbar-width:none;overflow:hidden}</style>')
      written = ''
    }
    doc.write(html.slice(written.length))
    written = html
    requestAnimationFrame(size)
  })
  setInterval(size, 400)
  parent.postMessage({ forge: 'artifacts', type: 'live-ready' }, '*')
})()</script></body></html>`

const COMPONENTS_TAG = '<script src="components.js"></script>'
