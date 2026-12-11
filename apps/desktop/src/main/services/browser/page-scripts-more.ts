// More page scripts for the standard browser tools (select, wait, dialogs, uploads).
// Like page-scripts.ts: self-contained expressions, arguments embedded as JSON.

const byRef = (ref: number): string =>
  `document.querySelector('[data-forge-ref="' + ${JSON.stringify(String(ref))} + '"]')`

/** Picks options in a numbered <select> by their value or visible text; what got picked. */
export const selectOption = (ref: number, values: string[]): string => `(() => {
  const el = ${byRef(ref)}
  if (!el) return { error: 'gone' }
  if (el.tagName !== 'SELECT') return { error: 'not-select' }
  const want = ${JSON.stringify(values)}
  const hit = (o) => want.includes(o.value) || want.includes(o.text.trim())
  const picked = []
  if (el.multiple) {
    for (const o of el.options) {
      o.selected = hit(o)
      if (o.selected) picked.push(o.text.trim())
    }
  } else {
    // One choice: pick it by index (unselecting options one by one makes the browser
    // fall back to the first).
    const i = [...el.options].findIndex(hit)
    if (i >= 0) {
      el.selectedIndex = i
      picked.push(el.options[i].text.trim())
    }
  }
  el.dispatchEvent(new Event('input', { bubbles: true }))
  el.dispatchEvent(new Event('change', { bubbles: true }))
  return { picked, options: [...el.options].map((o) => o.text.trim()).slice(0, 40) }
})()`

/** Whether `text` is on the page now (its visible text). */
export const hasText = (text: string): string =>
  `(document.body ? (document.body.innerText ?? document.body.textContent ?? '') : '').includes(${JSON.stringify(text)})`

/** Whether a numbered element is a file field (for uploads). */
export const isFileInput = (ref: number): string => `(() => {
  const el = ${byRef(ref)}
  return !!el && el.tagName === 'INPUT' && el.type === 'file'
})()`

/** The expression that finds a numbered element (for the DevTools protocol). */
export const elementExpr = (ref: number): string => byRef(ref)

/**
 * Catches alert, confirm and prompt so they never freeze the page: each is noted for the
 * AI and answered by the current choice (accept unless told to dismiss). Safe to run again.
 */
export const DIALOG_GUARD = `(() => {
  if (window.__forgeDialogGuard) return true
  window.__forgeDialogGuard = true
  window.__forgeDialogs = []
  window.__forgeDialogChoice = { accept: true, promptText: '' }
  const note = (type, message) => window.__forgeDialogs.push({ type, message: String(message ?? '').slice(0, 300) })
  window.alert = (m) => { note('alert', m) }
  window.confirm = (m) => { note('confirm', m); return window.__forgeDialogChoice.accept }
  window.prompt = (m, d) => { note('prompt', m); return window.__forgeDialogChoice.accept ? (window.__forgeDialogChoice.promptText || d || '') : null }
  return true
})()`

/** The dialogs the page showed since the last check (and forgets them). */
export const TAKE_DIALOGS = `(() => {
  const list = window.__forgeDialogs || []
  window.__forgeDialogs = []
  return list
})()`

/** How the next dialogs are answered. */
export const dialogChoice = (accept: boolean, promptText: string): string => `(() => {
  window.__forgeDialogChoice = { accept: ${accept}, promptText: ${JSON.stringify(promptText)} }
  return true
})()`
