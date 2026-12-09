"""Builds the feature-card scenes (card-*.html): single pieces of the Forge app
(the chat panel, the Publish popover, the chat box with the Figma picker, the
analytics widgets) floating on the card background, like onlook.com's cards.
They use the prototype's real styles. Run: python3 build-cards.py"""
import json, re
from pathlib import Path

here = Path(__file__).parent
proto = (here / '../../../prototype/index.html').read_text()
HEAD = proto[: proto.index('</head>')].replace('<head>', '<head>\n<base href="../../../prototype/">', 1)
HEAD = HEAD.replace('<html', '<html data-theme="dark"', 1)
A = '../apps/website/scenes/assets/'
_map = (here / 'world-map.ts').read_text()
LAND = json.loads(re.search(r'export const LAND = (".*?")\n', _map, re.S).group(1))
COUNTRIES = json.loads(re.search(r'export const COUNTRIES: Record<string, string> = (\{.*?\})\n', _map, re.S).group(1))

CSS = r"""
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&display=swap" rel="stylesheet">
<style>
html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; cursor: none; }
/* The card's own background, so the video blends into the card on the page. */
body { background: #0a0a0a; font: 13px var(--font-ui); color: var(--fg); }
.piece { position: absolute; background: var(--sidebar-bg, #181818); border: 1px solid #2b2b2b; border-radius: 10px; overflow: hidden; }
.pop, .pick-modal, .attach-menu { box-shadow: none !important; }
.scene-caret { display: inline-block; width: 1.5px; height: 1.1em; background: var(--fg-strong, #fff); vertical-align: -2px; animation: sc-blink 1s steps(1) infinite; }
@keyframes sc-blink { 50% { opacity: 0; } }
.scene-typed { min-height: 50px; padding: 10px 10px 2px; font-size: var(--fs); color: var(--fg-strong, #fff); white-space: pre-wrap; }
.scene-in { animation: sc-in .35s ease-out both; }
@keyframes sc-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
.press { transition: transform .12s; } .press.down { transform: scale(.92); }

.pop { position: absolute; z-index: 40; width: 420px; background: var(--widget-bg, #252526); border: 1px solid var(--border, #3c3c3c); border-radius: 6px; box-shadow: 0 12px 36px rgb(0 0 0 / .55); font: 13px var(--font-ui); color: var(--fg); }
.pop-head { display: flex; align-items: center; gap: 10px; padding: 14px 16px 6px; color: var(--fg-strong); font-size: 15px; font-weight: 600; }
.pop-body { padding: 8px 16px 14px; display: flex; flex-direction: column; gap: 10px; }
.pop-foot { display: flex; justify-content: flex-end; gap: 8px; padding: 10px 16px 14px; border-top: 1px solid var(--border, #3c3c3c); }
.addr { display: flex; align-items: center; height: 30px; padding: 0 10px; border: 1px solid var(--border, #3c3c3c); border-radius: 3px; background: var(--input-bg, #313131); font-family: var(--font-mono); font-size: 12px; }
.addr .m { color: var(--fg-muted, #9d9d9d); }
.bar { height: 3px; border-radius: 2px; background: #333; overflow: hidden; }
.bar i { display: block; height: 100%; width: 0; background: #0078d4; transition: width 2s ease-in-out; }
.live { display: flex; align-items: center; gap: 8px; color: var(--fg-strong); }
.live .ok { display: grid; place-items: center; width: 18px; height: 18px; border-radius: 50%; background: #2ea043; color: #fff; font-size: 12px; }
.live a { color: #3794ff; text-decoration: underline; text-underline-offset: 3px; }
.pick-modal { position: absolute; z-index: 40; width: 760px; background: var(--widget-bg, #252526); border: 1px solid var(--border, #3c3c3c); border-radius: 8px; box-shadow: 0 20px 60px rgb(0 0 0 / .6); font: 13px var(--font-ui); color: var(--fg); }
.pick-tabs { display: flex; gap: 22px; padding: 0 18px; border-bottom: 1px solid var(--border, #3c3c3c); }
.pick-tabs span { padding: 10px 0; color: var(--fg-muted); }
.pick-tabs span.on { color: var(--fg-strong); box-shadow: inset 0 -1px #0078d4; }
.pick-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; padding: 16px 18px; }
.shot { display: flex; flex-direction: column; gap: 6px; font-size: 12px; }
.shot .th { position: relative; aspect-ratio: 4 / 5; border-radius: 4px; overflow: hidden; outline: 2px solid transparent; outline-offset: 2px; transition: outline-color .25s; background: #f4efe8; }
.shot.on .th { outline-color: #0078d4; }
.shot .tick { position: absolute; top: 8px; right: 8px; width: 20px; height: 20px; border-radius: 50%; background: #0078d4; color: #fff; display: grid; place-items: center; font-size: 12px; transform: scale(0); transition: transform .25s cubic-bezier(.3,1.6,.5,1); }
.shot.on .tick { transform: scale(1); }
.th .mini { position: absolute; inset: 0; display: flex; flex-direction: column; }
.th .mini .nav { height: 8%; border-bottom: 1px solid #e3d9cd; display: grid; place-items: center; font: 500 6px "Cormorant Garamond", serif; letter-spacing: .25em; color: #1f1a16; }
.th .mini .img { flex: 1; background-size: cover; background-position: center; }
.th .mini .txt { height: 24%; padding: 6px; }
.th .mini .txt b { display: block; font: 400 10px "Cormorant Garamond", serif; color: #1f1a16; }
.th .mini .txt i { display: block; height: 3px; width: 70%; margin-top: 4px; background: #d9cdbf; }
.btn.dim { background: #3a3d41 !important; color: #8b8b8b !important; transition: background .3s, color .3s; }

</style>
"""

