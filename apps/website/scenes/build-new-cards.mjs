// Builds the feature-card scenes for the newer parts of Forge, in the app's current look
// (Antigravity colours, Google Sans): card-phone.html, card-desktop.html, card-motion.html,
// card-design.html.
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
  check: '<svg class="i" viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7"/></svg>',
  window:
    '<svg class="i" viewBox="0 0 16 16"><rect x="1.5" y="2.5" width="13" height="11" rx="1.5"/><path d="M1.5 5.5h13M3.5 4h.01M5 4h.01"/></svg>'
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
.handset { position: absolute; right: 140px; top: 70px; width: 300px; height: 626px; border-radius: 56px; padding: 4px;
  background: linear-gradient(135deg, #8d8a85 0%, #3d3b38 18%, #6f6c67 38%, #2b2a28 60%, #7c7974 82%, #44423f 100%);
  box-shadow: 0 0 0 1px #1a1a1a, inset 0 0 1px 1px rgb(255 255 255 / .25), 0 40px 90px rgb(0 0 0 / .7), 0 12px 30px rgb(0 0 0 / .5); }
.handset .btn-side { position: absolute; width: 4px; border-radius: 2px; background: linear-gradient(90deg, #2b2a28, #7a7773 60%, #3a3936); }
.handset .b-action { left: -3px; top: 112px; height: 30px; }
.handset .b-up { left: -3px; top: 168px; height: 56px; }
.handset .b-down { left: -3px; top: 236px; height: 56px; }
.handset .b-power { right: -3px; top: 190px; height: 88px; transform: scaleX(-1); }
.bezel { width: 100%; height: 100%; padding: 9px; border-radius: 52px; background: #050505; box-shadow: inset 0 0 0 1px #000; }
.screen { position: relative; width: 100%; height: 100%; border-radius: 44px; overflow: hidden; background: #f6f1ea; color: #1f1a16; font-family: -apple-system, 'SF Pro Text', 'Google Sans Flex', sans-serif; }
.screen::after { content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  background: linear-gradient(115deg, rgb(255 255 255 / .16) 0%, rgb(255 255 255 / .04) 28%, transparent 42%); }
.island { position: absolute; z-index: 3; top: 10px; left: 50%; width: 96px; height: 28px; margin-left: -48px; border-radius: 99px; background: #000; }
.island::after { content: ''; position: absolute; right: 10px; top: 9px; width: 10px; height: 10px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #2a3550, #0b0d14 60%); }
.status { position: absolute; z-index: 2; top: 0; left: 0; right: 0; height: 48px; display: flex; align-items: center; justify-content: space-between; padding: 4px 22px 0 32px; font-size: 14px; font-weight: 600; letter-spacing: -0.01em; }
.status .ind { display: flex; align-items: center; gap: 4px; }
.status .ind svg { height: 10px; width: auto; }
.status svg { display: block; }
.home-ind { position: absolute; z-index: 3; bottom: 7px; left: 50%; width: 110px; height: 4px; margin-left: -55px; border-radius: 4px; background: #1f1a16; }
.app-top { padding: 56px 20px 6px; }
.app-top small { color: #8a7f74; font-size: 12px; font-weight: 500; }
.app-top h4 { margin: 2px 0 0; font: 700 24px/1.15 -apple-system, 'SF Pro Display', sans-serif; letter-spacing: -0.025em; }
.week { display: flex; justify-content: space-between; margin: 12px 20px 4px; }
.week span { display: grid; place-items: center; width: 30px; height: 42px; border-radius: 10px; font-size: 10px; color: #8a7f74; gap: 1px; }
.week span b { font-size: 13px; color: #1f1a16; font-weight: 600; }
.week span.on { background: #1f1a16; color: #cfc6bc; }
.week span.on b { color: #fff; }
.streak { margin: 12px 20px; padding: 16px; border-radius: 20px; background: linear-gradient(140deg, #23a06a, #1a7a4f); color: #fff; box-shadow: 0 8px 20px rgb(31 138 91 / .3); }
.streak b { display: block; font-size: 32px; font-weight: 700; letter-spacing: -0.02em; }
.streak span { font-size: 12.5px; opacity: .88; }
.list-h { margin: 16px 20px 2px; font-size: 13px; font-weight: 600; color: #8a7f74; }
.item { display: flex; align-items: center; gap: 10px; margin: 8px 20px; padding: 12px 13px; border-radius: 14px; background: #fff; font-size: 14px; font-weight: 500; box-shadow: 0 1px 2px rgb(0 0 0 / .04); }
.item i { width: 20px; height: 20px; border-radius: 50%; border: 2px solid #1f8a5b; flex: none; }
.item.done i { background: #1f8a5b url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M5 10.5l3 3 7-7' stroke='white' stroke-width='2.4' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/14px no-repeat; }
.item.done { color: #8a7f74; }
.item em { margin-left: auto; font-style: normal; font-size: 12px; color: #a89d92; }
.bar { position: absolute; bottom: 0; left: 0; right: 0; display: flex; justify-content: space-around; padding: 10px 0 26px; border-top: 1px solid #e6ddd2; background: rgb(251 248 244 / .94); font-size: 10.5px; font-weight: 500; color: #a89d92; }
.bar span, .bar b { display: flex; flex-direction: column; align-items: center; gap: 3px; }
.bar b { color: #1f8a5b; font-weight: 600; }
.bar svg { width: 22px; height: 22px; }
.qrsolo { position: absolute; left: 110px; top: 130px; width: 340px; box-shadow: 0 30px 80px rgb(0 0 0 / .6); }
.appcard { position: absolute; left: 110px; top: 640px; width: 420px; box-shadow: 0 20px 50px rgb(0 0 0 / .55); }
</style></head><body>${START}
<div class="qrcard qrsolo">
    <span class="ready"><i></i>Your app is ready</span>
    <h3>Scan to open it on your phone</h3>
    <div class="code">${qr}</div>
    <div class="steps"><div><span>1</span>Install Expo Go</div><div><span>2</span>Scan the code with your camera</div><div><span>3</span>It updates as the AI works</div></div>
</div>
<div class="handset">
  <i class="btn-side b-action"></i><i class="btn-side b-up"></i><i class="btn-side b-down"></i><i class="btn-side b-power"></i>
  <div class="bezel"><div class="screen">
  <div class="island"></div>
  <div class="status"><span>9:41</span><span class="ind"><svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor"/><rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor"/><rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor"/><rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor"/></svg><svg width="16" height="12" viewBox="0 0 16 12"><path d="M8 11.5l2.3-2.6a3.3 3.3 0 0 0-4.6 0z" fill="currentColor"/><path d="M3.2 6.6a6.8 6.8 0 0 1 9.6 0l1.4-1.6a8.9 8.9 0 0 0-12.4 0z" fill="currentColor"/><path d="M.5 3.6a10.7 10.7 0 0 1 15 0L16 3 15 1.9a12.2 12.2 0 0 0-14 0L0 3z" fill="currentColor"/></svg><svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.8" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="20" height="9" rx="2.5" fill="currentColor"/><path d="M25 4.5v4a2 2 0 0 0 0-4z" fill="currentColor" opacity=".45"/></svg></span></div>
  <div class="app-top"><small>Tuesday, 16 December</small><h4>Good morning</h4></div>
  <div class="week"><span>M<b>12</b></span><span>T<b>13</b></span><span>W<b>14</b></span><span>T<b>15</b></span><span class="on">T<b>16</b></span><span>F<b>17</b></span><span>S<b>18</b></span></div>
  <div class="streak"><b>12 days</b><span>Your longest streak yet</span></div>
  <div class="list-h">Today</div>
  <div class="item done"><i></i>Morning run<em>7:10</em></div>
  <div class="item done"><i></i>Read 10 pages<em>8:30</em></div>
  <div class="item"><i></i>Call grandma<em>18:00</em></div>
  <div class="bar"><b><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16M9 15l2 2 4-4"/></svg>Today</b><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.6-3 2.9-4.6 5.5-4.6s4.9 1.6 5.5 4.6"/><circle cx="17" cy="9.5" r="2.5"/><path d="M16.5 14.6c2 .2 3.6 1.6 4 4.4"/></svg>Friends</span><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.4 7-5.4s6.2 1.8 7 5.4"/></svg>Profile</span></div>
  <div class="home-ind"></div>
  </div></div>
</div>
<div class="card appcard"><span class="ic">${icon.phone}</span><span><b>Your app</b><small>It updates by itself in Expo Go</small></span><span class="go">Open on your phone ›</span></div>
${END}`

/* ---------- Desktop app: the app in its own window, the [app] card, its installers ---------- */

const photos = [
  ['run-sunset.jpg', '2026-12-14 Evening run.jpg'],
  ['run-bridge.jpg', '2026-12-14 Bridge.jpg'],
  ['pair-red.jpg', '2026-12-12 Red pair.jpg'],
  ['model-orange.jpg', '2026-12-12 Studio 1.jpg'],
  ['pair-stripes.jpg', '2026-12-09 Stripes.jpg'],
  ['model-white.jpg', '2026-12-09 Studio 2.jpg']
]

const desktop = `${HEAD('Desktop app card')}
<style>
.win { position: absolute; left: 70px; top: 60px; width: 860px; height: 540px; border-radius: 12px; overflow: hidden;
  background: #f5f5f4; color: #1c1917; font-family: -apple-system, 'SF Pro Text', 'Google Sans Flex', sans-serif;
  box-shadow: 0 0 0 1px rgb(0 0 0 / .5), 0 40px 100px rgb(0 0 0 / .7); }
.win .title { display: flex; align-items: center; height: 40px; padding: 0 14px; background: #ecebea; border-bottom: 1px solid #dcdad7; font-size: 13px; font-weight: 600; color: #44403c; }
.win .lights { display: flex; gap: 8px; margin-right: auto; }
.win .lights i { width: 12px; height: 12px; border-radius: 50%; }
.win .title .name { position: absolute; left: 0; right: 0; text-align: center; pointer-events: none; }
.win .body { display: flex; height: calc(100% - 40px); }
.side { width: 190px; padding: 14px 10px; background: #efeeec; border-right: 1px solid #dcdad7; font-size: 13px; }
.side h5 { margin: 6px 8px 6px; font-size: 11px; font-weight: 600; color: #a8a29e; text-transform: uppercase; letter-spacing: .04em; }
.side div { display: flex; align-items: center; justify-content: space-between; padding: 6px 8px; border-radius: 7px; color: #44403c; }
.side div.on { background: #2f71e3; color: #fff; }
.side div em { font-style: normal; font-size: 12px; opacity: .6; }
.main { flex: 1; padding: 18px 20px; }
.main .head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.main h4 { margin: 0; font-size: 19px; font-weight: 700; letter-spacing: -0.01em; }
.main .head small { display: block; color: #78716c; font-size: 12.5px; font-weight: 450; }
.main .sort { height: 30px; padding: 0 14px; border-radius: 8px; background: #1c1917; color: #fff; font-size: 13px; font-weight: 600; display: inline-flex; align-items: center; }
.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.ph { border-radius: 9px; overflow: hidden; background: #fff; box-shadow: 0 1px 2px rgb(0 0 0 / .08); }
.ph img { display: block; width: 100%; height: 118px; object-fit: cover; }
.ph span { display: block; padding: 7px 9px; font-size: 11.5px; color: #57534e; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.drop { margin-top: 12px; padding: 10px; border: 1.5px dashed #c7c3be; border-radius: 9px; color: #78716c; font-size: 12.5px; text-align: center; }
.dcard { position: absolute; left: 70px; top: 640px; width: 430px; box-shadow: 0 20px 50px rgb(0 0 0 / .55); }
.builds { position: absolute; left: 540px; top: 640px; width: 390px; padding: 12px 14px; display: flex; flex-direction: column; align-items: stretch; gap: 9px; box-shadow: 0 20px 50px rgb(0 0 0 / .55); }
.builds small { color: var(--faint); font-size: 12.5px; }
.builds .row { display: flex; gap: 8px; }
.builds .row span { flex: 1; display: flex; flex-direction: column; gap: 1px; padding: 7px 10px; border-radius: 9px; background: var(--ink-3); font-size: 12.5px; color: var(--paper); }
.builds .row span em { font-style: normal; color: var(--faint); font-size: 11.5px; }
</style></head><body>${START}
<div class="win">
  <div class="title"><span class="lights"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i></span><span class="name">Photo Sorter</span></div>
  <div class="body">
    <div class="side">
      <h5>Sorted</h5>
      <div class="on">December 2026<em>124</em></div>
      <div>November 2026<em>318</em></div>
      <div>October 2026<em>96</em></div>
      <h5 style="margin-top:16px">Folders</h5>
      <div>Camera import</div>
      <div>Downloads</div>
    </div>
    <div class="main">
      <div class="head"><div><h4>December 2026</h4><small>Renamed by date and resized to 2048 px</small></div><span class="sort">Sort a folder…</span></div>
      <div class="grid">${photos
        .map(([img, name]) => `<div class="ph"><img src="${A}${img}"><span>${name}</span></div>`)
        .join('')}</div>
      <div class="drop">Drop a folder of photos here</div>
    </div>
  </div>
</div>
<div class="card dcard"><span class="ic">${icon.window}</span><span><b>Your app</b><small>Open in its own window</small></span><span class="go" style="white-space:nowrap">Show app ›</span></div>
<div class="card builds"><small>Installers to share</small><div class="row"><span>Mac<em>.dmg</em></span><span>Windows<em>.exe</em></span><span>Linux<em>.AppImage</em></span></div></div>
${END}`

/* ---------- Motion: a launch film in the player, and the video card in the chat ---------- */

const motion = `${HEAD('Motion card')}
<style>
.editor { left: 150px; top: 80px; width: 700px; height: 470px; background: none; border: 0; }
.stage { position: relative; margin: 20px auto 0; width: 640px; height: 360px; border-radius: 10px; overflow: hidden; background: url(${A}run-bridge.jpg) center/cover; }
.stage::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgb(0 0 0 / .72), rgb(0 0 0 / .1) 70%); }
.title { position: absolute; z-index: 1; left: 40px; bottom: 54px; }
.title small { display: block; color: #f4c95d; font: 600 12px 'Google Sans Flex'; letter-spacing: .3em; }
.title h2 { margin: 8px 0 0; font: 400 54px/0.95 'Google Sans Flex'; letter-spacing: -0.04em; }
.title p { margin: 12px 0 0; color: #e6e6e6; font-size: 15px; }
.controls { display: flex; align-items: center; gap: 12px; width: 640px; margin: 12px auto 0; color: var(--muted); font-size: 12.5px; }
.controls .pl { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; background: var(--paper); color: var(--ink); }
.scrub { flex: 1; height: 4px; border-radius: 4px; background: var(--ink-3); }
.scrub i { display: block; width: 42%; height: 100%; border-radius: 4px; background: var(--brand); }
.chatbit { left: 370px; top: 580px; width: 480px; padding: 16px; display: flex; flex-direction: column; gap: 12px; box-shadow: 0 20px 50px rgb(0 0 0 / .55); }
</style></head><body>${START}
<div class="piece editor">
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
.board { left: 40px; top: 60px; width: 920px; height: 560px; background: none; border: 0; overflow: visible; }
.opts { position: absolute; left: 40px; top: 50px; display: flex; gap: 26px; }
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
.buildbar { position: absolute; left: 326px; top: 430px; display: flex; align-items: center; gap: 10px; padding: 8px 10px 8px 14px; border: 1px solid var(--line-strong); border-radius: 12px; background: var(--ink-2); color: var(--muted); font-size: 13px; box-shadow: 0 16px 40px rgb(0 0 0 / .5); }
.dock { position: absolute; left: 50%; bottom: 18px; transform: translateX(-50%); display: flex; gap: 4px; padding: 6px; border: 1px solid var(--line-strong); border-radius: 12px; background: var(--ink-2); }
.dock span { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 8px; color: var(--faint); }
.dock span.on { background: var(--ink-3); color: var(--paper); }
.designcard { position: absolute; left: 500px; top: 660px; width: 450px; box-shadow: 0 20px 50px rgb(0 0 0 / .55); }
</style></head><body>${START}
<div class="piece board">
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
const shot = (file, [x, y, w, h], { left, top, scale = 1, fade = '', frame = false, radius }) => `
<div class="shot${frame ? ' framed' : ''}" data-fade="${fade}" style="left:${left}px;top:${top}px;${radius ? `border-radius:${radius}px;` : ''}width:${w}px;height:${h}px;transform:scale(${scale});background-image:url(${APP}${file});background-position:-${x}px -${y}px;background-size:${file === 'figma-picker.jpg' ? '760px 426px' : '1440px 1000px'}"></div>`

const SHOT_CSS = `<style>
.shot { position: absolute; transform-origin: 0 0; background-repeat: no-repeat; border-radius: 14px; }
.shot.framed { box-shadow: 0 0 0 1px var(--line-strong), 0 24px 60px rgb(0 0 0 / .55); }
.shot[data-fade~=bottom] { -webkit-mask-image: linear-gradient(#000 70%, transparent); }
.shot[data-fade~=sides] { -webkit-mask-image: linear-gradient(90deg, transparent, #000 3%, #000 97%, transparent); }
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
${shot('describe.jpg', [222, 130, 414, 866], { left: 310, top: 0, scale: 0.92, fade: 'sides', radius: 1 })}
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
${shot('visitors.jpg', [665, 99, 180, 99], { left: 63, top: 90, scale: 1.15, radius: 10 })}
${shot('visitors.jpg', [853, 99, 178, 99], { left: 279, top: 90, scale: 1.15, radius: 10 })}
${shot('visitors.jpg', [1041, 99, 180, 99], { left: 495, top: 90, scale: 1.15, radius: 10 })}
${shot('visitors.jpg', [1229, 99, 181, 99], { left: 712, top: 90, scale: 1.15, radius: 10 })}
${shot('visitors.jpg', [665, 577, 490, 286], { left: 63, top: 240, scale: 1.15, radius: 10 })}
${shot('visitors.jpg', [1163, 577, 247, 286], { left: 636, top: 240, scale: 1.15, radius: 10 })}
${END}`

for (const [name, html] of [
  ['describe', describe],
  ['figma', figma],
  ['publish', publish],
  ['visitors', visitors],
  ['phone', phone],
  ['desktop', desktop],
  ['motion', motion],
  ['design', design]
])
  writeFileSync(new URL(`card-${name}.html`, import.meta.url), html)
console.log('wrote the card-*.html scenes')
