import type { Rect } from './rect'

// Select's floating bar over the live preview (pick-bar.ts shows it): a tiny page of
// its own, since nothing of Forge's own page can sit on top of the preview's view.
// Kept free of Electron so it's tested on its own (pick-bar-page.test.ts).

export type PickBarAction = 'draw' | 'clear' | 'cancel' | 'finish'
export const PICK_BAR_W = 520
export const PICK_BAR_H = 56

/** Where the bar goes: bottom centre of the preview's box, inside it. */
export function pickBarBounds(preview: Rect): Rect {
  const width = Math.min(PICK_BAR_W, Math.max(0, preview.width - 16))
  return {
    x: Math.round(preview.x + (preview.width - width) / 2),
    y: Math.round(preview.y + preview.height - PICK_BAR_H - 8),
    width,
    height: PICK_BAR_H
  }
}

/** The button a message from the bar's page names ("forge-pick-bar:finish"), or null. */
export function pickBarAction(message: string): PickBarAction | null {
  const m = /^forge-pick-bar:(draw|clear|cancel|finish)$/.exec(message)
  return m ? (m[1] as PickBarAction) : null
}

/** What the person did in the bar's note row. */
export interface PickNote {
  action: 'save' | 'cancel' | 'remove'
  text: string
}

/** The note answer a message from the bar's page carries ("forge-pick-bar:note-save:text"), or null. */
export function pickBarNote(message: string): PickNote | null {
  const m = /^forge-pick-bar:note-(save|cancel|remove)(?::([\s\S]*))?$/.exec(message)
  return m ? { action: m[1] as PickNote['action'], text: (m[2] ?? '').trim().slice(0, 1000) } : null
}

/** The name of the element a note is about, as the bar shows it: the page's word only when it looks like a tag. */
export function noteLabel(raw: unknown): string {
  return typeof raw === 'string' && /^[a-z][a-z0-9]{0,11}(\.[\w-]{1,30})?$/i.test(raw)
    ? raw
    : 'element'
}

/**
 * The bar's page, in Forge's colours. A button press logs "forge-pick-bar:<button>",
 * which main reads from this page only; it has no other way out.
 * `window.setBar(text, count)` updates it.
 */
export function pickBarHtml(dark: boolean): string {
  // The Design board's dock (TOOL_BAR, DOCK_BUTTON, FLOAT_ACTION), in theme.css's colours.
  const c = dark
    ? {
        bg: '#111114',
        line: '#1f1f24',
        hover: '#1f1f24',
        fg: '#ffffff',
        muted: '#bcbdc6',
        faint: '#888889',
        pill: '#1f1f24',
        pillHover: '#2a2a30',
        shade: '#000'
      }
    : {
        bg: '#f2f2f2',
        line: '#e3e3e3',
        hover: '#e2e2e6',
        fg: '#101010',
        muted: '#474747',
        faint: '#6e6e6e',
        pill: '#e2e2e6',
        pillHover: '#d6d6db',
        shade: 'rgba(0,0,0,.2)'
      }
  return `<!doctype html><html><head><meta charset="utf-8"><style>
html,body{margin:0;background:transparent;overflow:hidden;font:450 13.5px 'Google Sans Flex','Google Sans',system-ui,-apple-system,sans-serif}
.bar{position:absolute;left:4px;right:4px;top:2px;bottom:10px;display:flex;align-items:center;gap:2px;padding:4px;
  background:${c.bg};color:${c.fg};border:1px solid ${c.line};border-radius:12px;box-shadow:0 16px 40px -16px ${c.shade}}
.count{flex:1;min-width:0;padding:0 8px;color:${c.faint};font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sep{width:1px;height:18px;margin:0 4px;background:${c.line}}
button{height:32px;padding:0 10px;border:0;border-radius:8px;font:inherit;cursor:pointer;background:transparent;color:${c.muted};white-space:nowrap}
button:hover:not(:disabled){background:${c.hover};color:${c.fg}}
button.primary{margin-left:4px;background:${c.pill};color:${c.fg};font-weight:500}
button.primary:hover:not(:disabled){background:${c.pillHover}}
button:disabled{opacity:.45;cursor:default}
.note{display:none;flex:1;min-width:0;align-items:center;gap:2px}
.note input{flex:1;min-width:0;height:32px;box-sizing:border-box;padding:0 10px;margin-right:4px;background:transparent;color:${c.fg};border:1px solid ${c.line};border-radius:8px;font:inherit;outline:none}
.note input:focus{border-color:#2f71e3}
.note button.remove{color:#ff8a80}
.bar.noting .tools{display:none}.bar.noting .note{display:flex}
.tools{display:contents}
</style></head><body><div class="bar" role="toolbar" aria-label="Select parts of the page">
<div class="tools"><span class="count" id="count">Click anything on the page to add a note</span><span class="sep"></span>
<button id="draw">Draw</button><button id="clear" disabled>Clear</button><button id="cancel">Cancel</button>
<button id="finish" class="primary" disabled>Save</button></div>
<div class="note"><input id="noteText" maxlength="1000" autocomplete="off"><button id="noteRemove" class="remove">Remove</button><button id="noteCancel">Cancel</button><button id="noteSave" class="primary">Save</button></div></div>
<script>
for (const id of ['draw', 'clear', 'cancel', 'finish'])
  document.getElementById(id).onclick = () => console.log('forge-pick-bar:' + id)
const bar = document.querySelector('.bar'), input = document.getElementById('noteText')
const say = (a) => console.log('forge-pick-bar:note-' + a + (a === 'save' ? ':' + input.value : ''))
document.getElementById('noteSave').onclick = () => say('save')
document.getElementById('noteCancel').onclick = () => say('cancel')
document.getElementById('noteRemove').onclick = () => say('remove')
input.onkeydown = (e) => {
  if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); say('save') }
  else if (e.key === 'Escape') { e.preventDefault(); say('cancel') }
}
window.askNote = (label, text, canRemove) => {
  input.value = text
  input.placeholder = 'Note on ' + label + ': what should change?'
  document.getElementById('noteRemove').style.display = canRemove ? '' : 'none'
  bar.classList.add('noting')
  input.focus()
}
window.endNote = () => bar.classList.remove('noting')
window.setBar = (text, count) => {
  document.getElementById('count').textContent = text
  document.getElementById('clear').disabled = !count
  document.getElementById('finish').disabled = !count
}
</script></body></html>`
}
