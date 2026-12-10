// Added to each frame page when the board shows it (never saved into the file). While the
// board says the frame is selected, hovering outlines elements, a click picks one (the
// board asks what to change about it) and a double-click on text lets the person retype
// it (the board sends the change to the AI). It only talks to the board through
// postMessage and only sends what's on the page.

export const FRAME_HELPER = `<script>(() => {
  let on = false, hover = null, editing = null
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
    if (el) { el.dataset.forgeOutline = el.style.outline; el.style.outline = '2px solid #0078d4'; el.style.outlineOffset = '-1px' }
  }
  const box = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height } }
  const usable = (el) => el && el !== document.documentElement && el !== document.body
  // The board shows the whole page: no scrollbars, and it's told how tall the page is.
  const style = document.createElement('style')
  style.textContent = 'html{scrollbar-width:none}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none}'
  document.head ? document.head.appendChild(style) : document.documentElement.appendChild(style)
  let lastH = 0
  const size = () => {
    const h = Math.ceil(Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0))
    if (h && Math.abs(h - lastH) > 2) { lastH = h; send({ type: 'size', h }) }
  }
  addEventListener('load', size)
  new ResizeObserver(size).observe(document.documentElement)
  setTimeout(size, 600)
  addEventListener('message', (e) => {
    if (e.source !== parent || !e.data || e.data.forge !== 'artifacts') return
    if (e.data.type === 'edit') { on = !!e.data.on; if (!on) mark(null); document.documentElement.style.cursor = on ? 'pointer' : '' }
  })
  addEventListener('mouseover', (e) => { if (on && !editing && usable(e.target)) mark(e.target) }, true)
  addEventListener('mouseleave', () => mark(null))
  addEventListener('click', (e) => {
    if (!on) return
    e.preventDefault(); e.stopPropagation()
    if (editing || !usable(e.target)) return
    const el = e.target
    send({ type: 'pick', selector: path(el), tag: el.tagName.toLowerCase(), text: (el.innerText || '').trim().slice(0, 300), html: el.outerHTML.slice(0, 4000), rect: box(el) })
  }, true)
  addEventListener('dblclick', (e) => {
    if (!on || !usable(e.target)) return
    const el = e.target
    // Only text the person can see as one piece (a heading, a button label, a paragraph).
    if (!(el.innerText || '').trim() || [...el.children].some((c) => (c.innerText || '').trim() && getComputedStyle(c).display !== 'inline')) return
    e.preventDefault(); e.stopPropagation()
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
  }, true)
  addEventListener('keydown', (e) => { if (on && !editing && e.key === 'Escape') send({ type: 'escape' }) })
})()</script>`

/** The frame page with the helper added just before </body> (or at the end). */
export function withHelper(html: string): string {
  const i = html.toLowerCase().lastIndexOf('</body>')
  return i < 0 ? html + FRAME_HELPER : html.slice(0, i) + FRAME_HELPER + html.slice(i)
}
