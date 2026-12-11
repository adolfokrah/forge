import { registry, type Component } from './component-model'

// The script frames load to draw components. No files here.

/**
 * The script frames load (components.js): defines a custom element per component that
 * draws its variant with its properties, in the page itself (so style.css applies), and
 * redraws every instance when the board says components changed.
 */
export function componentsScript(list: Component[]): string {
  const reg = JSON.stringify(registry(list)).replace(/</g, '\\u003c')
  return `(() => {
  const R = { defs: ${reg} }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  const draw = (el) => {
    const d = R.defs[el.localName.slice(2)]
    if (!d) return
    if (el.__content === undefined) el.__content = el.innerHTML
    const v = d.variants[el.getAttribute('variant')] !== undefined ? el.getAttribute('variant') : d.order[0]
    el.innerHTML = d.variants[v].replace(/\\{([a-z][a-z0-9_-]*)\\}/gi, (m, k) =>
      k === 'content' ? el.__content : esc(el.hasAttribute(k) ? el.getAttribute(k) : (d.defaults[k] ?? '')))
  }
  const styles = () => {
    let s = document.getElementById('forge-components')
    if (!s) { s = document.createElement('style'); s.id = 'forge-components'; (document.head || document.documentElement).appendChild(s) }
    s.textContent = 'c-' + Object.keys(R.defs).join(',c-') + '{display:contents}' + Object.values(R.defs).map((d) => d.css).join('\\n')
  }
  const define = (name) => {
    if (customElements.get('c-' + name)) return
    customElements.define('c-' + name, class extends HTMLElement {
      connectedCallback() { draw(this) }
      static get observedAttributes() { return ['variant', ...((R.defs[name] && R.defs[name].props) || [])] }
      attributeChangedCallback() { if (this.__content !== undefined) draw(this) }
    })
  }
  const all = () => [...document.querySelectorAll('*')].filter((el) => el.localName.startsWith('c-'))
  styles()
  Object.keys(R.defs).forEach(define)
  window.__forgeComponents = R
  addEventListener('message', async (e) => {
    if (e.source !== parent || !e.data || e.data.forge !== 'artifacts' || e.data.type !== 'components') return
    try {
      const res = await fetch(new URL('components.json?v=' + e.data.v, document.baseURI))
      R.defs = await res.json()
      styles()
      Object.keys(R.defs).forEach(define)
      all().forEach(draw)
    } catch {}
  })
})()`
}
