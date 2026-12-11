---
name: forge-components
description: Use in Artifacts when making or rebuilding components (from the site, from sketched frames, or from scratch), making an element a component, adding or changing a component or its variants, or writing a component file. Covers the component file format, primitives before composites, and matching the site's real components.
---

# Components in Artifacts

Components are reusable pieces of a sketch (button, input, badge, card, header, footer, product card…), each in `.forge/artifacts/components/<name>.html` (lower-case name, dashes). Frames use one as a tag: `<c-button variant="secondary" label="Add to cart"></c-button>`. Forge draws it inside the frame (so style.css applies), keeps a sheet of it on the board's Components page, and redraws every use when the file changes.

## Before anything

Components are built on the site style. If `.forge/artifacts/frames/style.css` doesn't exist, follow the forge-styles skill first and make it.

## The component file

```html
<!-- component name="Button" kind="primitive" source="src/components/ui/button.tsx" defaults="label=Buy now;href=#" -->
<template variant="primary"><a class="btn" href="{href}">{label}</a></template>
<template variant="secondary"><a class="btn-secondary" href="{href}">{label}</a></template>
<style>/* only CSS the component needs that style.css doesn't have */</style>
```

- First line: `name` (shown on the board), `kind` (`primitive` or `composite`), `source` (the project file it mirrors, if any), `defaults` (property values used when a frame leaves them out, `key=value` separated by `;`).
- One `<template variant="…">` per variant. The first is the default.
- Properties are `{name}` placeholders in the templates (`{label}`, `{price}`, `{image}`). `{content}` is whatever the frame puts inside the tag.
- An optional `<style>` outside the templates. Use style.css variables and classes, never fixed colours or fonts.
- Plain HTML: no JSX or template syntax other than `{name}` placeholders.

## Every piece you find, primitives first

There is no fixed list and no fixed number. Make a component of every piece that repeats or could be reused, as many as the site and the frames have: three on a tiny site, forty on a big one.

- Primitives: the smallest pieces, like buttons, links, fields, selects, checkboxes, switches, badges, tags, avatars, icons in a frame, cards, text styles. Whatever the site uses.
- Composites: everything bigger built from them, like a header, nav, footer, hero, feature row, testimonial, product or pricing card, FAQ item, form, banner, and any other block that repeats or could. They use primitives as tags inside their templates (`<c-button variant="ghost" label="{cta}"></c-button>`), so changing a primitive changes everything built from it.

## Where they come from

Use whatever exists, in this order:

1. The site's code and how the browser draws it (below).
2. The frames on the board: pieces drawn in sketches that repeat or could be reused. On an empty or new site this is the main source.
3. Neither yet (a blank project, nothing sketched): make a starter set from the site style and the direction the person gave, and say so.

After making them, swap the matching markup in the person's frames for the tags, keeping each frame where it is and looking the same.

## The Components page

Forge draws a sheet for each component on the board's Components page. Don't write frames there, don't make a frame that shows the components, and don't move the person's frames.

## Rebuilding the site's components

1. Find every component and repeated piece, not a set list: read how the project defines its components: component files with their props and variants (like shadcn's `cva`), UI-library themes, and in template sites the repeated classes and partials.
2. When given, read `.forge/artifacts/briefs/site-components.json`: how the browser really draws them (markup, computed look, hover and focus rules).
3. Match that look exactly using style.css variables. Add a variable to style.css when the site has a value it's missing; don't hard-code it in the component.
4. Give each component every variant the code supports (`variant`, `size`, `tone`, boolean props like `disabled` or `loading` when they change the look). Set `source` to the real file.
5. Write primitives first, then composites.
6. Keep components the person changed on the board, unless they're missing variants.
7. Say in a short list what you made, and what you couldn't rebuild and why (no example on the page, drawn on a canvas, inside an iframe).

## Making an element a component

Write its component file (a fitting name, variants, properties for its text and images), then replace that element in its frame with the tag.

## Changing a component

A change to a component's look ("rounder buttons", "a ghost variant") goes in its component file, never in the frames that use it. Never edit the `cmp-*.html` sheets in frames/: Forge writes them.
