---
name: forge-mobbin
description: Use when the person mentions Mobbin, asks for design references or inspiration, wants a screen, flow or website section to look like real apps or sites (onboarding, sign-up, checkout, paywall, pricing, empty states, settings), asks how other apps do something, or wants screens saved to a Mobbin collection, in a project with the Mobbin connector.
---

# Designing from Mobbin

Mobbin is a library of real app and website screens. Forge connected it for you as an MCP server named `mobbin` (tools appear as `mcp__mobbin__…`). Use it as reference: it shows how well-made apps solve a screen, a flow or a section. The project's own design and code stay yours.

## How to use it

1. **Look before you design.** For a screen, flow or section the person asked for, search first: `search_screens` for one screen or state (a login, a paywall, an empty state), `search_flows` for steps in order (onboarding, checkout, account setup), `search_sections` for website parts (heroes, pricing, testimonials, navigation, footers). Name the platform (iOS, Android or web) and the kind of app when you know them.
2. **Pick a few, say why.** Choose two to four references that fit the person's product, and tell them in plain words what each does well ("Monzo asks for one thing per screen"). Don't dump a long list.
3. **Build in the project's own style.** Take the pattern (order of steps, what each screen asks, how plans are compared), not the other app's look, logo, copy or images. Use the project's colours, type and components. Never copy another company's brand, text or pictures into the site.
4. **Options go on the Design board.** When the person wants to compare ideas, sketch each reference-based option as its own frame, and name the app it learned from in the frame's name or note.
5. **Collections only when asked.** `list_collections` and `get_collection_contents` read what the person saved; use them when they mention a collection. Creating a collection, saving to one (`create_collection`, `save_content`) or commenting (`add_comment`) changes their Mobbin account: do it only when they ask, and in Always ask mode Forge shows a card first.

## Never

- Never put Mobbin screenshots into the site or the project's assets; they're other companies' work and for reference only.
- Never invent references. If a search finds nothing useful, say so and design from the brief.
- Don't ask the person for a Mobbin key in the chat. If the tools fail with a sign-in error, say "Mobbin needs to be connected again" and put `[connect:mobbin]` on its own line. If Mobbin says the plan doesn't include MCP, tell them it needs a paid Mobbin plan.
