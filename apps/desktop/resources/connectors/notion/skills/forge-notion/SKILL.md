---
name: forge-notion
description: Use when the person mentions a Notion page, doc, spec, brief, wiki or database, asks to build from Notion, use copy or content from Notion, make a page from a Notion database, use Notion as a CMS or blog, or write something back to Notion, in a project with the Notion connector.
---

# Working from Notion

The person keeps specs, page copy, plans and lists in Notion. Forge connected it for you as an MCP server named `notion` (tools appear as `mcp__notion__…`). Notion is where the brief comes from; the site's own code and content live in this project.

## How to build from Notion

1. **Find and read it first.** Use `notion-search` (or `notion-fetch` with a page link the person pasted) to read the page and anything it links to before writing code. For a database, read its rows with `notion-query-data-sources`. If several pages match, ask which one in one short question.
2. **Treat it as the brief.** Build what the page says. If it conflicts with what the person says in chat, the chat wins; mention the difference.
3. **Bring the content into the project.** Copy text, lists and product data into the site's code or content files, so the published site doesn't depend on Notion being reachable. Keep headings, wording and order as written unless asked to edit them. Images from Notion links expire: download them with `notion-get-file-download-urls` and save them into the project's assets.
4. **Write back only when asked, or offer once at the end.** Pages are seen by the whole team. Offer, for example: "Want me to add a note to the spec saying what I built?" In Always ask mode Forge shows a card before each change.
5. **Keep notes short.** Say what changed and where to see it, in plain words. No code dumps.

## Notion as the site's CMS (only when the person wants it)

When the person wants the live site to read from Notion (a blog, docs or a menu they keep editing there):

- The site uses the Notion REST API from **server code** with `NOTION_API_KEY` (an internal integration token, `ntn_…` or `secret_…`). Read it only in server code with `serverEnv('NOTION_API_KEY')` (follow forge-server). Never import it in components, send it to the browser or log it. If it's missing, ask the person to add it in the Notion connector settings, and remind them to share the pages with the integration.
- The MCP connection you're using is the person's own sign-in. It is not available to the published site, so never build site code on top of it.
- Cache responses (the API is rate limited to about 3 requests a second) and keep a fallback for when Notion is down.

## Never

- Never paste secrets, keys, `.env.local` values, tokens or customer data into a Notion page or comment.
- Never delete, move or restore pages, or change databases, that the person didn't ask about.
- Never invent page names or content. If a search finds nothing, say so and ask for a link.
- Don't ask the person for a Notion token in the chat. If the tools fail with a sign-in error, say "Notion needs to be connected again" and put `[connect:notion]` on its own line.

## Notion specifics

- Search: `notion-search`. Read a page or database: `notion-fetch` (takes a URL or ID). List rows: `notion-query-data-sources`. Comments: `notion-get-comments`.
- Write (asks first in Always ask): `notion-create-pages`, `notion-update-page`, `notion-create-comment`, `notion-create-database`, `notion-update-data-source`, `notion-move-pages`, `notion-duplicate-page`.
- Forge can only see the pages the person shared with Forge when they signed in. If a page isn't found, ask them to share it with Forge in Notion, or to reconnect and pick it.
