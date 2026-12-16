// Builds the feature-card scenes for the newer parts of Forge, in the app's current look
// (Antigravity colours, Google Sans): card-phone.html, card-motion.html, card-design.html.
// Run: node build-new-cards.mjs, then render each with still.mjs (see README.md).
import { writeFileSync } from 'fs'
import { createRequire } from 'module'

const require = createRequire(import.meta.url)
const QRCode = require('../../desktop/node_modules/qrcode')

const FONTS = '../../desktop/node_modules/@fontsource-variable'
const A = 'assets/'

const HEAD = (title) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${title}</title>
<style>
@font-face { font-family: 'Google Sans Flex'; src: url('${FONTS}/google-sans-flex/files/google-sans-flex-latin-wght-normal.woff2') format('woff2'); font-weight: 100 1000; }
@font-face { font-family: 'Google Sans Code'; src: url('${FONTS}/google-sans-code/files/google-sans-code-latin-wght-normal.woff2') format('woff2'); font-weight: 300 800; }
:root { --ink: #070708; --ink-2: #111114; --ink-3: #1f1f24; --line: #1f1f24; --line-strong: #2a2a30;
  --paper: #fff; --muted: #bcbdc6; --faint: #888889; --dim: #5d5d63; --brand: #2f71e3; }
* { box-sizing: border-box; }
html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; }
/* The card's own background, so the still blends into the card on the page. */
body { background: #0a0a0a; color: var(--paper); font: 450 14px/1.45 'Google Sans Flex', system-ui, sans-serif; position: relative; }
.piece { position: absolute; background: var(--ink-2); border: 1px solid var(--line-strong); border-radius: 14px; overflow: hidden; }
.mono { font-family: 'Google Sans Code', ui-monospace, monospace; }
.you { align-self: flex-end; max-width: 78%; padding: 10px 14px; border-radius: 16px; background: var(--ink-3); color: var(--paper); }
.forge { color: var(--muted); }
.chat { display: flex; flex-direction: column; gap: 14px; padding: 22px; }
.card { display: flex; align-items: center; gap: 12px; padding: 11px 13px; border: 1px solid var(--line-strong); border-radius: 12px; background: var(--ink); }
.card .ic { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 9px; background: var(--ink-3); }
.card b { display: block; font-weight: 560; }
.card small { display: block; color: var(--faint); font-size: 12.5px; }
.card .go { margin-left: auto; color: var(--muted); font-size: 13px; }
.tabs { display: flex; align-items: center; gap: 2px; height: 42px; padding: 0 10px; border-bottom: 1px solid var(--line); }
.tab { display: flex; align-items: center; gap: 7px; height: 30px; padding: 0 12px; border-radius: 8px; color: var(--faint); font-size: 13px; }
.tab.on { background: var(--ink-3); color: var(--paper); }
.addr { display: flex; align-items: center; gap: 8px; height: 30px; margin: 8px 10px; padding: 0 10px; border: 1px solid var(--line); border-radius: 7px; background: var(--ink); color: var(--muted); font-size: 13px; }
.btn { display: inline-flex; align-items: center; height: 30px; padding: 0 12px; border-radius: 8px; background: var(--paper); color: var(--ink); font-weight: 560; font-size: 13px; }
svg.i { width: 16px; height: 16px; stroke: currentColor; fill: none; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
</style>`

// Laid out at the card's size (1000 x 800); still.mjs renders at twice that, so the scene is
// drawn twice as large.
const END = `</div><script>window.__scene = { done: true }</script></body></html>\n`
const START =
  '<div style="position:absolute;left:0;top:0;width:1000px;height:800px;transform:scale(2);transform-origin:0 0">'

const icon = {
  phone:
    '<svg class="i" viewBox="0 0 16 16"><rect x="4.5" y="1.5" width="7" height="13" rx="1.5"/><path d="M7 12.5h2"/></svg>',
  globe:
    '<svg class="i" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.5"/><path d="M1.5 8h13M8 1.5c2 2 2.6 4 2.6 6.5S10 12.5 8 14.5C6 12.5 5.4 10.5 5.4 8S6 3.5 8 1.5"/></svg>',
  film: '<svg class="i" viewBox="0 0 16 16"><rect x="1.5" y="3" width="13" height="10" rx="1.5"/><path d="M1.5 6h13M5 3v3M9 3v3M12.5 3v3"/></svg>',
  layout:
    '<svg class="i" viewBox="0 0 16 16"><rect x="1.5" y="2" width="13" height="12" rx="1.5"/><path d="M1.5 6h13M6 6v8"/></svg>',
  play: '<svg class="i" viewBox="0 0 16 16" style="fill:currentColor;stroke:none"><path d="M5 3.5v9l7-4.5z"/></svg>',
  check: '<svg class="i" viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7"/></svg>'
}

/* ---------- Mobile app: the [app] card in the chat, the QR page tab, the app on a phone ---------- */

const qr = await QRCode.toString('exp://192.168.1.24:8081', {
  type: 'svg',
  margin: 0,
  errorCorrectionLevel: 'M'
})

const phone = `${HEAD('Mobile app card')}
<style>
.qrpage { left: 60px; top: 70px; width: 560px; height: 660px; }
.qrbody { display: grid; place-items: center; height: calc(100% - 88px); background: var(--ink); }
.qrcard { width: 300px; display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 26px 22px; border: 1px solid #26262b; border-radius: 22px; background: #111114; text-align: center; }
.ready { display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 999px; background: #1c1c21; color: #a1a1aa; font-size: 12px; }
.ready i { width: 6px; height: 6px; border-radius: 50%; background: #22c55e; }
.qrcard h3 { margin: 0; font-size: 19px; font-weight: 500; letter-spacing: -0.01em; }
.code { width: 168px; height: 168px; padding: 11px; border-radius: 14px; background: #fff; }
.code svg { width: 100%; height: 100%; }
.steps { width: 100%; display: flex; flex-direction: column; gap: 8px; color: #a1a1aa; font-size: 12.5px; text-align: left; }
.steps span { display: inline-grid; place-items: center; width: 18px; height: 18px; margin-right: 8px; border-radius: 50%; background: #1c1c21; color: #fff; font-size: 11px; }
.handset { position: absolute; right: 70px; top: 120px; width: 270px; height: 560px; padding: 10px; border-radius: 44px; background: #000; box-shadow: 0 0 0 1px #2a2a30, 0 30px 80px rgb(0 0 0 / .6); }
.screen { position: relative; width: 100%; height: 100%; border-radius: 35px; overflow: hidden; background: #f6f1ea; color: #1f1a16; }
.notch { position: absolute; top: 9px; left: 50%; width: 84px; height: 24px; margin-left: -42px; border-radius: 99px; background: #000; }
.app-top { padding: 50px 18px 10px; }
.app-top small { color: #8a7f74; font-size: 11px; }
.app-top h4 { margin: 2px 0 0; font: 500 22px/1.15 'Google Sans Flex', sans-serif; letter-spacing: -0.02em; }
.streak { margin: 10px 18px; padding: 14px; border-radius: 18px; background: #1f8a5b; color: #fff; }
.streak b { display: block; font-size: 30px; font-weight: 600; }
.streak span { font-size: 12px; opacity: .85; }
.item { display: flex; align-items: center; gap: 10px; margin: 8px 18px; padding: 11px 12px; border-radius: 14px; background: #fff; font-size: 13px; }
.item i { width: 18px; height: 18px; border-radius: 50%; border: 2px solid #1f8a5b; }
.item.done i { background: #1f8a5b; }
.bar { position: absolute; bottom: 0; left: 0; right: 0; display: flex; justify-content: space-around; padding: 12px 0 18px; border-top: 1px solid #e6ddd2; background: #fbf8f4; font-size: 10px; color: #8a7f74; }
.bar b { color: #1f8a5b; font-weight: 600; }
.appcard { position: absolute; left: 300px; top: 690px; width: 420px; box-shadow: 0 20px 50px rgb(0 0 0 / .55); }
</style></head><body>${START}
<div class="piece qrpage">
  <div class="tabs"><div class="tab">${icon.layout} Design</div><div class="tab">${icon.film} Motion</div><div class="tab on">${icon.globe} Open on your phone</div></div>
  <div class="addr">${icon.globe}<span class="mono" style="font-size:12.5px">http://127.0.0.1:57421/pip</span></div>
  <div class="qrbody"><div class="qrcard">
    <span class="ready"><i></i>Your app is ready</span>
    <h3>Scan to open it on your phone</h3>
    <div class="code">${qr}</div>
    <div class="steps"><div><span>1</span>Install Expo Go</div><div><span>2</span>Scan the code with your camera</div><div><span>3</span>It updates as the AI works</div></div>
  </div></div>
</div>
<div class="handset"><div class="screen">
  <div class="notch"></div>
  <div class="app-top"><small>Tuesday</small><h4>Good morning, Ama</h4></div>
  <div class="streak"><b>12 days</b><span>Your longest streak yet</span></div>
  <div class="item done"><i></i>Morning run</div>
  <div class="item done"><i></i>Read 10 pages</div>
  <div class="item"><i></i>Call grandma</div>
  <div class="bar"><b>Today</b><span>Friends</span><span>Profile</span></div>
</div></div>
<div class="card appcard"><span class="ic">${icon.phone}</span><span><b>Your app</b><small>It updates by itself in Expo Go</small></span><span class="go">Open on your phone ›</span></div>
${END}`

/* ---------- Motion: a launch film in the player, and the video card in the chat ---------- */

const motion = `${HEAD('Motion card')}
<style>
.editor { left: 60px; top: 60px; width: 880px; height: 600px; }
.stage { position: relative; margin: 14px auto 0; width: 640px; height: 360px; border-radius: 10px; overflow: hidden; background: url(${A}run-bridge.jpg) center/cover; }
.stage::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgb(0 0 0 / .72), rgb(0 0 0 / .1) 70%); }
.title { position: absolute; z-index: 1; left: 40px; bottom: 54px; }
.title small { display: block; color: #f4c95d; font: 600 12px 'Google Sans Flex'; letter-spacing: .3em; }
.title h2 { margin: 8px 0 0; font: 400 54px/0.95 'Google Sans Flex'; letter-spacing: -0.04em; }
.title p { margin: 12px 0 0; color: #e6e6e6; font-size: 15px; }
.controls { display: flex; align-items: center; gap: 12px; width: 640px; margin: 12px auto 0; color: var(--muted); font-size: 12.5px; }
.controls .pl { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; background: var(--paper); color: var(--ink); }
.scrub { flex: 1; height: 4px; border-radius: 4px; background: var(--ink-3); }
.scrub i { display: block; width: 42%; height: 100%; border-radius: 4px; background: var(--brand); }
.chatbit { left: 440px; top: 610px; width: 480px; padding: 16px; display: flex; flex-direction: column; gap: 12px; box-shadow: 0 20px 50px rgb(0 0 0 / .55); }
</style></head><body>${START}
<div class="piece editor">
  <div class="tabs"><div class="tab">${icon.globe} Strada</div><div class="tab">${icon.layout} Design</div><div class="tab on">${icon.film} Motion</div><span style="flex:1"></span><span class="btn">Export</span></div>
  <div class="stage"><div class="title"><small>STRADA AIR</small><h2>Run further.</h2><p>The lightest shoe we've ever made.</p></div></div>
  <div class="controls"><span class="pl">${icon.play}</span><span class="mono">0:08 / 0:20</span><span class="scrub"><i></i></span></div>
</div>
<div class="piece chatbit">
  <div class="you" style="max-width:100%">Make a 20-second launch film for the new Strada Air</div>
  <div class="card"><span class="ic">${icon.film}</span><span><b>Strada Air launch</b><small>Video · 20 seconds</small></span><span class="go">Open in Motion ›</span></div>
</div>
${END}`

/* ---------- Design: three sketched options on the board, one picked ---------- */

const frame = (img, head, sub, layout) => `
<div class="frame ${layout}">
  <div class="fnav"><b>STRADA</b><span>Shop</span><span>Stories</span></div>
  <div class="fbody"><div class="fimg" style="background-image:url(${A}${img})"></div><div class="ftxt"><h5>${head}</h5><p>${sub}</p><i></i></div></div>
</div>`

const design = `${HEAD('Design card')}
<style>
.board { left: 40px; top: 70px; width: 920px; height: 600px; background: var(--ink) radial-gradient(#1c1c21 1px, transparent 1px) 0 0/18px 18px; }
.opts { position: absolute; left: 40px; top: 90px; display: flex; gap: 26px; }
.opt { width: 260px; }
.opt .lbl { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; color: var(--muted); font-size: 12.5px; }
.frame { height: 330px; border-radius: 8px; overflow: hidden; background: #f6f1ea; color: #1f1a16; outline: 2px solid transparent; outline-offset: 4px; }
.opt.on .frame { outline-color: var(--brand); }
.fnav { display: flex; gap: 12px; align-items: center; padding: 10px 12px; font-size: 9px; color: #5d544b; border-bottom: 1px solid #e3d9cd; }
.fnav b { margin-right: auto; color: #1f1a16; letter-spacing: .2em; }
.fbody { display: flex; flex-direction: column; height: calc(100% - 33px); }
.fimg { flex: 1; background: center/cover; }
.ftxt { padding: 14px; }
.ftxt h5 { margin: 0; font: 500 19px/1.1 'Google Sans Flex'; letter-spacing: -0.02em; }
.ftxt p { margin: 6px 0 0; font-size: 10.5px; color: #6b6158; }
.ftxt i { display: block; width: 74px; height: 22px; margin-top: 10px; border-radius: 99px; background: #1f1a16; }
.split .fbody { flex-direction: row; }
.split .fimg { order: 2; }
.split .ftxt { width: 52%; align-self: center; }
.over .fbody { position: relative; }
.over .ftxt { position: absolute; left: 0; right: 0; bottom: 0; color: #fff; background: linear-gradient(transparent, rgb(0 0 0 / .65)); }
.over .ftxt p { color: #eee; } .over .ftxt i { background: #fff; }
.buildbar { position: absolute; left: 326px; top: 470px; display: flex; align-items: center; gap: 10px; padding: 8px 10px 8px 14px; border: 1px solid var(--line-strong); border-radius: 12px; background: var(--ink-2); color: var(--muted); font-size: 13px; box-shadow: 0 16px 40px rgb(0 0 0 / .5); }
.dock { position: absolute; left: 50%; bottom: 18px; transform: translateX(-50%); display: flex; gap: 4px; padding: 6px; border: 1px solid var(--line-strong); border-radius: 12px; background: var(--ink-2); }
.dock span { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 8px; color: var(--faint); }
.dock span.on { background: var(--ink-3); color: var(--paper); }
.designcard { position: absolute; left: 500px; top: 700px; width: 450px; box-shadow: 0 20px 50px rgb(0 0 0 / .55); }
</style></head><body>${START}
<div class="piece board">
  <div class="tabs" style="background:var(--ink-2)"><div class="tab">${icon.globe} Strada</div><div class="tab on">${icon.layout} Design</div><div class="tab">${icon.film} Motion</div></div>
  <div class="opts">
    <div class="opt"><div class="lbl"><span>Hero · Centered</span></div>${frame('pair-red.jpg', 'Made for the long way home', 'Light, fast, and built to last.', 'stack')}</div>
    <div class="opt on"><div class="lbl"><span style="color:var(--paper)">Hero · Split</span><span style="color:var(--brand)">Picked</span></div>${frame('model-orange.jpg', 'Run further.', 'The lightest Strada yet.', 'split')}</div>
    <div class="opt"><div class="lbl"><span>Hero · Full photo</span></div>${frame('run-bridge.jpg', 'Every road, yours', 'New colours for spring.', 'over')}</div>
  </div>
  <div class="buildbar">${icon.check} Hero · Split <span class="btn">Build this</span></div>
  <div class="dock"><span class="on">${icon.layout}</span><span>${icon.globe}</span><span>${icon.film}</span><span>${icon.phone}</span></div>
</div>
<div class="card designcard"><span class="ic">${icon.layout}</span><span><b>Three hero layouts</b><small>Design · on the board</small></span><span class="go">Open in Design ›</span></div>
${END}`

/* ---------- Describe, Figma, Publish, Visitors: pieces of the real app ---------- */

// Screens of the real app (assets/app/*.jpg), taken from Forge's end-to-end build with the
// Strada shop's data, at 2x for a 1440 x 1000 window. `shot` shows one part of a screen as
// a piece, by its box in the window's own pixels.
const APP = `${A}app/`
const shot = (file, [x, y, w, h], { left, top, scale = 1, fade = '', frame = true }) => `
<div class="shot${frame ? ' framed' : ''}" data-fade="${fade}" style="left:${left}px;top:${top}px;width:${w}px;height:${h}px;transform:scale(${scale});background-image:url(${APP}${file});background-position:-${x}px -${y}px;background-size:${file === 'figma-picker.jpg' ? '760px 426px' : '1440px 1000px'}"></div>`

const SHOT_CSS = `<style>
.shot { position: absolute; transform-origin: 0 0; background-repeat: no-repeat; border-radius: 14px; }
.shot.framed { box-shadow: 0 0 0 1px var(--line-strong), 0 24px 60px rgb(0 0 0 / .55); }
.shot[data-fade~=bottom] { -webkit-mask-image: linear-gradient(#000 70%, transparent); }
.shot[data-fade~=right] { -webkit-mask-image: linear-gradient(90deg, #000 70%, transparent); }
.site { position: absolute; display: flex; flex-direction: column; }
.site .page { flex: 1; background: left top / cover no-repeat; }
</style>`

/** A browser tab of Forge's showing the Strada shop at its local address. */
const site = (img, { left, top, width, height, url = 'http://localhost:5173/', fade = '' }) => `
<div class="piece site" data-fade="${fade}" style="left:${left}px;top:${top}px;width:${width}px;height:${height}px;${fade ? '-webkit-mask-image:linear-gradient(90deg,#000 72%,transparent)' : ''}">
  <div class="tabs"><div class="tab on">${icon.globe} Strada</div><div class="tab">${icon.layout} Design</div><div class="tab">${icon.film} Motion</div></div>
  <div class="addr">${icon.globe}<span class="mono" style="font-size:12.5px">${url}</span></div>
  <div class="page" style="background-image:url(${APP}${img})"></div>
</div>`

const describe = `${HEAD('Describe card')}${SHOT_CSS}</head><body>${START}
${site('strada-sale.jpg', { left: 430, top: 90, width: 620, height: 560, fade: 'right' })}
${shot('describe.jpg', [216, 76, 425, 920], { left: 60, top: 34, scale: 0.79 })}
${END}`

const figma = `${HEAD('Figma card')}${SHOT_CSS}</head><body>${START}
${shot('describe.jpg', [229, 900, 401, 89], { left: 60, top: 580, scale: 1.3 })}
${shot('figma-picker.jpg', [0, 0, 760, 426], { left: 40, top: 70, scale: 1.2, frame: false })}
${END}`

const publish = `${HEAD('Publish card')}${SHOT_CSS}</head><body>${START}
${site('strada-home.jpg', { left: 40, top: 140, width: 700, height: 560, url: 'https://strada.forge-app.site' })}
${shot('publish.jpg', [1326, 4, 108, 34], { left: 822, top: 60, scale: 1.3, frame: false })}
${shot('publish.jpg', [1110, 44, 322, 384], { left: 530, top: 118, scale: 1.3, frame: false })}
${END}`

const visitors = `${HEAD('Visitors card')}${SHOT_CSS}</head><body>${START}
${shot('visitors.jpg', [652, 43, 760, 160], { left: 63, top: 70, scale: 1.15 })}
${shot('visitors.jpg', [652, 578, 760, 292], { left: 63, top: 290, scale: 1.15 })}
${END}`

for (const [name, html] of [
  ['describe', describe],
  ['figma', figma],
  ['publish', publish],
  ['visitors', visitors],
  ['phone', phone],
  ['motion', motion],
  ['design', design]
])
  writeFileSync(new URL(`card-${name}.html`, import.meta.url), html)
console.log('wrote the card-*.html scenes')
