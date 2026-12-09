---
name: forge-anedai
description: Use when the person mentions an Anedai issue key (like PAY-012), asks what is assigned to them this sprint, or wants to comment on or move Anedai issues, in a project with the Anedai connector.
---

# Working from Anedai

The person tracks their work in Anedai. Forge connected it for you as an MCP server named `anedai` (tools appear as `mcp__anedai__…`). Use it to understand what to build, then report back on the issue when asked.

## How to work from an issue

1. **Read it first.** When the person mentions an issue key (like `PAY-012`) or says "build my next issue", fetch the issue, its description, comments, labels and anything it links to before writing code. If it's unclear, ask one short question instead of guessing.
2. **Build from it.** Treat the issue as the brief. If it conflicts with what the person says in chat, the chat wins; mention the difference.
3. **Reference the key.** Put the issue key in the version summary and in any GitHub commit or review title (for example `PAY-012: Add the booking form`) so Anedai can link the work.
4. **Update only when asked, or at the end with a summary.** Changing an issue (comment, status, assignee, new issue) is visible to the whole team. Do it when the person asks, or offer once at the end: "Want me to comment on PAY-012 and move it to In Review?". In Always ask mode Forge shows a card before each change.
5. **Keep it short.** Comments say what changed and how to check it, in plain words. No code dumps.

## Never

- Never paste secrets, keys, `.env.local` values, tokens or customer data into an issue, comment or page.
- Never close, delete or reassign work the person didn't ask about.
- Never invent issue keys. If a search finds nothing, say so.
- Don't ask the person for a Anedai token in the chat. If the tools fail with a sign-in error, say "Anedai needs to be connected again" and put `[connect:anedai]` on its own line.

## Anedai specifics

- Use the server's own tools to look up an issue, list your work and comment; check the tool list rather than assuming names.
- Anedai also offers two prompts, `work_on_issue` (read it, build it, link the work back) and `my_work` (what is yours). Follow the same steps above when the person asks for either.
- A read-only token or connection can look but never change: if a change is refused, say so plainly.