JS = r"""
<script>
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const $ = (s, r = document) => r.querySelector(s)
window.__scene = { done: false }
const ready = () => {
  const imgs = [...new Set([...document.querySelectorAll('[style*="background-image"]')].map((e) => getComputedStyle(e).backgroundImage.slice(5, -2)))]
  return Promise.all([document.fonts.ready, ...imgs.map((u) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = u }))]).then(() => { window.__scene.ready = true; return wait(400) })
}
const step = (icon, text, spin) => { const r = document.createElement('div'); r.className = 'tool-row scene-in'; r.innerHTML = `<i class="codicon ${spin ? 'codicon-loading codicon-modifier-spin' : icon}"></i><span class="step">${text}</span>`; return r }
const press = async (el) => { el.classList.add('press', 'down'); await wait(140); el.classList.remove('down') }
const type = async (el, text) => { for (let i = 1; i <= text.length; i++) { el.innerHTML = text.slice(0, i) + '<span class="scene-caret"></span>'; await wait(text[i - 1] === ' ' ? 46 : 28 + Math.random() * 24) } }
</script>
"""

COMPOSER = """<div class="prompt-box">
  <div class="ctx-chips" id="chips"></div>
  <div class="scene-typed" id="typed"><span class="scene-caret"></span></div>
  <div class="prompt-toolbar">
    <button class="icon-btn" id="attach" title="Attach"><i class="codicon codicon-add"></i></button>
    <button class="icon-btn"><i class="codicon codicon-inspect"></i></button>
    <span class="spacer"></span>
    <button class="select"><span class="dot" style="background:#D97757"></span> Opus <i class="codicon codicon-chevron-down" style="font-size:12px"></i></button>
    <button class="send-btn" id="send"><i class="codicon codicon-arrow-up"></i></button>
  </div>
</div>"""

YOU = '<div class="msg scene-in"><div class="msg-head"><span class="avatar user">AO</span>You</div><div class="msg-body"><div class="user-bubble">{}</div></div></div>'

SCENES = {}

