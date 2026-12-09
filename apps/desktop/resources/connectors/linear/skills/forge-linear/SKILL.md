---
name: forge-linear
description: Use when the person mentions a Linear issue key (like ENG-123), asks to build or fix "my next issue", asks what is assigned to them, or wants to comment on, move or create Linear issues, in a project with the Linear connector.
---

# Working from Linear

The person tracks their work in Linear. Forge connected it for you as an MCP server named `linear` (tools appear as `mcp__linear__…`). Use it to understand what to build, then report back on the issue when asked.

## How to work from an issue

1. **Read it first.** When the person mentions an issue key (like `ENG-123`) or says "build my next issue", fetch the issue, its description, comments, labels and anything it links to before writing code. If it's unclear, ask one short question instead of guessing.
2. **Build from it.** Treat the issue as the brief. If it conflicts with what the person says in chat, the chat wins; mention the difference.
3. **Reference the key.** Put the issue key in the version summary and in any GitHub commit or review title (for example `ENG-123: Add the booking form`) so Linear can link the work.
4. **Update only when asked, or at the end with a summary.** Changing an issue (comment, status, assignee, new issue) is visible to the whole team. Do it when the person asks, or offer once at the end: "Want me to comment on ENG-123 and move it to In Review?". In Always ask mode Forge shows a card before each change.
5. **Keep it short.** Comments say what changed and how to check it, in plain words. No code dumps.

## Never

- Never paste secrets, keys, `.env.local` values, tokens or customer data into an issue, comment or page.
- Never close, delete or reassign work the person didn't ask about.
- Never invent issue keys. If a search finds nothing, say so.
- Don't ask the person for a Linear token in the chat. If the tools fail with a sign-in error, say "Linear needs to be connected again" and put `[connect:linear]` on its own line.

## Linear specifics

- Find issues with `list_issues` / `list_my_issues` (filter by team, cycle, state or assignee) and read one with `get_issue`; comments with `list_comments`.
- States are per team: look them up with `list_issue_statuses` before moving an issue, and use the team's own name for it (for example "In Review").
- Issue keys look like `TEAM-123`; branch names Linear suggests can be used for GitHub reviews.
