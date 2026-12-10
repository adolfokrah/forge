---
name: forge-context7
description: Use before writing or fixing code that uses a library or framework (React, Vite, TanStack Start, Tailwind, Drizzle, Better Auth, Stripe, Hono and so on), when upgrading a library, or when an error looks like a changed API, in a project with the Context7 connector.
---

# Up-to-date docs with Context7

Forge connected Context7 as an MCP server named `context7` (tools appear as `mcp__context7__…`). It returns the current documentation and code examples for a library. Your memory of a library can be out of date; Context7 isn't.

## When to look things up

- Before using a library API you're not certain about, or one that changed between major versions (Tailwind 3 to 4, React Router, TanStack, Next.js, Drizzle, Better Auth, Vite plugins).
- When an error says a function, option or import doesn't exist.
- Before an upgrade: read the migration guide for the version you're moving to.
- Skip it for plain JavaScript, CSS and HTML, and for code you just read in the project.

## How

1. Check the version in `package.json` first.
2. `resolve-library-id` with the library's name to get its Context7 id (like `/tanstack/router`). Pick the result that matches the package, not a similarly named one.
3. `query-docs` with that id and a focused question ("server functions in TanStack Start", "Tailwind 4 theme variables"). Ask for the version in use when the docs cover several.
4. Write the code the way the docs show it. If the docs and the project disagree, follow the project's version and say why.

## Never

- Never send the person's code, keys, `.env.local` values or customer data in a query. Ask about the library, not the project.
- Don't paste long docs into the chat. Use them, and mention in one line which docs you followed when it matters.
- If Context7 is slow or over its limit, carry on from what you know and say so in one sentence; a free key in Connectors raises the limit.