# 1. Just the chat panel: a request with a screenshot, Forge's steps ticking in.
SCENES['describe'] = ("""
<aside class="chat piece" style="left:290px;top:95px;width:420px;height:480px;display:flex;flex-direction:column">
  <div class="pane-head"><span class="section-label title">Chat</span>
    <button class="icon-btn"><i class="codicon codicon-add"></i></button><button class="icon-btn"><i class="codicon codicon-history"></i></button></div>
  <div class="chat-scroll" id="scroll"></div>
  <div class="composer">""" + COMPOSER + """</div>
</aside>""", """
ready().then(async () => {
  await wait(600)
  const chip = document.createElement('span'); chip.className = 'ctx-chip scene-in'
  chip.innerHTML = `<span style="width:16px;height:16px;border-radius:3px;background:url(${'""" + A + """'}hero.jpg) center/cover;display:inline-block"></span>sale-banner.png`
  $('#chips').append(chip)
  await wait(450)
  const ask = 'Add a winter sale banner like this one, above the menu.'
  await type($('#typed'), ask)
  await wait(350); await press($('#send'))
  $('#typed').innerHTML = '<span class="scene-caret"></span>'; chip.remove()
  const scroll = $('#scroll')
  const you = document.createElement('div'); you.innerHTML = `""" + YOU.format('') + """`; const msg = you.firstChild
  msg.querySelector('.user-bubble').innerHTML = '<span class="ctx-chip" style="margin-bottom:6px">sale-banner.png</span><br>' + ask
  scroll.append(msg)
  const ai = document.createElement('div'); ai.className = 'msg scene-in'
  ai.innerHTML = '<div class="msg-head"><span class="avatar agent"><i class="codicon codicon-sparkle"></i></span>Claude Code</div><div class="msg-body"><div class="tool"></div><div class="thinking"><i class="codicon codicon-loading codicon-modifier-spin"></i><span class="shimmer">Looking at your screenshot…</span></div></div>'
  scroll.append(ai); scroll.scrollTo({ top: scroll.scrollHeight, behavior: 'smooth' })
  const tool = $('.tool', ai)
  await wait(800); tool.append(step('codicon-file-media', 'Looked at sale-banner.png'))
  await wait(600); const mk = step('', 'Adding the sale banner', true); tool.append(mk); $('.shimmer', ai).textContent = 'Matching your colours…'
  await wait(1200); mk.innerHTML = '<i class="codicon codicon-edit"></i><span class="step">Added the sale banner above the menu</span>'
  await wait(500); tool.append(step('codicon-device-mobile', 'Checked the phone layout'))
  await wait(500); $('.thinking', ai).remove()
  const p = document.createElement('p'); p.className = 'scene-in'; p.textContent = 'Done. The banner uses your clay brown and links to the sale.'; $('.msg-body', ai).append(p)
  scroll.scrollTo({ top: scroll.scrollHeight, behavior: 'smooth' })
  // A follow-up waiting in the chat box.
  const c2 = document.createElement('span'); c2.className = 'ctx-chip'; c2.innerHTML = '<i class="codicon codicon-device-mobile"></i>Phone'; $('#chips').append(c2)
  $('#typed').innerHTML = 'Make the banner stick to the top on phones<span class="scene-caret"></span>'
  await wait(800); window.__scene.done = true
})
""")

# 2. Just the chat box, big, with the + menu open (Figma design highlighted).
SCENES['figma'] = ("""
<div style="position:absolute;left:150px;top:50%;width:640px;transform:translateY(-2%)">
  <div class="piece attach-menu" style="position:absolute;left:0;bottom:calc(100% + 10px);width:350px;padding:6px">
    <div class="am-row"><i class="codicon codicon-file-media"></i><span>Image or PDF<small>Screenshots, sketches, mockups. You can also paste or drop them.</small></span></div>
    <div class="am-row"><i class="codicon codicon-globe"></i><span>Website link<small>Forge takes a screenshot to use as a reference.</small></span></div>
    <div class="am-row on"><i class="codicon codicon-symbol-color"></i><span>Figma design<small>Build screens from a Figma file.</small></span></div>
  </div>
  <div class="piece" style="position:relative;padding:14px;border-radius:12px">""" + COMPOSER.replace('id="attach"', 'id="attach" style="background:var(--hover,#2a2d2e);color:var(--fg-strong)"') + """</div>
</div>
<style>
.attach-menu { position: absolute; background: var(--widget-bg, #252526) !important; }
.am-row { display: flex; gap: 12px; align-items: flex-start; padding: 10px 12px; border-radius: 6px; color: var(--fg-strong); font-size: 14px; }
.am-row i { margin-top: 2px; font-size: 16px; color: var(--fg); }
.am-row small { display: block; margin-top: 2px; font-size: 12px; color: var(--fg-muted); }
.am-row.on { background: #04395e; outline: 1px solid #0078d4; }
.prompt-box { font-size: 15px; }
.scene-typed { min-height: 64px; font-size: 15px !important; }
</style>""", """
$('#typed').innerHTML = 'Build my Figma screens as real pages<span class="scene-caret"></span>'
ready().then(() => { window.__scene.done = true })
""")

# 3. Just the Publish button and its popover, big and centred, in the live state.
SCENES['publish'] = ("""
<div style="position:absolute;right:95px;top:50%;width:520px;transform:translateY(-50%)">
  <div style="display:flex;justify-content:flex-end;margin-bottom:10px">
    <button class="btn" style="height:32px;padding:0 14px;font-size:14px;gap:8px"><i class="codicon codicon-rocket"></i> Publish</button>
  </div>
  <div class="pop piece" style="position:relative;width:520px;font-size:14px">
    <div class="pop-head" style="font-size:17px;padding:18px 20px 8px"><i class="codicon codicon-globe"></i>Your site is live</div>
    <div class="pop-body" style="padding:8px 20px 18px;gap:14px">
      <span class="muted" style="font-size:13px">Anyone with the link can see it. Publish again whenever you change something.</span>
      <div class="addr" style="height:36px;font-size:13px"><span class="m">https://</span>maison-terre<span class="m">.forge-live.workers.dev</span></div>
      <div class="live"><span class="ok">✓</span>Published just now · 48 files</div>
    </div>
    <div class="pop-foot" style="padding:12px 20px 18px"><button class="btn secondary">Done</button><button class="btn"><i class="codicon codicon-link-external"></i> Open site</button></div>
  </div>
</div>""", """
ready().then(() => { window.__scene.done = true })
""")

