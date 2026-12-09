// Small scripts Forge runs inside the user's site (the preview iframe) so the AI
// can see and use it. Each is a self-contained expression; arguments are
// embedded as JSON, never as raw text.

/** What can be clicked or typed into, numbered; the numbers stay on the elements. */
export const LOOK = `(() => {
  const SEL = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=tab],[role=menuitem],[role=checkbox],[role=switch],[role=option],[contenteditable=true],[onclick]'
  for (const el of document.querySelectorAll('[data-forge-ref]')) el.removeAttribute('data-forge-ref')
  const ROLE = { A: 'link', BUTTON: 'button', SELECT: 'select', TEXTAREA: 'text box', SUMMARY: 'toggle' }
  const items = []
  let n = 0
  for (const el of document.querySelectorAll(SEL)) {
    if (el.closest('[data-forge-overlay]')) continue
    const r = el.getBoundingClientRect()
    const st = getComputedStyle(el)
    if (r.width < 2 || r.height < 2 || st.visibility === 'hidden' || st.display === 'none' || Number(st.opacity) === 0) continue
    n++
    el.setAttribute('data-forge-ref', String(n))
    const type = el.tagName === 'INPUT' ? (el.type || 'text') : null
    const label = el.labels && el.labels[0] ? el.labels[0].innerText : ''
    const name = (el.getAttribute('aria-label') || label || el.innerText || el.placeholder || el.title || el.getAttribute('alt') || (type === 'submit' ? el.value : '') || '').trim().replace(/\\s+/g, ' ').slice(0, 80)
    items.push({
      ref: n,
      role: el.getAttribute('role') || (type ? (type === 'checkbox' || type === 'radio' ? type : type === 'submit' ? 'button' : 'input (' + type + ')') : ROLE[el.tagName] || el.tagName.toLowerCase()),
      name,
      href: el.tagName === 'A' ? el.getAttribute('href') : null,
      value: type && type !== 'password' && 'value' in el && type !== 'submit' ? String(el.value).slice(0, 60) : null,
      checked: type === 'checkbox' || type === 'radio' ? !!el.checked : null,
      disabled: !!el.disabled || el.getAttribute('aria-disabled') === 'true',
      where: r.bottom < 0 ? 'above' : r.top > innerHeight ? 'below' : 'visible'
    })
    if (n >= 150) break
  }
  return {
    path: location.pathname + location.search + location.hash,
    title: document.title,
    scrollY: Math.round(scrollY),
    pageHeight: document.documentElement.scrollHeight,
    viewport: { width: innerWidth, height: innerHeight },
    items,
    text: (document.body ? document.body.innerText : '').replace(/\\n{3,}/g, '\\n\\n').slice(0, 4000)
  }
})()`

/** Scrolls a numbered element into view and says where its middle is. */
export const locate = (ref: number): string => `(() => {
  const el = document.querySelector('[data-forge-ref="' + ${JSON.stringify(String(ref))} + '"]')
  if (!el) return null
  el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' })
  const r = el.getBoundingClientRect()
  return {
    x: Math.round(r.left + r.width / 2),
    y: Math.round(r.top + r.height / 2),
    box: { x: r.left, y: r.top, width: r.width, height: r.height },
    card: /^cc-/.test(el.getAttribute('autocomplete') || ''),
    editable: el.matches('input,textarea,[contenteditable=true]'),
    disabled: !!el.disabled
  }
})()`

/** A pointer and outline where the AI is about to click, so the person can follow. */
export const showPointer = (x: number, y: number, box: object | null): string => `(() => {
  const old = document.querySelectorAll('[data-forge-overlay]')
  for (const o of old) o.remove()
  const wrap = document.createElement('div')
  wrap.setAttribute('data-forge-overlay', '')
  wrap.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647'
  const b = ${JSON.stringify(box)}
  if (b) {
    const o = document.createElement('div')
    o.style.cssText = 'position:fixed;border:2px solid #0078D4;border-radius:3px;background:rgba(0,120,212,.10);left:' + (b.x - 3) + 'px;top:' + (b.y - 3) + 'px;width:' + (b.width + 6) + 'px;height:' + (b.height + 6) + 'px'
    wrap.append(o)
  }
  const p = document.createElement('div')
  p.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M4 2l16 9-7 2-3 7z" fill="#0078D4" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>'
  p.style.cssText = 'position:fixed;left:' + (${x} - 3) + 'px;top:' + (${y} - 2) + 'px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.4))'
  wrap.append(p)
  document.documentElement.append(wrap)
  setTimeout(() => wrap.remove(), 1600)
  return true
})()`

/** Focuses a numbered field, emptying it first if asked. */
export const focusField = (ref: number, clear: boolean): string => `(() => {
  const el = document.querySelector('[data-forge-ref="' + ${JSON.stringify(String(ref))} + '"]')
  if (!el) return false
  el.focus()
  if (${clear}) {
    if ('value' in el) {
      const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
      Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, '')
      el.dispatchEvent(new Event('input', { bubbles: true }))
    } else if (el.isContentEditable) el.textContent = ''
  }
  return true
})()`

/** The field's text now (to check typing worked); null for password fields. */
export const fieldValue = (ref: number): string => `(() => {
  const el = document.querySelector('[data-forge-ref="' + ${JSON.stringify(String(ref))} + '"]')
  if (!el) return null
  if (el.type === 'password') return null
  return 'value' in el ? String(el.value) : el.textContent
})()`

/** Sets a field's value the way frameworks notice (fallback when typing didn't land). */
export const setValue = (ref: number, text: string): string => `(() => {
  const el = document.querySelector('[data-forge-ref="' + ${JSON.stringify(String(ref))} + '"]')
  if (!el) return false
  const value = ${JSON.stringify(text)}
  if ('value' in el) {
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value)
  } else el.textContent = value
  el.dispatchEvent(new Event('input', { bubbles: true }))
  el.dispatchEvent(new Event('change', { bubbles: true }))
  return true
})()`

export const scroll = (to: 'up' | 'down' | 'top' | 'bottom'): string => `(() => {
  const to = ${JSON.stringify(to)}
  const h = innerHeight * 0.8
  if (to === 'top') scrollTo({ top: 0, behavior: 'instant' })
  else if (to === 'bottom') scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
  else scrollBy({ top: to === 'down' ? h : -h, behavior: 'instant' })
  return { scrollY: Math.round(scrollY), pageHeight: document.documentElement.scrollHeight }
})()`

/** Opens a page of the same site (never another site). */
export const navigate = (path: string): string => `(() => {
  const p = ${JSON.stringify(path)}
  if (p === 'back') history.back()
  else if (p === 'forward') history.forward()
  else if (p === 'reload') location.reload()
  else {
    const url = new URL(p, location.origin)
    if (url.origin !== location.origin) return 'other-site'
    location.assign(url.href)
  }
  return 'ok'
})()`

export const READY = `({ path: location.pathname + location.search + location.hash, title: document.title, ready: document.readyState })`

/** Notes whether a real click reaches the page, so Forge can tell if it landed. */
export const ARM_CLICK = `(() => {
  window.__forgeClicked = false
  addEventListener('click', () => { window.__forgeClicked = true }, { capture: true, once: true })
  return true
})()`

/** True if the page saw the click; otherwise clicks the element directly. */
export const confirmClick = (ref: number): string => `(() => {
  if (window.__forgeClicked) return 'mouse'
  const el = document.querySelector('[data-forge-ref="' + ${JSON.stringify(String(ref))} + '"]')
  if (!el) return 'gone'
  el.click()
  return 'direct'
})()`
