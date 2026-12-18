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

/**
 * The bar's page, in Forge's colours. A button press logs "forge-pick-bar:<button>",
 * which main reads from this page only; it has no other way out.
 * `window.setBar(text, count)` updates it.
 */
export function pickBarHtml(dark: boolean): string {
  const c = dark
    ? {
        bg: '#202020',
        fg: '#cccccc',
        muted: '#9d9d9d',
        line: '#2b2b2b',
        btn: '#313131',
        btnHover: '#3c3c3c'
      }
    : {
        bg: '#f8f8f8',
        fg: '#3b3b3b',
        muted: '#616161',
        line: '#e5e5e5',
        btn: '#e5e5e5',
        btnHover: '#cccccc'
      }
  return `<!doctype html><html><head><meta charset="utf-8"><style>
html,body{margin:0;background:transparent;overflow:hidden;font:13px system-ui,-apple-system,sans-serif}
.bar{position:absolute;left:4px;right:4px;top:4px;bottom:8px;display:flex;align-items:center;gap:8px;padding:0 8px;
  background:${c.bg};color:${c.fg};border:1px solid ${c.line};border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,.36)}
.count{flex:1;min-width:0;padding:0 4px;color:${c.muted};font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sep{width:1px;height:18px;background:${c.line}}
button{height:26px;padding:0 10px;border:0;border-radius:4px;font:inherit;cursor:pointer;background:${c.btn};color:${c.fg};white-space:nowrap}
button:hover:not(:disabled){background:${c.btnHover}}
button.primary{background:#2f71e3;color:#fff}
button.primary:hover:not(:disabled){background:#2862c8}
button:disabled{opacity:.5;cursor:default}
</style></head><body><div class="bar" role="toolbar" aria-label="Select parts of the page">
<span class="count" id="count">Click the parts you want to change</span><span class="sep"></span>
<button id="draw">Draw</button><button id="clear" disabled>Clear</button><button id="cancel">Cancel</button>
<button id="finish" class="primary" disabled>+ Attach to message</button></div>
<script>
for (const id of ['draw', 'clear', 'cancel', 'finish'])
  document.getElementById(id).onclick = () => console.log('forge-pick-bar:' + id)
window.setBar = (text, count) => {
  document.getElementById('count').textContent = text
  document.getElementById('clear').disabled = !count
  document.getElementById('finish').disabled = !count
}
</script></body></html>`
}
