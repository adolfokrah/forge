"""Builds hero.html: the Forge prototype's workspace with a running and sneaker shop (Strada) in the
preview. Someone picks the shop's hero and asks Forge to explore other layouts; three
frames are sketched on the Artifacts board, they pick one, retype its headline, send
that change, then build it, and the new hero is live in the preview.
Run: python3 build-hero.py"""
import json
from pathlib import Path

here = Path(__file__).parent
src = (here / '../../../prototype/index.html').read_text()
# Load the prototype's own files (logo, icons) from its folder; our photos by path from there.
src = src.replace('<head>', '<head>\n<base href="../../../prototype/">', 1)
A = '../apps/website/scenes/assets/'

NAV = """<div class="hd-note">Free next-day delivery on orders over €100</div>
  <nav class="hd-nav">
    <span class="hd-links"><span>Shop all</span><span>Running</span><span>Lifestyle</span><span>New in</span></span>
    <span class="hd-logo">Strada</span>
    <span class="hd-icons"><span>Search</span><span>Account</span><span class="hd-bag">Bag 2</span></span>
  </nav>"""

HEADLINE = 'Run the<br><em>long way round.</em>'
# The person retypes the headline in the frame before it's built.
NEW_HEADLINE = 'Go further.<br><em>Look sharper.</em>'

# The shop's hero as it is: one big rounded photo, the line over it, a small promo card.
HERO_NOW = f"""<section class="hd-hero">
    <div class="hd-hero-photo kb" style="background-image:url({A}run-bridge.jpg)"></div>
    <div class="hd-hero-copy">
      <h1>Redefining footwear<br>for everyday miles.</h1>
      <p>Light, springy, made to be worn every day.</p>
      <span class="hd-btn">Shop now</span>
    </div>
    <div class="hd-promo"><div style="background-image:url({A}model-orange.jpg)"></div><span><small>Summer drop</small>The Strada 02 collection<b>Explore collection →</b></span></div>
  </section>"""

# 1: giant condensed type around a pair of shoes on black.
HERO_A = f"""<section class="hv hv-a">
    <div class="hv-a-type"><span>RUN</span><span class="o">THE</span><span>CITY</span></div>
    <div class="hv-a-shoe" style="background-image:url({A}pair-dark.jpg)"></div>
    <div class="hv-a-side"><p>Built for every pace, every street, every early start.</p><div class="hv-chips"><i>Comfort</i><i class="on">Speed</i><i>Grip</i></div></div>
    <div class="hv-a-drop"><b>Flash drop −25%</b><span>Strada 02, this week only</span></div>
  </section>"""

# 2: the one that's chosen. A giant headline, a floating pair over a grey panel, a
# scrolling band. The person retypes the headline before it's built.
B_HEAD = 'STEP INTO MORE'
B_NEW = 'SHOW YOUR FLEX'
_band = ''.join(f'<span>{B_HEAD} ···</span>' for _ in range(6))
HERO_B = f"""<section class="hv hv-b">
    <h1>{B_HEAD}</h1>
    <div class="hv-b-panel">
      <i class="hv-b-dot d1"></i><i class="hv-b-dot d2"></i><i class="hv-b-dot d3"></i><i class="hv-b-dot d4"></i>
      <div class="hv-b-shoe"><img src="{A}sneaker-flex.png" alt=""></div>
      <div class="hv-b-side"><span>Trending</span><span>Brands</span><span>New sellers</span></div>
      <p class="hv-b-copy">Express yourself through every pair. Fresh drops every Friday, made to be seen.</p>
      <div class="hv-b-buy"><div><b>Strada High</b><span>White leather</span></div><i>€129</i><em>+</em></div>
    </div>
    <div class="hv-b-band"><div class="hv-b-run">{_band}{_band}</div></div>
  </section>"""

# 3: a bento of product, people and big type.
HERO_C = f"""<section class="hv hv-c">
    <h1 class="hv-c-big">RUN THE LONG WAY</h1>
    <div class="hv-c-grid">
      <div class="hv-c-a"><small>From 2026</small><div class="hv-c-bars"></div><p>Foam that gives back, a knit that breathes, a sole that grips wet streets.</p></div>
      <div class="hv-c-b" style="background-image:url({A}pair-stripes.jpg)"><i>Comfort</i><i class="r">Style</i></div>
      <div class="hv-c-c" style="background-image:url({A}model-white.jpg)"></div>
      <div class="hv-c-d"><b>€149</b><span>Strada Court</span></div>
    </div>
  </section>"""

def card(img, name, sub, price, tag='New arrival'):
    return f'''<div class="hd-card"><div class="hd-ph" style="background-image:url({A}{img}.jpg)"><span class="hd-tag">{tag}</span><span class="hd-heart">♡</span></div><div class="hd-card-row"><b>{name}</b><i>{price}</i></div><span>{sub}</span></div>'''

CATS = f"""<section class="hd-best">
    <div class="hd-best-head"><h2>The perfect pair for every day</h2><span class="hd-more">View all</span></div>
    <div class="hd-grid">
      {card('model-grey', 'Strada Court – Everyday', '3 colours', '€149')}
      {card('model-stool', 'Strada 02 – Road', '4 colours', '€179')}
      {card('model-orange', 'Strada Low – Canvas', '2 colours', '€99')}
      {card('pair-red', 'Strada Pace – Light', '3 colours', '€169')}
    </div>
  </section>"""

STORE = f'<div class="hd">{NAV}<div id="hd-hero-slot">{HERO_NOW}</div>{CATS}</div>'
HERO_BUILT = HERO_B.replace(B_HEAD, B_NEW)
# Each frame on the board is a page: the shop's header and one hero layout.
FRAMES = [
    {'id': 'a', 'name': 'Hero · Giant type', 'html': f'<div class="hd">{NAV}{HERO_A}</div>'},
    {'id': 'b', 'name': 'Hero · Big flex', 'html': f'<div class="hd">{NAV}{HERO_B}</div>'},
    {'id': 'c', 'name': 'Hero · Bento', 'html': f'<div class="hd">{NAV}{HERO_C}</div>'},
]

