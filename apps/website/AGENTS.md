# Forge website: design notes

Dark, quiet, Linear/Resend-like. Keep new pages consistent with these.

## Name
- The website calls the product ForgeAi (exactly that spelling, also at the start of a sentence). Only what names the installed app keeps "Forge": installer files (Forge.dmg, Forge-Setup.exe), the app in Applications or the Start menu ("Open Forge"), app menu paths and button labels (Settings › Forge, "Let Forge fix it"), and everything inside the drawings of the app (the hero Forge window, feature cards, install art).

## Stack and speed
- Astro, built to static pages (src/pages/*.astro, wrapped in src/layouts/Layout.astro with each page's title and description). Forge publishes dist/ as plain files: no server code.
- Sections are React components rendered to HTML at build time. Only parts people interact with load React, as islands: download buttons (client:afterpaint in the nav and hero, client:visible lower down), the feature showcase (client:visible), the hero tower (client:media, desktop only), the install page (client:only) and the hero Forge window (client:afterpaint). client:afterpaint is our own directive (src/directives/after-paint.ts, added in astro.config.mjs): the island's code is fetched only after the first paint, so React never competes with the hero on phones. Use it, not client:idle or client:load, for anything in the first screen.
- A React component inside another React component can't be its own island, so sections holding a download button are .astro files (SiteNav, SiteFooter, Hero, Pricing, FinalCta, ClosingPanel).
- The hero Forge window (AppMockLazy) is rendered as a same-size placeholder in the HTML; its island starts after the first paint (client:afterpaint, never client:only or client:idle, so React stays out of the first paint) and loads the real window once the page has loaded and it is near the screen. The feature cards draw their contents once their section's island starts (useMounted). Keep heavy photos and fonts out of the first load.
- Fonts are self-hosted with Fontsource (Geist, Google Sans Flex, Instrument Serif, Archivo Black); no Google Fonts links. The Geist file is preloaded in the layout. Instrument Serif and Archivo Black (the example sites in the gallery) are only switched on when the gallery comes near (--ms-serif / --ms-display in showcase.css, .fonts-on set by src/scripts/gallery-fonts.ts), so they never load with the first screen; use those variables, not the font names, in showcase.css.
- Every image is WebP (the site and the Design board frames), except favicon.png and apple-touch-icon.png, which browsers and iPhones expect as PNG. Drop a new JPEG or PNG in public/, run pnpm images to make its WebP (photos are capped at the width the site needs), point the code at the .webp and delete the original.
- Every hero fade-in (.blur-in) starts faint (opacity 0.2), never invisible, so the browser counts the hero text as painted at once (Largest Contentful Paint). Text that starts at opacity 0 only counts when its fade ends, which cost about 3 seconds on phones.
- Check speed with Lighthouse (mobile) on a production build (pnpm build, then astro preview). The home page scores 100 on phone and desktop; nothing may load before the first paint except the page, its inline CSS, the Geist font and the small hero logos.

## Colour (Tailwind theme tokens in src/styles.css)
- ink #070707 (page), ink-2 #0f0f0f, ink-3 #171717 (raised surfaces), line #222222
- paper #ededed (text), muted #a0a0a0, faint #858585 (small print)
- brand #3b9bff, used sparingly (small tags only)

## Type
- Geist only (300 for big headings, 400/500 for UI). Headings: font-light, tight tracking (-0.03 to -0.045em), leading ~1.
- Hero: split layout, text left (h1 44px phone, 60px tablet, 80px desktop) and the spinning block tower right; below it, the Forge window (AppMock in src/components/app-mock): the desktop app redrawn in HTML at 1760x1050 (chat 460 wide, the shop zoomed out to 80% so more shows; the box is up to 1520px wide) in the app's default look, Graphite · Dark · Flat (grey sidebar, chat and panel as flat columns split by a hairline, Geist; colours as --am-* in src/app-mock.css, the same as the app's Graphite palette), showing the Strada sneaker shop (src/strada.css, photos in public/app-mock/; its pages have desktop and phone frames on the board, the phone layout comes from a container query on .sd, and frame heights in src/content/app-mock.ts must match each page's real height). Visitors click through it: chats (each keeps its own AI, model, thinking and permission level, with its AI's tile in the sidebar, like the app), model and permission menus, the Projects and Connectors pages from the sidebar, the grey Design canvas (drag to pan, pick a frame, zoom) and the working shop preview. Shrunk to fit on tablets and desktops; on phones it shows at 75% (readable) and its box scrolls sideways, edge to edge. Keep it matching the real app when the app's look changes.
- Body 16 to 19px, muted colour, line-height ~1.6, max ~52ch.

## Layout and shape
- Content width max-w-6xl (1152px); the hero Forge window is wider, up to 1520px, side padding 20px / 32px (sm+). Header uses the same width.
- Radii: buttons 8px, cards 12px, prompt box 16px, pills full.
- Primary button: paper background, ink text, 44px tall. Secondary: 1px line border, paper text.

## Motion
- Hero text blurs in word by word on load (.blur-in with --d delays); sections fade up from a blur on scroll ([data-reveal]).
- The hero Forge window stands straight (no tilt), has the Mac window buttons in its sidebar (no extra frame around it), and never animates by itself.
- Always respect prefers-reduced-motion.

## Shared pieces (src/components/site/, one component per file)
- Every page uses SiteNav (Features, Pricing, About, GitHub stars, download button) and SiteFooter.
- Download buttons never link to files directly: they go to /install?os=…&download=1, which starts the file and shows the install steps. Use installHref(os, file) (src/lib/install-links.ts) for new links. /install is only shown after a download click (remembered for the browser tab); opened on its own it redirects home, and it is noindex. The footer "Download" link works like the buttons (install page for this computer); only phones fall back to /#download.
- ClosingPanel: the rounded ink-2 panel with "Bring the first sentence…" and both buttons, for the end of inner pages.
- Motion helpers: BlurWords (src/components/BlurWords.tsx) and the scroll reveal (src/scripts/reveal.ts, started in the layout).

## Inner pages
- About (/about): centred opening (eyebrow, h1 96px max 14ch, lead 52ch); photo (560px, radius 12) beside the story at 5fr / 6fr with a 2px paper-coloured left-border pull quote at 30px light; three big facts (56px light) in a lined grid; ClosingPanel.
- Install (/install?os=mac|windows|linux): centred title, system switch (rounded segmented control on ink-2), three step cards (260px drawing area on a soft radial ink gradient, then number, title, text), then "Download didn't start?" with every file.
- Photos are saved as WebP in public/<page>/ with a CREDITS.md next to them; never hotlink.

## Hero window details
- The Strada shop's open page and bag live in AppMock (useStradaShop), not in the preview tab, so a chat card (Shop, Product, Bag) opens the page it shows, not only the tab.
- A Design card in a chat opens the Design tab only; the board keeps its own page picker (MockBoard).