# 4. The analytics widgets: numbers counting, the map filling in.
SCENES['visitors'] = ("""
<div style="position:absolute;left:70px;top:90px;width:860px;display:grid;grid-template-columns:repeat(4,1fr);gap:12px">
  <div class="kpi piece"><span><i class="dot"></i> Live now</span><b id="k-live">0</b></div>
  <div class="kpi piece"><span>Visitors</span><b id="k-vis">0</b></div>
  <div class="kpi piece"><span>Page views</span><b id="k-pv">0</b></div>
  <div class="kpi piece"><span>Countries</span><b id="k-c">0</b></div>
</div>
<div class="piece wd" style="left:70px;top:210px;width:560px;height:430px"><div class="wh">Where visitors come from <span class="muted">visitors by country</span></div>
  <svg viewBox="0 0 480 250" style="width:100%;display:block;margin-top:24px"><path d="__LAND__" fill="#2d2d30" stroke="#181818" stroke-width=".6"/>__COUNTRIES__</svg></div>
<div class="piece wd" style="left:646px;top:210px;width:284px;height:430px"><div class="wh">Top countries</div><div id="tops" style="display:flex;flex-direction:column;gap:6px;margin-top:14px"></div></div>
<style>
.kpi{position:relative;display:flex;flex-direction:column;gap:4px;padding:14px 16px}
.kpi span{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--fg-muted);display:flex;align-items:center;gap:6px}
.kpi b{font:600 28px var(--font-mono);color:var(--fg-strong)} .dot{width:7px;height:7px;border-radius:50%;background:#3fb950;box-shadow:0 0 0 3px rgb(63 185 80/.25);animation:sc-blink 1.3s infinite}
.wd{padding:14px 16px}.wh{font-weight:600;color:var(--fg-strong);font-size:12.5px}.wh .muted{font-weight:400;margin-left:6px}
.tr{position:relative;display:flex;justify-content:space-between;padding:6px 8px;font-size:12.5px}.tr i{position:absolute;left:0;top:2px;bottom:2px;width:0;background:rgb(55 148 255/.22);border-radius:2px;transition:width .6s}
.tr span,.tr b{position:relative}.tr b{font-family:var(--font-mono);font-weight:500;color:var(--fg-strong)}
</style>""", """
const rows = [['GH', 'Ghana', 512, '#3794ff'], ['NG', 'Nigeria', 284, '#2f7fd6'], ['GB', 'United Kingdom', 196, '#2a6db5'], ['US', 'United States', 141, '#275f9c'], ['DE', 'Germany', 88, '#255687'], ['KE', 'Kenya', 63, '#244e78']]
const count = async (id, to, ms) => { const el = $('#' + id); const t0 = performance.now(); while (true) { const k = Math.min(1, (performance.now() - t0) / ms); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))).toLocaleString('en'); if (k >= 1) break; await wait(30) } }
ready().then(async () => {
  await wait(500)
  count('k-vis', 1284, 2600); count('k-pv', 3912, 2600); count('k-live', 4, 800)
  for (const [k, name, n, col] of rows) {
    $('#c-' + k).style.fill = col
    const r = document.createElement('div'); r.className = 'tr scene-in'; r.innerHTML = `<i></i><span>${name}</span><b>${n}</b>`; $('#tops').append(r)
    await wait(30); r.firstChild.style.width = (n / 512 * 100) + '%'
    $('#k-c').textContent = String(rows.findIndex((x) => x[0] === k) + 9)
    await wait(420)
  }
  await wait(2600); window.__scene.done = true
})
""")

# How much to enlarge each piece in the card (pieces may run off an edge, like Onlook's).
SCALE = {'describe': (1.5, '50% 50%'), 'figma': (1.65, '0% 50%'), 'publish': (1.7, '100% 50%'), 'visitors': (1.5, '4% 8%')}

for name, (body, script) in SCENES.items():
    sc, origin = SCALE[name]
    body = f'<div style="position:absolute;inset:0;transform:scale({sc});transform-origin:{origin}">' + body + '</div>'
    body = body.replace('__LAND__', LAND).replace('__COUNTRIES__', ''.join(
        f'<path id="c-{k}" d="{d}" fill="#2d2d30" stroke="#181818" stroke-width=".6" style="transition:fill .6s"/>' for k, d in COUNTRIES.items()))
    html = HEAD + CSS + '</head>\n<body>\n' + body + JS + '<script>\n' + script + '\n</script>\n</body></html>'
    (here / f'card-{name}.html').write_text(html)
    print('wrote', f'card-{name}.html')
