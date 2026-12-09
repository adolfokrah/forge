"""Builds hero.html: the Forge prototype's workspace, with a premium shop in the
preview and a scripted chat that adds a Bestsellers section. Run: python3 build-hero.py"""
from pathlib import Path

here = Path(__file__).parent
src = (here / '../../../prototype/index.html').read_text()
# Load the prototype's own files (logo, icons) from its folder; our photos by path from there.
src = src.replace('<head>', '<head>\n<base href="../../../prototype/">', 1)
A = '../apps/website/scenes/assets/'

STORE = f'''
<div class="mt">
  <div class="mt-bar">Free shipping over $80 &nbsp;·&nbsp; Made by hand in our Accra studio</div>
  <nav class="mt-nav">
    <span class="mt-links"><span>Shop</span><span>Collections</span><span>Journal</span><span>Studio</span></span>
    <span class="mt-logo">MAISON&nbsp;TERRE</span>
    <span class="mt-icons"><span>Search</span><span>Account</span><span class="mt-cart">Cart <b id="mt-count">2</b></span></span>
  </nav>
  <section class="mt-hero">
    <div class="mt-hero-copy">
      <span class="mt-eyebrow">New collection · Winter 26</span>
      <h1>Shaped by hand,<br><em>made to be used.</em></h1>
      <p>Small-batch stoneware for slow mornings and long dinners. Every piece is thrown, glazed and fired in our studio.</p>
      <div class="mt-ctas"><span class="mt-btn">Shop the collection</span><span class="mt-link">Visit the studio →</span></div>
    </div>
    <div class="mt-hero-img" style="background-image:url({A}hero.jpg)"></div>
  </section>
  <section class="mt-cats">
    <div class="mt-cat" style="background-image:url({A}clay-vases.jpg)"><span>Vases</span></div>
    <div class="mt-cat" style="background-image:url({A}stacked-cups.jpg)"><span>Cups &amp; mugs</span></div>
    <div class="mt-cat" style="background-image:url({A}plates.jpg)"><span>Tableware</span></div>
  </section>
</div>'''

BEST = f'''<section class="mt-best">
  <div class="mt-best-head"><h2>Bestsellers</h2><span class="mt-link">Shop all →</span></div>
  <div class="mt-grid">
    <div class="mt-card"><div class="mt-ph" style="background-image:url({A}ring-vase.jpg)"><span class="mt-add">Add to cart</span></div><b>Lune vase</b><span>Sand stoneware</span><i>$68</i></div>
    <div class="mt-card"><div class="mt-ph" style="background-image:url({A}speckled-cup.jpg)"><span class="mt-tag">New</span><span class="mt-add">Add to cart</span></div><b>Granite cup</b><span>Speckled glaze</span><i>$28</i></div>
    <div class="mt-card"><div class="mt-ph" style="background-image:url({A}ribbed-vase.jpg)"><span class="mt-add">Add to cart</span></div><b>Fold vessel</b><span>Ribbed, matte white</span><i>$84</i></div>
    <div class="mt-card"><div class="mt-ph" style="background-image:url({A}bowl.jpg)"><span class="mt-add">Add to cart</span></div><b>Morning bowl</b><span>Set of two</span><i>$46</i></div>
  </div>
</section>'''

