---
name: forge-styles
description: Use in Artifacts when making, matching, updating or changing the site style (style.css and the Site style frame), and before sketching when style.css doesn't exist yet. Copies the project's real look into one stylesheet every frame shares.
---

# The site style in Artifacts

`.forge/artifacts/frames/style.css` holds the project's look for sketches. Every frame links it in its `<head>` (`<link rel="stylesheet" href="style.css">`) and uses its variables and classes, so sketches look like the real site. It is the one place for the look: changing a colour in it changes every frame.

## What goes in style.css

- A first comment saying it mirrors the live site and which files it comes from.
- Fonts, with the Google Fonts `@import` (or the same font from a CDN).
- `:root` CSS variables, each with a short comment on where it's used:
  - **Colour**: page, surfaces, borders, text, muted text, brand, accent, and success/warning/danger if the site has them.
  - **Type**: families, the size scale (display, h1–h4, lead, body, small, tiny), weights, line heights, letter spacing.
  - **Shape**: radii (button, input, card, pill), border widths, shadows.
  - **Space**: the spacing scale, section padding, content max width.
  - **Motion**: durations and easing, if the site animates.
- Both themes if the site has dark and light, switched the way the site switches them.
- Base rules (`body`, links, headings) and classes for the shared patterns: `.wrap`, `.display`, `.h1`–`.h4`, `.lead`, `.body`, `.small`, `.eyebrow`, `.btn`, `.btn-secondary`, `.input`, `.textarea`, `.label`, `.card`, `.pill`, `.tag`, section padding. Use the site's own names when it has them.
- Plain CSS, no build step.

## Making or matching it from the site

1. Read the project's real styles, don't guess: the Tailwind theme (`@theme` in CSS or `tailwind.config.*`), CSS variables, global CSS, font links in the root layout, theme files, and the button, input and card components. Also AGENTS.md notes on the look.
2. Where the theme and the pages disagree, the pages win: they're what visitors see.
3. Copy the look faithfully. Don't invent a new one, and don't add tokens the site doesn't use.
4. Write `style.css`. If it already exists, update it from the site and keep the classes frames already use.
5. Make or update the Site style frame, `style-guide.html`:
   `<!-- frame name="Site style" size="desktop" group="Site style" height="1400" -->`
   It links `style.css` and shows, each as a labelled row: colour swatches (name, value, what it's for), the type scale in the real font with real copy, buttons, inputs, cards, pills and tags, radii and shadows, the spacing scale. Swatches and samples use the variables themselves (`background: var(--brand)`), never copied values, so the frame follows when style.css changes.
6. Make every frame follow it: link `style.css`, drop the frame's own copies of its variables, and use the variables instead of fixed colours and fonts.
7. Say in a short list the colours, fonts and radii you found, anything that disagreed between the theme and the pages, and how many frames now follow the style.

In a new, empty project: if frames are already sketched, take the look from them (the colours, fonts, radii and spacing they share). Otherwise make style.css from the direction the person chose (follow forge-design). Either way every frame then shares one look.

The style can be asked for from the Preview or the board, before or after components. It always lives in Artifacts until the person applies it to the site.

## Changing the style

Asked to change the site style (a colour, a font, corners, spacing), or anything in the Site style frame (a picked swatch, a retyped font name): edit `style.css` only, not the Site style frame's file. The frame shows the variables, so it follows.

## Rules for every frame

- Never redefine style.css variables in a frame, and never write their colours or fonts as fixed values: `var(--brand)`, not `#3b9bff`.
- A frame's own `<style>` adds only what's new in that idea.