SCENE = r'''
<!-- ===== Hero scene (recorded to video by record.mjs) ===== -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Anton&family=Big+Shoulders+Text:wght@600;700&display=swap" rel="stylesheet">
<style>
.proto-nav, .modal-overlay:not(#m-site) { display: none !important; }
#m-site .modal { animation: sc-in .3s ease-out both; }
#m-site .muted[style*='placeholders'] { display: none; }
* { cursor: none !important; }
.scene-caret { display: inline-block; width: 1.5px; height: 1.1em; background: var(--fg-strong, #fff); vertical-align: -2px; animation: sc-blink 1s steps(1) infinite; }
@keyframes sc-blink { 50% { opacity: 0; } }
.scene-typed { min-height: 56px; padding: 10px 10px 2px; font-size: var(--fs); color: var(--fg-strong, #fff); white-space: pre-wrap; }
.scene-in { animation: sc-in .35s ease-out both; }
@keyframes sc-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }

/* Strada: a running and sneaker shop. Archivo for text and headlines, Anton for big
   condensed type, Big Shoulders for small uppercase labels. */
#stage .site-frame { background: #fff; }
.hd { --ink: #0d0d0d; --soft: #6c6c6c; --line: #ececec; --grey: #f1f1ef; --acid: #f2f58c; --lime: #e7ecaa; font-family: Archivo, system-ui, sans-serif; color: var(--ink); background: #fff; width: 100%; }
.hd h1, .hd h2 { margin: 0; font-weight: 600; letter-spacing: -.035em; line-height: .98; }
.hd h1 em, .hd h2 em { font-style: normal; }
.kb { animation: hd-kb 16s ease-in-out infinite alternate; }
@keyframes hd-kb { from { transform: scale(1.01); } to { transform: scale(1.08); } }
.hd-note { background: var(--ink); color: #fff; text-align: center; font-size: 11px; padding: 7px; letter-spacing: .02em; }
.hd-nav { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; height: 58px; padding: 0 28px; font-size: 12px; font-weight: 500; text-transform: uppercase; letter-spacing: .02em; }
.hd-links, .hd-icons { display: flex; gap: 24px; align-items: center; }
.hd-icons { justify-content: flex-end; }
.hd-logo { font-size: 24px; font-weight: 700; letter-spacing: -.04em; text-transform: none; }
.hd-bag { background: var(--ink); color: #fff; padding: 7px 12px; border-radius: 999px; }
.hd-btn { display: inline-block; background: var(--ink); color: #fff; padding: 14px 30px; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: .04em; width: max-content; }
/* The hero as it is */
.hd-hero { position: relative; margin: 0 28px; height: 560px; border-radius: 18px; overflow: hidden; }
.hd-hero-photo { position: absolute; inset: 0; background-size: cover; background-position: center 45%; }
.hd-hero::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, rgb(0 0 0 / .45), transparent 55%); }
.hd-hero-copy { position: absolute; z-index: 1; left: 36px; bottom: 36px; color: #fff; display: flex; flex-direction: column; gap: 14px; }
.hd-hero h1 { font-size: 64px; }
.hd-hero p { margin: 0 0 8px; font-size: 14px; opacity: .85; }
.hd-promo { position: absolute; z-index: 1; right: 24px; bottom: 24px; display: flex; gap: 14px; align-items: center; background: #fff; padding: 10px 18px 10px 10px; font-size: 13px; }
.hd-promo div { width: 76px; height: 76px; background-size: cover; background-position: center 20%; }
.hd-promo span { display: flex; flex-direction: column; gap: 3px; font-weight: 600; text-transform: uppercase; font-size: 12px; }
.hd-promo small { color: var(--soft); font-weight: 500; }
.hd-promo b { margin-top: 6px; }
/* Products */
.hd-best { padding: 40px 28px 56px; }
.hd-best-head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 18px; }
.hd-best h2 { font-size: 26px; font-weight: 500; letter-spacing: -.02em; }
.hd-more { font-size: 12px; font-weight: 600; text-transform: uppercase; border-bottom: 1.5px solid; }
.hd-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
.hd-card { display: flex; flex-direction: column; gap: 3px; font-size: 13px; }
.hd-ph { position: relative; aspect-ratio: 3 / 4; background-size: cover; background-position: center; background-color: var(--grey); margin-bottom: 8px; }
.hd-tag { position: absolute; left: 10px; top: 10px; background: #fff; padding: 4px 8px; font-size: 10px; font-weight: 600; text-transform: uppercase; }
.hd-heart { position: absolute; right: 12px; top: 8px; font-size: 18px; }
.hd-card-row { display: flex; justify-content: space-between; }
.hd-card b { font-weight: 500; } .hd-card i { font-style: normal; font-weight: 600; }
.hd-card > span { color: var(--soft); font-size: 12px; }
.hv [style*="background-image"] { background-size: cover; background-position: center; }
/* 1: giant type */
.hv-a { position: relative; height: 640px; background: #0b0b0b; color: #fff; overflow: hidden; }
.hv-a-type { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; padding-left: 40px; font-family: Anton, Impact, sans-serif; font-size: 190px; line-height: .86; letter-spacing: -.01em; }
.hv-a-type .o { color: transparent; -webkit-text-stroke: 2px #fff; }
.hv-a-shoe { position: absolute; left: 38%; top: 60px; width: 520px; height: 520px; background-size: cover; background-position: center; mix-blend-mode: screen; transform: rotate(-8deg); }
.hv-a-side { position: absolute; right: 40px; top: 60px; width: 260px; display: flex; flex-direction: column; gap: 18px; font-size: 14px; line-height: 1.5; color: #ddd; }
.hv-a-side p { margin: 0; }
.hv-chips { display: flex; gap: 8px; }
.hv-chips i { font-style: normal; padding: 8px 16px; border-radius: 999px; background: #fff; color: #000; font-size: 13px; font-weight: 500; }
.hv-chips i.on { background: var(--acid); }
.hv-a-drop { position: absolute; right: 40px; bottom: 50px; text-align: right; display: flex; flex-direction: column; gap: 6px; }
.hv-a-drop b { font-family: Anton, Impact, sans-serif; font-weight: 400; font-size: 40px; letter-spacing: .01em; }
.hv-a-drop span { color: #999; font-size: 13px; }
/* 2: the chosen one. Archivo at its narrowest and heaviest for the giant line. */
.hv-b { padding: 18px 48px 0; background: #fff; overflow: hidden; }
.hv-b h1 { font-weight: 900 !important; font-stretch: 62%; font-size: 172px !important; letter-spacing: -.02em !important; line-height: .86 !important; text-align: center; white-space: nowrap; text-transform: uppercase; word-spacing: .14em; }
.hv-b-panel { position: relative; height: 420px; margin-top: 18px; background: radial-gradient(circle at 50% 46%, #c4c4c4, #8a8a8a 75%); overflow: visible; }
.hv-b-dot { position: absolute; border-radius: 50%; background: rgb(255 255 255 / .16); animation: hv-drift 7s ease-in-out infinite alternate; }
.hv-b-dot.d1 { width: 190px; height: 190px; left: 40px; top: 60px; }
.hv-b-dot.d2 { width: 56px; height: 56px; right: 140px; top: 140px; animation-delay: -2s; }
.hv-b-dot.d3 { width: 120px; height: 120px; right: 18px; bottom: 70px; animation-delay: -4s; }
.hv-b-dot.d4 { width: 84px; height: 84px; left: 160px; bottom: -40px; animation-delay: -1s; }
@keyframes hv-drift { to { transform: translate(14px, -18px) scale(1.06); } }
.hv-b-shoe { position: absolute; left: 50%; top: -96px; width: 700px; margin-left: -350px; animation: hv-float 4.2s ease-in-out infinite alternate; filter: drop-shadow(0 40px 34px rgb(0 0 0 / .28)); }
.hv-b-shoe img { display: block; width: 100%; }
@keyframes hv-float { from { transform: translateY(0) rotate(-2deg); } to { transform: translateY(-16px) rotate(1.5deg); } }
.hv-b-side { position: absolute; right: 40px; top: 36px; width: 200px; display: flex; flex-wrap: wrap; gap: 6px 16px; color: #fff; font-size: 16px; }
.hv-b-copy { position: absolute; left: 40px; bottom: 30px; width: 330px; margin: 0; color: #fff; font-size: 15px; line-height: 1.45; }
.hv-b-buy { position: absolute; right: 30px; bottom: 26px; display: flex; align-items: center; gap: 16px; background: #fff; padding: 10px 10px 10px 16px; border-radius: 14px; box-shadow: 0 14px 30px -14px rgb(0 0 0 / .4); font-size: 13px; animation: hv-in .8s .4s cubic-bezier(.2,.8,.2,1) both; }
.hv-b-buy div { display: flex; flex-direction: column; } .hv-b-buy span { color: var(--soft); font-size: 12px; }
.hv-b-buy i { font-style: normal; font-weight: 700; font-size: 16px; }
.hv-b-buy em { font-style: normal; width: 34px; height: 34px; display: grid; place-items: center; border-radius: 10px; background: #0d0d0d; color: #fff; font-size: 18px; }
@keyframes hv-in { from { opacity: 0; transform: translateY(12px); } }
.hv-b-band { margin: 26px -48px 0; background: #0d0d0d; color: #fff; overflow: hidden; height: 96px; display: flex; align-items: center; }
.hv-b-run { display: flex; gap: 60px; white-space: nowrap; animation: hd-tick 18s linear infinite; font-weight: 900; font-stretch: 62%; font-size: 64px; letter-spacing: -.01em; word-spacing: .14em; padding-left: 40px; }
@keyframes hd-tick { to { transform: translateX(-50%); } }
/* 3: bento */
.hv-c { padding: 30px 28px 34px; display: flex; flex-direction: column; gap: 20px; }
.hv-c-big { font-family: Anton, Impact, sans-serif; font-weight: 400 !important; font-size: 132px !important; letter-spacing: 0 !important; text-align: center; line-height: .9 !important; }
.hv-c-grid { display: grid; grid-template-columns: 1fr 1.6fr 1fr; grid-template-rows: 190px 190px; gap: 14px; }
.hv-c-grid > div { border-radius: 26px; background: var(--grey); position: relative; overflow: hidden; }
.hv-c-a { grid-row: span 2; padding: 24px; display: flex; flex-direction: column; gap: 16px; font-size: 13px; color: var(--soft); text-transform: uppercase; }
.hv-c-a small { color: var(--ink); font-weight: 600; }
.hv-c-bars { height: 46px; background: repeating-linear-gradient(90deg, #111 0 2px, transparent 2px 5px, #111 5px 6px, transparent 6px 10px, #111 10px 13px, transparent 13px 15px); width: 170px; }
.hv-c-a p { margin: auto 0 0; line-height: 1.5; }
.hv-c-b { grid-row: span 2; }
.hv-c-b i { position: absolute; font-style: normal; background: #fff; padding: 10px 18px; border-radius: 999px; font-size: 14px; font-weight: 600; text-transform: uppercase; left: 22px; top: 22px; }
.hv-c-b i.r { left: auto; right: 22px; top: auto; bottom: 22px; }
.hv-c-c { background-position: center 25% !important; }
.hv-c-d { display: flex; flex-direction: column; justify-content: flex-end; padding: 22px; }
.hv-c-d b { font-family: Anton, Impact, sans-serif; font-weight: 400; font-size: 54px; }
.hv-c-d span { font-size: 13px; color: var(--soft); text-transform: uppercase; }
/* In the preview (narrower than a frame) the built hero is set a step smaller. */
#hd-hero-slot .hv-b { padding: 14px 32px 0; }
#hd-hero-slot .hv-b h1 { font-size: 138px !important; }
#hd-hero-slot .hv-b-band { margin: 22px -32px 0; }
#hd-hero-slot .hv-b-shoe { width: 600px; margin-left: -300px; top: -80px; }
#hd-hero-slot.reveal > * { animation: hd-reveal 1.1s cubic-bezier(.2,.8,.2,1) both; }
@keyframes hd-reveal { from { clip-path: inset(0 100% 0 0); filter: blur(6px); } to { clip-path: inset(0 0 0 0); filter: none; } }
#hd-hero-slot { position: relative; }
.hd-scan { position: absolute; top: 0; bottom: 0; width: 3px; left: 0; background: linear-gradient(transparent, #3b9bff, transparent); box-shadow: 0 0 24px 6px rgb(59 155 255 / .5); animation: hd-scan 1.1s cubic-bezier(.2,.8,.2,1) both; z-index: 5; }
@keyframes hd-scan { from { left: 0; opacity: 1; } 85% { opacity: 1; } to { left: 100%; opacity: 0; } }
#chat .tool:empty { display: none; }

/* The Artifacts tab and its board */
#v-artifacts { position: relative; overflow: hidden; background: #141414; background-image: radial-gradient(rgb(255 255 255 / .07) 1px, transparent 1px); background-size: 20px 20px; }
.ab-world { position: absolute; left: 0; top: 0; transform-origin: 0 0; transition: transform 1s cubic-bezier(.3,.7,.2,1); }
.ab-frame { position: absolute; }
.ab-head { position: absolute; left: 0; bottom: 100%; display: flex; align-items: center; gap: 6px; padding-bottom: 6px; font: 12px var(--font-ui); color: var(--fg-muted); white-space: nowrap; transform-origin: 0 100%; }
.ab-head b { color: var(--fg); font-weight: 500; }
.ab-pill { height: 18px; padding: 0 7px; border-radius: 9px; display: inline-flex; align-items: center; font-size: 11px; background: rgb(140 90 220 / .22); color: #d8b4fe; }
.ab-body { position: relative; width: 1280px; overflow: hidden; background: #fff; box-shadow: 0 0 0 1px rgb(255 255 255 / .08), 0 18px 40px -18px rgb(0 0 0 / .8); transform-origin: 0 0; }
.ab-body > .hd { clip-path: inset(0 0 100% 0); }
.ab-body.drawing > .hd { animation: ab-draw 2.2s cubic-bezier(.4,.1,.3,1) forwards; }
@keyframes ab-draw { to { clip-path: inset(0 0 0 0); } }
.ab-frame.sel .ab-body { box-shadow: 0 0 0 calc(2px / var(--k, 1)) #0078d4, 0 18px 40px -18px rgb(0 0 0 / .8); }
.ab-actions { position: absolute; z-index: 5; display: flex; align-items: center; gap: 6px; height: 32px; padding: 0 6px; border-radius: 6px; background: var(--widget-bg, #252526); border: 1px solid var(--border); box-shadow: 0 6px 18px rgb(0 0 0 / .45); font: 12px var(--font-ui); }
.ab-actions .btn { height: 22px; }
.ab-actions .codicon { color: var(--fg-muted); font-size: 14px; padding: 0 3px; }
.ab-dock { position: absolute; left: 50%; bottom: 16px; transform: translateX(-50%); display: flex; align-items: center; gap: 2px; height: 36px; padding: 0 6px; border-radius: 10px; background: var(--widget-bg, #252526); border: 1px solid var(--border); box-shadow: 0 6px 18px rgb(0 0 0 / .45); }
.ab-dock .codicon { width: 28px; height: 28px; display: grid; place-items: center; border-radius: 6px; color: var(--fg-muted); font-size: 15px; }
.ab-dock .codicon.on { background: rgb(0 120 212 / .25); color: #fff; }
.ab-dock span { font: 11px var(--font-ui); color: var(--fg-muted); padding: 0 6px; border-left: 1px solid var(--border); margin-left: 4px; }

/* Choosing a frame: lift on hover, the others dim, Figma-style handles, a pulse and a chip */
.ab-frame { transition: transform .5s cubic-bezier(.2,.8,.2,1), opacity .6s, filter .6s; }
.ab-frame.hover { transform: translateY(-10px) scale(1.04); z-index: 2; }
.ab-frame.hover .ab-body { box-shadow: 0 0 0 1px rgb(59 155 255 / .7), 0 40px 70px -24px #000; }
.ab-frame.dim { opacity: .28; filter: grayscale(.7) blur(1.5px); }
.ab-h { position: absolute; width: calc(8px * var(--hs, 1)); height: calc(8px * var(--hs, 1)); background: #fff; border: calc(1.5px * var(--hs, 1)) solid #0078d4; z-index: 3; transform: scale(0); transition: transform .35s cubic-bezier(.34,1.8,.5,1); }
.ab-frame.sel .ab-h { transform: scale(1); }
.ab-h.tl { left: 0; top: 0; translate: -50% -50%; } .ab-h.tr { right: 0; top: 0; translate: 50% -50%; }
.ab-h.bl { left: 0; bottom: 0; translate: -50% 50%; } .ab-h.br { right: 0; bottom: 0; translate: 50% 50%; }
.ab-dims { position: absolute; left: 50%; top: 100%; translate: -50% calc(8px * var(--hs, 1)); padding: calc(2px * var(--hs, 1)) calc(7px * var(--hs, 1)); border-radius: calc(4px * var(--hs, 1)); background: #0078d4; color: #fff; font: 500 calc(11px * var(--hs, 1)) var(--font-ui); white-space: nowrap; opacity: 0; transition: opacity .3s .2s; }
.ab-frame.sel .ab-dims { opacity: 1; }
.ab-ring { position: absolute; inset: 0; border-radius: 4px; box-shadow: 0 0 0 2px #3b9bff; pointer-events: none; animation: ab-ring .9s cubic-bezier(.2,.8,.2,1) forwards; }
@keyframes ab-ring { from { opacity: .9; } to { opacity: 0; inset: -26px; border-radius: 16px; } }
.ab-chosen { position: absolute; right: 0; bottom: 100%; margin-bottom: calc(6px * var(--hs, 1)); display: flex; align-items: center; gap: calc(5px * var(--hs, 1)); padding: calc(3px * var(--hs, 1)) calc(9px * var(--hs, 1)); border-radius: 999px; background: linear-gradient(90deg, #0078d4, #6c5ce7); color: #fff; font: 600 calc(11px * var(--hs, 1)) var(--font-ui); transform-origin: 100% 100%; animation: ab-pop .5s cubic-bezier(.34,1.8,.5,1) both; }
@keyframes ab-pop { from { transform: scale(.3); opacity: 0; } }
/* Sketching: a shimmering skeleton, then the page draws in under Forge's cursor */
.ab-sk { position: absolute; inset: 0; z-index: 2; padding: 10px; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; background: #1d1d1f; border-radius: 2px; transition: opacity .6s; }
.ab-sk i { border-radius: 4px; background: linear-gradient(90deg, #2a2a2d 25%, #38383c 50%, #2a2a2d 75%); background-size: 200% 100%; animation: ab-shim 1.1s linear infinite; }
.ab-sk i:nth-child(1) { grid-column: span 2; height: 10px; } .ab-sk i:nth-child(2) { height: 70px; } .ab-sk i:nth-child(3) { height: 70px; } .ab-sk i:nth-child(4) { grid-column: span 2; height: 18px; }
@keyframes ab-shim { to { background-position: -200% 0; } }
.ab-frame.drawn .ab-sk { opacity: 0; }
.ab-body.drawing > .hd { animation: ab-draw 2s cubic-bezier(.4,.1,.3,1) forwards, ab-sharp 2s ease-out forwards; }
@keyframes ab-sharp { from { filter: blur(3px) saturate(.4); } to { filter: none; } }
.ab-ai { position: absolute; z-index: 4; left: 20%; top: 0; transition: left .5s ease-in-out, top 1.9s cubic-bezier(.4,.1,.3,1), opacity .3s; pointer-events: none; }
.ab-ai svg { display: block; filter: drop-shadow(0 2px 4px rgb(0 0 0 / .5)); }
.ab-ai span { position: absolute; left: 14px; top: 14px; padding: 2px 7px; border-radius: 999px; background: #3b9bff; color: #fff; font: 600 10px var(--font-ui); white-space: nowrap; }
.ab-world { transition: transform 1.25s cubic-bezier(.34,1.18,.4,1); }

/* The Publish button and popover, as the app has them */
.tabs-actions #site-publish-btn, .tabs-actions #site-live { display: none !important; }
.pub-btn { display: inline-flex; align-items: center; gap: 6px; height: 24px; padding: 0 10px; border-radius: 4px; border: 0; background: #0078d4; color: #fff; font: 13px var(--font-ui); }
.pub-btn.live { background: transparent; border: 1px solid var(--border); color: var(--fg); }
.pub-btn .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--success, #3fb950); box-shadow: 0 0 0 3px rgb(63 185 80 / .25); }
.pub-pop { position: fixed; z-index: 60; width: 420px; border-radius: 8px; background: var(--widget-bg, #252526); border: 1px solid var(--border); box-shadow: 0 16px 40px rgb(0 0 0 / .55); font: 13px var(--font-ui); color: var(--fg); transform-origin: 100% 0; animation: pub-in .25s cubic-bezier(.2,.8,.2,1) both; }
@keyframes pub-in { from { opacity: 0; transform: translateY(-6px) scale(.97); } }
.pub-pop .ph { display: flex; align-items: center; gap: 10px; padding: 14px 16px 6px; }
.pub-pop .ph b { font-size: 15px; font-weight: 600; color: var(--fg-strong, #fff); flex: 1; }
.pub-pop .pb { padding: 6px 16px 14px; display: flex; flex-direction: column; gap: 10px; }
.pub-pop .muted { color: var(--fg-muted); }
.pub-pop .lbl { font-size: 12px; color: var(--fg-muted); }
.pub-name { display: flex; align-items: center; gap: 4px; height: 28px; padding: 0 8px; border-radius: 4px; background: var(--input-bg, #313131); border: 1px solid var(--focus, #0078d4); font-family: var(--font-mono); font-size: 12.5px; }
.pub-name b { color: var(--fg-strong, #fff); font-weight: 500; }
.pub-ok { color: var(--success, #3fb950); font-size: 12px; }
.pub-dom { display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 6px; border: 1px solid var(--border); background: var(--editor-bg); }
.pub-dom b { color: var(--fg-strong, #fff); font-weight: 500; flex: 1; }
.pub-dom .codicon-pass-filled { color: var(--success, #3fb950); }
.pub-dom small { color: var(--fg-muted); }
.pub-pop .pf { display: flex; justify-content: flex-end; gap: 8px; padding: 10px 16px 14px; border-top: 1px solid var(--border); }
.pub-pop .pf .btn { height: 26px; }
.pub-steps { display: flex; flex-direction: column; gap: 6px; }
.pub-steps div { display: flex; align-items: center; gap: 8px; color: var(--fg-muted); }
.pub-steps .codicon-pass-filled { color: var(--success, #3fb950); }

/* Retyping text in a frame, and the bar that sends it to the AI */
.ab-editing { outline: 2px solid #0078d4; outline-offset: 6px; }
.ab-sel { background: rgb(0 120 212 / .3); }
.ab-edits { position: absolute; left: 50%; top: 12px; transform: translateX(-50%); z-index: 6; display: flex; align-items: center; gap: 8px; height: 34px; padding: 0 6px 0 12px; border-radius: 6px; background: var(--widget-bg, #252526); border: 1px solid var(--border); box-shadow: 0 6px 18px rgb(0 0 0 / .45); font: 12px var(--font-ui); color: var(--fg); }
.ab-edits .codicon { color: var(--fg-muted); font-size: 14px; }
.ab-edits .btn { height: 22px; }

/* Picking on the preview */
.pick-on { box-shadow: inset 0 0 0 2px #0078d4; position: relative; }
.pick-tag { position: absolute; left: 0; top: 0; z-index: 3; background: #0078d4; color: #fff; font: 11px var(--font-ui); padding: 2px 7px; }
.icon-btn.on-pick { background: rgb(0 120 212 / .3); color: #fff; }

/* The page card after the build */
.page-card { display: block; margin-top: 4px; border: 1px solid var(--border); border-radius: 8px; overflow: hidden; background: var(--widget-bg, #252526); }
.page-card-shot { position: relative; height: 150px; overflow: hidden; border-bottom: 1px solid var(--border); background: #fff; }
.page-card-shot .hd { width: 1280px; transform-origin: 0 0; }
.page-card-foot { display: flex; align-items: center; gap: 8px; padding: 8px 10px; color: var(--fg-muted); font-size: 12px; }
.page-card-foot b { display: block; color: var(--fg-strong, #fff); font-weight: 600; font-size: 13px; }
.page-card-foot .grow { flex: 1; }

/* The person's pointer */
.me-pointer { position: fixed; z-index: 100; width: 20px; height: 20px; pointer-events: none; transition: left .75s cubic-bezier(.3,.7,.2,1), top .75s cubic-bezier(.3,.7,.2,1), transform .12s; filter: drop-shadow(0 1px 2px rgb(0 0 0 / .5)); }
.me-pointer.press { transform: scale(.85); }
</style>
<script>
(() => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const $ = (s, r = document) => r.querySelector(s)
  window.__scene = { done: false }
  const FRAMES = __FRAMES__

  try { setTheme('dark') } catch (e) {}
  // Not published yet (the prototype remembers its last state).
  try { localStorage.removeItem('forge-proto-hosted'); setHosted(false) } catch (e) {}
  go('workspace', 'preview')
  document.querySelector('#tb-crumb') && (document.querySelector('#tb-crumb').textContent = 'strada')
  // The prototype's sample project is "brewline": this one is Strada, everywhere.
  const rename = () => {
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let t; (t = walk.nextNode()); ) if (/brewline/i.test(t.nodeValue)) t.nodeValue = t.nodeValue.replace(/brewline/gi, 'strada')
    for (const el of document.querySelectorAll('#m-site input')) if (/brewline/i.test(el.value)) el.value = 'strada'
    for (const el of document.querySelectorAll('[title*="brewline"]')) el.title = el.title.replace(/brewline/gi, 'strada')
  }
  rename()
  document.querySelector('#m-site .muted[style*="font-size:12px"]:not(.hint)')?.remove()

  // The chat so far: the shop was built in an earlier message.
  const scroll = $('#chat .chat-scroll')
  scroll.innerHTML = `
    <div class="msg"><div class="msg-head"><span class="avatar user">AO</span>You</div>
      <div class="msg-body"><div class="user-bubble">Build an online shop for Strada, our running and sneaker brand. Clean, bold, lots of photography.</div></div></div>
    <div class="msg"><div class="msg-head"><span class="avatar agent"><i class="codicon codicon-sparkle"></i></span>Forge <span class="muted" style="font-weight:400;font-size:12px">· 1m 20s</span></div>
      <div class="msg-body">
        <details class="steps"><summary><i class="codicon codicon-chevron-right"></i><span style="flex:none">11 steps</span><span class="muted">· built the home page, shop and bag</span></summary></details>
        <p>Strada is live in the preview: a big photo hero, a promo card and a product grid with your shots.</p>
      </div></div>
    <div class="checkpoint-line">Saved as version 5 · <a>View</a> · <a>Restore</a></div>`
  const chips = $('#chat .ctx-chips')
  chips.innerHTML = ''
  const send = $('#chat .send-btn')
  send.removeAttribute('style'); send.title = 'Send'
  send.innerHTML = '<i class="codicon codicon-arrow-up"></i>'
  const typed = document.createElement('div')
  typed.className = 'scene-typed'
  $('#chat .prompt-box textarea').replaceWith(typed)

  // The shop in the preview.
  const frame = $('#stage .site-frame')
  frame.innerHTML = __STORE__
  const slot = $('#hd-hero-slot', frame)

  // An Artifacts tab next to Preview, and its board.
  const tabs = $('.editor-group > .tabs')
  const previewTab = $('.tab[data-tab="preview"]', tabs)
  const artTab = document.createElement('div')
  artTab.className = 'tab'
  artTab.innerHTML = '<i class="codicon codicon-layout"></i>Artifacts'
  previewTab.after(artTab)
  const board = document.createElement('div')
  board.className = 'tab-view'
  board.id = 'v-artifacts'
  board.innerHTML = `<div class="ab-world"></div><div class="ab-dock">
      <i class="codicon codicon-inspect on"></i><i class="codicon codicon-move"></i><i class="codicon codicon-layout"></i><i class="codicon codicon-comment"></i><span>Fit</span></div>`
  $('#v-preview').after(board)
  const world = $('.ab-world', board)
  const pubBtn = document.createElement('button')
  pubBtn.id = 'pub-btn'; pubBtn.className = 'pub-btn'
  pubBtn.innerHTML = '<i class="codicon codicon-rocket" style="font-size:14px"></i> Publish'
  $('.editor-group > .tabs .tabs-actions').append(pubBtn)
  const show = (which) => {
    document.querySelectorAll('.editor-group > .tab-view').forEach((v) => v.classList.remove('active'))
    tabs.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'))
    if (which === 'artifacts') { board.classList.add('active'); artTab.classList.add('active') }
    else { $('#v-preview').classList.add('active'); previewTab.classList.add('active') }
  }

  // The person's pointer.
  const me = document.createElement('div')
  me.className = 'me-pointer'
  me.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24"><path d="M5 2.5v17l4.6-4.4 3 6.4 2.8-1.3-3-6.3H19z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>'
  me.style.left = '62%'; me.style.top = '78%'
  document.body.append(me)
  const moveTo = async (el, fx = 0.5, fy = 0.5, ms = 800) => {
    const r = el.getBoundingClientRect()
    me.style.left = r.left + r.width * fx + 'px'; me.style.top = r.top + r.height * fy + 'px'
    await wait(ms)
  }
  const click = async () => { me.classList.add('press'); await wait(130); me.classList.remove('press'); await wait(120) }
  const type = async (text) => {
    for (let i = 1; i <= text.length; i++) {
      typed.innerHTML = text.slice(0, i).replace(/&/g, '&amp;') + '<span class="scene-caret"></span>'
      await wait(text[i - 1] === ' ' ? 48 : 28 + Math.random() * 24)
    }
  }
  const step = (icon, text, spin) => {
    const row = document.createElement('div')
    row.className = 'tool-row scene-in'
    row.innerHTML = `<i class="codicon ${spin ? 'codicon-loading codicon-modifier-spin' : icon}"></i><span class="step">${text}</span>`
    return row
  }
  const say = (chipHtml, text) => {
    const you = document.createElement('div')
    you.className = 'msg scene-in'
    you.innerHTML = `<div class="msg-head"><span class="avatar user">AO</span>You</div><div class="msg-body"><div class="user-bubble"><div class="ctx-chips" style="padding:0 0 6px">${chipHtml}</div><span></span></div></div>`
    you.querySelector('.user-bubble > span').textContent = text
    scroll.append(you)
    const ai = document.createElement('div')
    ai.className = 'msg scene-in'
    ai.innerHTML = '<div class="msg-head"><span class="avatar agent"><i class="codicon codicon-sparkle"></i></span>Forge</div><div class="msg-body"><div class="tool"></div><div class="thinking"><i class="codicon codicon-loading codicon-modifier-spin"></i><span class="shimmer">Thinking…</span></div></div>'
    scroll.append(ai)
    scroll.scrollTo({ top: scroll.scrollHeight, behavior: 'smooth' })
    return { tool: $('.tool', ai), think: $('.thinking .shimmer', ai), body: $('.msg-body', ai), ai }
  }
  const sendNow = async () => {
    await moveTo(send, 0.5, 0.5, 600); await click()
    typed.innerHTML = '<span class="scene-caret"></span>'
    chips.innerHTML = ''
  }
  const finish = (r, text) => {
    $('.thinking', r.ai)?.remove()
    const p = document.createElement('p')
    p.className = 'scene-in'
    p.textContent = text
    r.body.append(p)
    scroll.scrollTo({ top: scroll.scrollHeight, behavior: 'smooth' })
    return p
  }

  // Frames on the board: three across, scaled to fit the board.
  const K = 0.215, GAP = 34
  const framesEl = FRAMES.map((f, i) => {
    const el = document.createElement('div')
    el.className = 'ab-frame'
    el.style.left = i * (1280 * K + GAP) + 'px'
    el.innerHTML = `<div class="ab-head"><b>${f.name}</b><span class="ab-pill">Sketching…</span></div><div class="ab-body">${f.html}</div><div class="ab-sk"><i></i><i></i><i></i><i></i></div><div class="ab-ai"><svg width="14" height="14" viewBox="0 0 24 24"><path d="M4 2l16 9-7 2-3 7z" fill="#3b9bff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg><span>Forge</span></div><i class="ab-h tl"></i><i class="ab-h tr"></i><i class="ab-h bl"></i><i class="ab-h br"></i><span class="ab-dims">Hero · 1280 × 640</span>`
    $('.ab-body', el).style.transform = `scale(${K})`
    el.style.width = 1280 * K + 'px'
    el.hidden = true
    world.append(el)
    return el
  })
  const place = () => {
    const bw = board.clientWidth, bh = board.clientHeight
    const total = 3 * 1280 * K + 2 * GAP
    world.style.transform = `translate(${(bw - total) / 2}px, ${bh * 0.36}px)`
  }

  async function play() {
    await wait(800)
    // 1. Pick the hero in the preview.
    const pickBtn = $('#v-preview .preview-toolbar [title^="Click something"]')
    await moveTo(pickBtn, 0.5, 0.5, 700); await click()
    pickBtn.classList.add('on-pick')
    const hero = $('.hd-hero', frame)
    await moveTo(hero, 0.42, 0.45, 800)
    hero.classList.add('pick-on')
    const tag = document.createElement('span'); tag.className = 'pick-tag'; tag.textContent = 'Hero section'
    hero.append(tag)
    await wait(350); await click()
    chips.innerHTML = '<span class="ctx-chip scene-in"><i class="codicon codicon-inspect"></i>Hero section</span>'
    await wait(250)
    hero.classList.remove('pick-on'); tag.remove(); pickBtn.classList.remove('on-pick')
    await moveTo(typed, 0.7, 0.5, 600)
    await type('Explore 3 different layouts for this hero.')
    await wait(300)
    await sendNow()

    // 2. Forge sketches three frames on the Artifacts board.
    const r1 = say('<span class="ctx-chip"><i class="codicon codicon-inspect"></i>Hero section</span>', 'Explore 3 different layouts for this hero.')
    await wait(800)
    r1.tool.append(step('codicon-eye', 'Read the hero section'))
    r1.think.textContent = 'Sketching layouts…'
    await wait(500)
    show('artifacts'); place()
    await wait(300)
    for (const [i, el] of framesEl.entries()) {
      el.hidden = false
      el.style.height = $('.ab-body', el).offsetHeight * K + 'px'
      el.classList.add('scene-in')
      const row = step('', `Sketching “${FRAMES[i].name.split('· ')[1]}”`, true)
      r1.tool.append(row)
      await wait(420)
      // Forge's cursor sweeps down the frame as the page draws in.
      const ai = $('.ab-ai', el)
      el.classList.add('drawn')
      $('.ab-body', el).classList.add('drawing')
      ai.style.left = '62%'; ai.style.top = '88%'
      await wait(1000)
      row.innerHTML = `<i class="codicon codicon-layout"></i><span class="step">Sketched “${FRAMES[i].name.split('· ')[1]}”</span>`
      setTimeout(() => (ai.style.opacity = '0'), 900)
    }
    await wait(1300)
    for (const el of framesEl) $('.ab-pill', el)?.remove()
    finish(r1, 'Three layouts are on the Artifacts board. Pick one and I’ll build it.')
    await wait(900)

    // 3. Choose: each frame lifts as the pointer passes, then the big flex is picked:
    // a pulse, handles and a chip; the others fall back; the board zooms in.
    const pick = framesEl[1]
    for (const el of [framesEl[0], framesEl[2], pick]) {
      await moveTo($('.ab-body', el), 0.5, 0.45, 650)
      framesEl.forEach((f) => f.classList.toggle('hover', f === el))
      await wait(500)
    }
    await click()
    const ring = document.createElement('i'); ring.className = 'ab-ring'; pick.append(ring)
    pick.classList.remove('hover'); pick.classList.add('sel')
    framesEl.forEach((f) => f !== pick && f.classList.add('dim'))
    const chosen = document.createElement('span'); chosen.className = 'ab-chosen'; chosen.innerHTML = 'Selected'
    pick.append(chosen)
    await wait(900)
    const bw = board.clientWidth, bh = board.clientHeight
    const Z = 2.85
    const fx = parseFloat(pick.style.left), fw = 1280 * K, fh = (pick.querySelector('.ab-body').offsetHeight) * K
    world.style.transform = `translate(${bw / 2 - (fx + fw / 2) * Z}px, ${bh * 0.5 - fh / 2 * Z + 10}px) scale(${Z})`
    pick.style.setProperty('--k', String(Z * K))
    world.style.setProperty('--hs', String(1 / Z))
    for (const h of world.querySelectorAll('.ab-head')) h.style.transform = `scale(${1 / Z})`
    await wait(1400)
    chosen.remove()

    // 4. Retype the headline in the frame, then send the change to the AI.
    const h1 = $('h1', pick)
    await moveTo(h1, 0.35, 0.3, 800); await click(); await wait(90); await click()
    h1.classList.add('ab-editing')
    h1.innerHTML = '<span class="ab-sel">' + __HEADLINE__ + '</span>'
    await wait(650)
    const lines = [['SHOW YOUR FLEX', '']]
    let done = ''
    for (const [text, tag] of lines) {
      for (let i = 1; i <= text.length; i++) {
        const part = tag ? `<em>${text.slice(0, i)}</em>` : text.slice(0, i)
        h1.innerHTML = done + part + '<span class="scene-caret" style="background:#0d0d0d;height:.8em"></span>'
        await wait(text[i - 1] === ' ' ? 60 : 38 + Math.random() * 30)
      }
      done += tag ? `<em>${text}</em>` : text + '<br>'
    }
    h1.innerHTML = done.replace(/<br>$/, '')
    await wait(400)
    h1.classList.remove('ab-editing')
    const edits = document.createElement('div')
    edits.className = 'ab-edits scene-in'
    edits.innerHTML = '<i class="codicon codicon-edit"></i>1 text change<button class="btn">Send to AI</button><button class="btn secondary">Discard</button>'
    board.append(edits)
    await wait(500)
    await moveTo($('.btn', edits), 0.5, 0.5, 750); await click()
    edits.remove()
    const r3 = say('<span class="ctx-chip"><i class="codicon codicon-layout"></i>Hero · Big flex</span>', 'Change the headline to “SHOW YOUR FLEX”')
    const head = $('.ab-head', pick)
    const pill = document.createElement('span'); pill.className = 'ab-pill'; pill.textContent = 'Updating…'
    head.append(pill)
    await wait(900)
    r3.tool.append(step('codicon-edit', 'Updated the headline in the frame'))
    await wait(500)
    pill.remove()
    finish(r3, 'Done. The frame has your new headline.')
    await wait(900)

    // 5. Build this.
    const pr = $('.ab-body', pick).getBoundingClientRect()
    const actions = document.createElement('div')
    actions.className = 'ab-actions scene-in'
    actions.innerHTML = '<button class="btn"><i class="codicon codicon-rocket" style="color:#fff;font-size:13px"></i> Build this</button><i class="codicon codicon-comment-discussion"></i><i class="codicon codicon-copy"></i><i class="codicon codicon-trash"></i>'
    board.append(actions)
    const brd = board.getBoundingClientRect()
    actions.style.left = pr.right - brd.left - 200 + 'px'
    actions.style.top = pr.top - brd.top - 42 + 'px'
    await wait(500)
    await moveTo($('.btn', actions), 0.5, 0.5, 700); await click()
    actions.remove()

    // 6. Forge builds it; the new hero is live in the preview.
    const r2 = say('<span class="ctx-chip"><i class="codicon codicon-layout"></i>Hero · Big flex</span>', 'Build this into the home page.')
    await wait(700)
    r2.tool.append(step('codicon-layout', 'Read the frame and its notes'))
    r2.think.textContent = 'Building the hero…'
    await wait(600)
    const making = step('', 'Rebuilding the hero on the home page', true)
    r2.tool.append(making)
    await wait(900)
    // The board stays put while it builds; the site changes behind it.
    slot.innerHTML = __HERO_BUILT__
    await wait(1300)
    making.innerHTML = '<i class="codicon codicon-edit"></i><span class="step">Rebuilt the hero on the home page</span>'
    r2.tool.append(step('codicon-device-mobile', 'Checked the phone layout'))
    await wait(600)
    finish(r2, 'The big flex is your new hero, with your headline.')
    const card = document.createElement('div')
    card.className = 'page-card scene-in'
    card.innerHTML = `<div class="page-card-shot">${__CARD__}</div><div class="page-card-foot"><i class="codicon codicon-browser"></i><span class="grow"><b>Home page · hero</b>Open in the Preview</span><i class="codicon codicon-arrow-right"></i></div>`
    r2.body.append(card)
    $('.page-card-shot .hd', card).style.transform = `scale(${card.clientWidth / 1280})`
    const saved = document.createElement('div')
    saved.className = 'checkpoint-line scene-in'
    saved.innerHTML = 'Saved as version 7 · <a>View</a> · <a>Restore</a>'
    scroll.append(saved)
    await wait(80)
    scroll.scrollTo({ top: scroll.scrollHeight, behavior: 'smooth' })
    await wait(1100)
    // The person opens the built page from the card: the Preview shows the new hero.
    await moveTo($('.page-card-shot', card), 0.5, 0.5, 900); await click()
    show('preview')
    slot.classList.add('reveal')
    const scan = document.createElement('i'); scan.className = 'hd-scan'; slot.append(scan)
    await wait(1300)
    scan.remove()
    await wait(900)

    // 7. Publish, as the app does it: the Publish button at the far right opens a popover with
    // the address and the person's own domain; Publish builds and puts it live.
    const pub = $('#pub-btn')
    await moveTo(pub, 0.5, 0.55, 1000); await click()
    const pr2 = pub.getBoundingClientRect()
    const pop = document.createElement('div')
    pop.className = 'pub-pop'
    pop.style.top = pr2.bottom + 6 + 'px'
    pop.style.right = window.innerWidth - pr2.right + 'px'
    pop.innerHTML = `<div class="ph"><i class="codicon codicon-globe" style="font-size:18px"></i><b>Publish your site</b><i class="codicon codicon-close muted"></i></div>
      <div class="pb"><span class="muted">Forge builds your site and puts it online.</span>
        <span class="lbl">Address</span>
        <div class="pub-name"><span class="muted">https://</span><b>strada</b><span class="muted">.forge-live.workers.dev</span></div>
        <span class="pub-ok">Available.</span>
        <span class="lbl">Your own domain</span>
        <div class="pub-dom"><i class="codicon codicon-pass-filled"></i><b>strada.run</b><small>Connected · https</small></div>
      </div>
      <div class="pf"><button class="btn secondary">Cancel</button><button class="btn" id="pub-go"><i class="codicon codicon-rocket" style="font-size:13px;color:#fff"></i> Publish</button></div>`
    document.body.append(pop)
    await wait(1500)
    await moveTo($('#pub-go', pop), 0.5, 0.5, 800); await click()
    const body = $('.pb', pop)
    $('.pf', pop).style.display = 'none'
    body.innerHTML = '<div class="pub-steps"></div>'
    const steps = $('.pub-steps', body)
    for (const t of ['Building your site', 'Uploading 46 files', 'Pointing strada.run at it']) {
      const row = document.createElement('div'); row.className = 'scene-in'
      row.innerHTML = `<i class="codicon codicon-loading codicon-modifier-spin"></i>${t}…`
      steps.append(row)
      await wait(850)
      row.innerHTML = `<i class="codicon codicon-pass-filled"></i>${t}`
    }
    await wait(300)
    $('.ph b', pop).textContent = 'Your site is live'
    body.innerHTML = `<div class="pub-dom scene-in"><i class="codicon codicon-pass-filled"></i><b>strada.run</b><small>Live</small></div>
      <div class="pub-dom scene-in"><i class="codicon codicon-pass-filled"></i><b>strada.forge-live.workers.dev</b><small>Live</small></div>
      <span class="muted">Anyone with the link can see it. Publish again whenever you want your changes to go live.</span>`
    $('.pf', pop).style.display = ''
    $('.pf', pop).innerHTML = '<button class="btn"><i class="codicon codicon-link-external" style="font-size:13px;color:#fff"></i> Open site</button>'
    pub.className = 'pub-btn live'
    pub.innerHTML = '<span class="dot"></span>Live <i class="codicon codicon-chevron-down" style="font-size:12px"></i>'
    $('#v-preview .url-bar').innerHTML = '<i class="codicon codicon-globe" style="color:var(--success)"></i><span>Live at <b>strada.run</b></span><span class="page-pick">Home <i class="codicon codicon-chevron-down"></i></span>'
    const sb = $('#sb-live'); if (sb) sb.querySelector('span').textContent = 'Live · strada.run'
    await wait(3400)
    window.__scene.done = true
  }
  // Photos and fonts first, so the first frame is final.
  const imgs = [...new Set([...document.querySelectorAll('[style*="background-image"]')].map((e) => getComputedStyle(e).backgroundImage.slice(5, -2)))]
  const extra = ['run-sunset', 'run-bridge', 'pair-dark', 'pair-stripes', 'model-white', 'model-grey', 'model-stool', 'model-orange', 'pair-red'].map((n) => '__A__' + n + '.jpg').concat('__A__sneaker-flex.png')
  Promise.all([document.fonts.ready, ...[...imgs, ...extra].map((u) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = u }))]).then(() => { window.__scene.ready = true; setTimeout(play, 400) })
})()
</script>
'''
scene = (
    SCENE.replace('__FRAMES__', json.dumps(FRAMES))
    .replace('__STORE__', json.dumps(STORE))
    .replace('__HEADLINE__', json.dumps(B_HEAD))
    .replace('__HERO_BUILT__', json.dumps(HERO_BUILT))
    .replace('__CARD__', json.dumps(f'<div class="hd">{NAV}{HERO_BUILT}</div>'))
    .replace('__A__', A)
)
(here / 'hero.html').write_text(src.replace('</body>', scene + '\n</body>', 1))
print('wrote hero.html')