SCENE = r'''
<!-- ===== Hero scene (recorded to video by record.mjs) ===== -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
.proto-nav, .modal-overlay { display: none !important; }
* { cursor: none !important; }
.scene-caret { display: inline-block; width: 1.5px; height: 1.1em; background: var(--fg-strong, #fff); vertical-align: -2px; animation: sc-blink 1s steps(1) infinite; }
@keyframes sc-blink { 50% { opacity: 0; } }
.scene-typed { min-height: 56px; padding: 10px 10px 2px; font-size: var(--fs); color: var(--fg-strong, #fff); white-space: pre-wrap; }
.scene-in { animation: sc-in .35s ease-out both; }
@keyframes sc-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }

/* Maison Terre: the shop in the preview */
#stage .site-frame { background: #f4efe8; }
.mt { --ink: #1f1a16; --soft: #6f6258; --line: #e3d9cd; --cream: #f4efe8; font-family: Inter, system-ui, sans-serif; color: var(--ink); background: var(--cream); }
.mt-bar { background: var(--ink); color: #efe6db; text-align: center; font-size: 11px; letter-spacing: .04em; padding: 7px; }
.mt-nav { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; padding: 18px 40px; border-bottom: 1px solid var(--line); font-size: 12.5px; }
.mt-links, .mt-icons { display: flex; gap: 22px; color: var(--soft); }
.mt-icons { justify-content: flex-end; }
.mt-logo { font-family: "Cormorant Garamond", Georgia, serif; font-size: 22px; letter-spacing: .28em; font-weight: 500; }
.mt-cart b { display: inline-grid; place-items: center; min-width: 18px; height: 18px; margin-left: 4px; border-radius: 9px; background: var(--ink); color: #fff; font-size: 10.5px; font-weight: 600; transition: transform .3s; }
.mt-cart b.bump { transform: scale(1.35); }
.mt-hero { display: grid; grid-template-columns: 1fr 1.05fr; min-height: 420px; }
.mt-hero-copy { padding: 64px 48px 56px 40px; display: flex; flex-direction: column; justify-content: center; }
.mt-eyebrow { font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--soft); }
.mt-hero h1 { font-family: "Cormorant Garamond", Georgia, serif; font-weight: 400; font-size: 54px; line-height: 1.02; letter-spacing: -.01em; margin: 16px 0 18px; }
.mt-hero h1 em { font-style: italic; color: #8a5a3c; }
.mt-hero p { font-size: 14.5px; line-height: 1.65; color: var(--soft); max-width: 40ch; margin: 0 0 28px; }
.mt-ctas { display: flex; align-items: center; gap: 22px; }
.mt-btn { background: var(--ink); color: #fff; padding: 13px 22px; font-size: 12.5px; letter-spacing: .04em; border-radius: 2px; }
.mt-link { font-size: 12.5px; color: var(--ink); border-bottom: 1px solid var(--ink); padding-bottom: 2px; }
.mt-hero-img { background-size: cover; background-position: center; }
.mt-cats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; padding: 40px 40px 48px; }
.mt-cat { position: relative; height: 210px; background-size: cover; background-position: center; border-radius: 2px; overflow: hidden; }
.mt-cat::after { content: ""; position: absolute; inset: 0; background: linear-gradient(transparent 50%, rgb(0 0 0 / .45)); }
.mt-cat span { position: absolute; left: 18px; bottom: 16px; z-index: 1; color: #fff; font-family: "Cormorant Garamond", Georgia, serif; font-size: 24px; }
.mt-ghost { margin: 0 40px 48px; height: 150px; border: 1.5px dashed #cdbfae; border-radius: 4px; display: grid; place-items: center; color: #a08f80; font-size: 13px; }
.mt-best { padding: 8px 40px 56px; }
.mt-best-head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 20px; }
.mt-best h2 { font-family: "Cormorant Garamond", Georgia, serif; font-weight: 400; font-size: 36px; margin: 0; }
.mt-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; }
.mt-card { display: flex; flex-direction: column; gap: 3px; font-size: 13px; opacity: 0; transform: translateY(16px); transition: opacity .5s ease, transform .5s ease; }
.mt-card.on { opacity: 1; transform: none; }
.mt-card b { font-weight: 500; margin-top: 10px; }
.mt-card span { color: var(--soft); font-size: 12px; }
.mt-card i { font-style: normal; font-weight: 500; margin-top: 2px; }
.mt-ph { position: relative; aspect-ratio: 4 / 5; background-size: cover; background-position: center; border-radius: 2px; overflow: hidden; }
.mt-tag { position: absolute; top: 10px; left: 10px; background: #fff; color: var(--ink) !important; font-size: 10.5px !important; letter-spacing: .06em; padding: 3px 8px; border-radius: 2px; }
.mt-add { position: absolute; left: 10px; right: 10px; bottom: 10px; background: rgb(255 255 255 / .94); color: var(--ink) !important; text-align: center; padding: 9px; font-size: 12px !important; letter-spacing: .04em; border-radius: 2px; opacity: 0; transform: translateY(6px); transition: opacity .25s, transform .25s; }
.mt-card.hover .mt-add { opacity: 1; transform: none; }
.mt-add.pressed { background: var(--ink); color: #fff !important; }
/* The AI's pointer, as Forge shows it in the preview */
.ai-pointer { position: absolute; z-index: 20; width: 22px; height: 22px; pointer-events: none; transition: left .7s cubic-bezier(.3,.7,.2,1), top .7s cubic-bezier(.3,.7,.2,1); filter: drop-shadow(0 1px 2px rgb(0 0 0 / .4)); }
.ai-badge { position: absolute; top: 10px; left: 50%; transform: translateX(-50%); z-index: 21; display: flex; align-items: center; gap: 8px; height: 26px; padding: 0 12px; border-radius: 13px; background: #0078d4; color: #fff; font: 12px var(--font-ui); box-shadow: 0 2px 8px rgb(0 0 0 / .3); }
.ai-badge i { width: 7px; height: 7px; border-radius: 50%; background: #fff; animation: sc-blink 1.2s ease-in-out infinite; }
</style>
<script>
(() => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const $ = (s, r = document) => r.querySelector(s)
  window.__scene = { done: false }

  try { setTheme('dark') } catch (e) {}
  go('workspace', 'preview')
  document.querySelector('#tb-crumb') && (document.querySelector('#tb-crumb').textContent = 'maison-terre')
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let t; (t = walk.nextNode()); ) {
    if (t.nodeValue.includes('Cashiar, Supabase')) t.nodeValue = t.nodeValue.replace('Cashiar, Supabase', 'Cashiar, Neon')
    if (/^\s*brewline\s*$/i.test(t.nodeValue)) t.nodeValue = 'maison-terre'
  }

  // The chat so far: the shop was built in an earlier message.
  const scroll = $('#chat .chat-scroll')
  scroll.innerHTML = `
    <div class="msg"><div class="msg-head"><span class="avatar user">AO</span>You</div>
      <div class="msg-body"><div class="user-bubble">Build an online shop for Maison Terre, our handmade ceramics studio. Calm, elegant, lots of space. Use our product photos.</div></div></div>
    <div class="msg"><div class="msg-head"><span class="avatar agent"><i class="codicon codicon-sparkle"></i></span>Claude Code <span class="muted" style="font-weight:400;font-size:12px">· 1m 12s</span></div>
      <div class="msg-body">
        <details class="steps"><summary><i class="codicon codicon-chevron-right"></i><span style="flex:none">9 steps</span><span class="muted">· built the home page, shop and cart</span></summary></details>
        <p>Maison Terre is live in the preview: a quiet cream palette, Cormorant headings and your photos front and centre.</p>
        <ul><li>Home page with the winter collection</li><li>Shop by category: vases, cups, tableware</li><li>Cart and checkout through Cashiar</li></ul>
      </div></div>
    <div class="checkpoint-line">Saved as version 5 · <a>View</a> · <a>Restore</a></div>`
  $('#chat .ctx-chips')?.remove()
  const send = $('#chat .send-btn')
  send.removeAttribute('style'); send.title = 'Send'
  send.innerHTML = '<i class="codicon codicon-arrow-up"></i>'
  const box = $('#chat .prompt-box textarea')
  const typed = document.createElement('div')
  typed.className = 'scene-typed'
  box.replaceWith(typed)

  // The shop in the preview.
  const frame = $('#stage .site-frame')
  frame.innerHTML = __STORE__
  const shop = $('.mt', frame)
  const stage = $('#stage')
  stage.style.position = 'relative'

  const step = (icon, text, spin) => {
    const row = document.createElement('div')
    row.className = 'tool-row scene-in'
    row.innerHTML = `<i class="codicon ${spin ? 'codicon-loading codicon-modifier-spin' : icon}"></i><span class="step">${text}</span>`
    return row
  }

  async function play() {
    await wait(900)
    const ask = 'Add a Bestsellers section with four products and quick add-to-cart buttons.'
    for (let i = 1; i <= ask.length; i++) {
      typed.innerHTML = ask.slice(0, i).replace(/&/g, '&amp;') + '<span class="scene-caret"></span>'
      await wait(ask[i - 1] === ' ' ? 50 : 30 + Math.random() * 26)
    }
    await wait(450)
    send.style.transform = 'scale(.9)'; await wait(120); send.style.transform = ''
    typed.innerHTML = '<span class="scene-caret"></span>'

    const you = document.createElement('div')
    you.className = 'msg scene-in'
    you.innerHTML = '<div class="msg-head"><span class="avatar user">AO</span>You</div><div class="msg-body"><div class="user-bubble"></div></div>'
    you.querySelector('.user-bubble').textContent = ask
    scroll.append(you)
    const ai = document.createElement('div')
    ai.className = 'msg scene-in'
    ai.innerHTML = '<div class="msg-head"><span class="avatar agent"><i class="codicon codicon-sparkle"></i></span>Claude Code</div><div class="msg-body"><div class="tool"></div><div class="thinking"><i class="codicon codicon-loading codicon-modifier-spin"></i><span class="shimmer">Reading the shop…</span></div></div>'
    scroll.append(ai)
    scroll.scrollTo({ top: scroll.scrollHeight, behavior: 'smooth' })
    const tool = $('.tool', ai)
    const think = $('.thinking .shimmer', ai)
    await wait(1000)

    tool.append(step('codicon-database', 'Read your 4 bestsellers from Cashiar'))
    think.textContent = 'Designing the product cards…'
    await wait(800)
    const making = step('', 'Creating the Bestsellers section', true)
    tool.append(making)
    think.textContent = 'Writing the product grid…'

    const ghost = document.createElement('div')
    ghost.className = 'mt-ghost scene-in'
    ghost.textContent = 'Bestsellers section is being written…'
    shop.append(ghost)
    ghost.scrollIntoView({ behavior: 'smooth', block: 'center' })
    await wait(1500)

    const best = document.createElement('div')
    best.innerHTML = __BEST__
    const section = best.firstElementChild
    ghost.replaceWith(section)
    section.scrollIntoView({ behavior: 'smooth', block: 'center' })
    const cards = [...section.querySelectorAll('.mt-card')]
    for (const c of cards) { await wait(230); c.classList.add('on') }
    making.innerHTML = '<i class="codicon codicon-add"></i><span class="step">Created the Bestsellers section</span>'
    await wait(500)

    // Forge checks its own work in the preview, like a visitor.
    const badge = document.createElement('div')
    badge.className = 'ai-badge scene-in'
    badge.innerHTML = '<i></i>Forge is using the preview'
    stage.append(badge)
    const pointer = document.createElement('div')
    pointer.className = 'ai-pointer'
    pointer.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M4 2l16 9-7 2-3 7z" fill="#0078D4" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>'
    const sr = stage.getBoundingClientRect()
    pointer.style.left = sr.width * 0.5 + 'px'; pointer.style.top = sr.height * 0.25 + 'px'
    stage.append(pointer)
    think.textContent = 'Checking it in the preview…'
    await wait(400)
    const target = cards[1]
    const add = $('.mt-add', target)
    const pr = target.querySelector('.mt-ph').getBoundingClientRect()
    pointer.style.left = (pr.left - sr.left + pr.width / 2) + 'px'
    pointer.style.top = (pr.bottom - sr.top - 26) + 'px'
    await wait(500)
    target.classList.add('hover')
    await wait(500)
    tool.append(step('codicon-inspect', 'Clicked “Add to cart” in the preview'))
    add.classList.add('pressed'); add.textContent = 'Added ✓'
    const count = $('#mt-count', shop)
    count.textContent = '3'; count.classList.add('bump')
    await wait(300); count.classList.remove('bump')
    await wait(600)
    tool.append(step('codicon-device-mobile', 'Checked the phone layout'))
    await wait(500)
    badge.remove(); pointer.remove()

    $('.thinking', ai).remove()
    const p = document.createElement('p')
    p.className = 'scene-in'
    p.textContent = 'Added Bestsellers under the categories with your four top pieces. I tried “Add to cart” in the preview: the cart updates to 3.'
    $('.msg-body', ai).append(p)
    const saved = document.createElement('div')
    saved.className = 'checkpoint-line scene-in'
    saved.innerHTML = 'Saved as version 6 · <a>View</a> · <a>Restore</a>'
    scroll.append(saved)
    scroll.scrollTo({ top: scroll.scrollHeight, behavior: 'smooth' })
    await wait(2600)
    window.__scene.done = true
  }
  // Photos and fonts first, so the first frame is final.
  const imgs = [...new Set([...document.querySelectorAll('[style*="background-image"]')].map((e) => getComputedStyle(e).backgroundImage.slice(5, -2)))]
  Promise.all([document.fonts.ready, ...imgs.map((u) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = u }))]).then(() => { window.__scene.ready = true; setTimeout(play, 400) })
})()
</script>
'''
import json
scene = SCENE.replace('__STORE__', json.dumps(STORE)).replace('__BEST__', json.dumps(BEST))
(here / 'hero.html').write_text(src.replace('</body>', scene + '\n</body>', 1))
print('wrote hero.html')
