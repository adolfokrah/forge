---
name: forge-atlassian
description: Use when the person mentions a Jira issue key (like PAY-012), a Confluence page or spec, asks what is assigned to them this sprint, or wants to comment on, transition or create Jira issues or edit Confluence pages, in a project with the Jira & Confluence connector.
---

# Working from Jira and Confluence

The person tracks their work in Jira and Confluence. Forge connected it for you as an MCP server named `atlassian` (tools appear as `mcp__atlassian__…`). Use it to understand what to build, then report back on the issue when asked.

## How to work from an issue

1. **Read it first.** When the person mentions an issue key (like `PAY-012`) or says "build my next issue", fetch the issue, its description, comments, labels and anything it links to before writing code. If it's unclear, ask one short question instead of guessing.
2. **Build from it.** Treat the issue as the brief. If it conflicts with what the person says in chat, the chat wins; mention the difference.
3. **Reference the key.** Put the issue key in the version summary and in any GitHub commit or review title (for example `PAY-012: Add the booking form`) so Jira and Confluence can link the work.
4. **Update only when asked, or at the end with a summary.** Changing an issue (comment, status, assignee, new issue) is visible to the whole team. Do it when the person asks, or offer once at the end: "Want me to comment on PAY-012 and move it to In Review?". In Always ask mode Forge shows a card before each change.
5. **Keep it short.** Comments say what changed and how to check it, in plain words. No code dumps.

## Never

- Never paste secrets, keys, `.env.local` values, tokens or customer data into an issue, comment or page.
- Never close, delete or reassign work the person didn't ask about.
- Never invent issue keys. If a search finds nothing, say so.
- Don't ask the person for a Jira and Confluence token in the chat. If the tools fail with a sign-in error, say "Jira and Confluence needs to be connected again" and put `[connect:atlassian]` on its own line.

## Jira and Confluence specifics

- Most tools need the Atlassian site (`cloudId`): get it once with `getAccessibleAtlassianResources` and reuse it.
- Read an issue with `getJiraIssue`; search with `searchJiraIssuesUsingJql` (for example `assignee = currentUser() AND sprint in openSprints()`); comments with `listJiraIssueComments`.
- If the issue links a Confluence page, read it with `getConfluenceContent` (or find it with `searchConfluence`) and treat it as the spec.
- Moving an issue goes through its workflow: look up the available transitions first, then use the one whose name matches what the person asked for.
