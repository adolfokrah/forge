---
name: forge-resend
description: Use when the site sends email - contact forms, sign-up or welcome emails, password resets, order receipts, notifications, newsletters and broadcasts - or when the person asks why an email didn't arrive or how to send from their own domain, in a project with the Resend connector.
---

# Sending email with Resend

The site sends email from its **server** with Resend's API. Follow forge-server for where server code lives (TanStack Start on Cloudflare Workers). Forge also connected Resend as an MCP server named `resend` (tools appear as `mcp__resend__…`) so you can check domains and what was sent.

## What is already set up

- `.env.local` has `RESEND_API_KEY` (`re_…`): a **server secret**. Read it only in server code with `serverEnv('RESEND_API_KEY')`. Never import it in components, send it to the browser or log it. Forge publishes it as a Worker secret and stops a publish if it finds the key in the site's files; keeping it in server code is what really protects it.
- `EMAIL_FROM` may be set (like `hello@theirdomain.com`). If it isn't, use `onboarding@resend.dev` while testing: Resend then only delivers to the account owner's own address. Tell the person, and point them to verifying a domain (below) before going live.

## Sending

Use the official `resend` package (it works on Workers) or a plain `fetch`:

```ts
// server only
import { Resend } from 'resend'

export async function sendEmail(to: string, subject: string, html: string, text: string) {
  const resend = new Resend(serverEnv('RESEND_API_KEY'))
  const { data, error } = await resend.emails.send({
    from: `Site name <${serverEnv('EMAIL_FROM') ?? 'onboarding@resend.dev'}>`,
    to,
    subject,
    html,
    text
  })
  if (error) throw new Error(error.message)
  return data?.id
}
```

## The rules

1. **Only from the server.** The browser calls the site's own server function or route; that code decides who gets what. Never let the browser choose the recipient of a contact form (the site owner's address is set on the server) or send arbitrary HTML.
2. **Stop abuse.** A public form that sends email gets abused. Validate input (zod), limit length, add a honeypot field, and rate-limit per visitor (for example in the database when Neon is added). Escape everything a visitor typed before putting it in HTML.
3. **One email per event.** Receipts and confirmations are sent after the event is saved (for payments, inside the same `fulfilOnce` step that marks the order paid), and pass an `Idempotency-Key` header (`resend.emails.send(..., { idempotencyKey })`) keyed by the order or user id, so retries don't send twice.
4. **Plain text too.** Include a `text` version with every `html` email. Keep the design simple: inline styles, a clear subject, the site's name in `from`.
5. **Sign-in emails** (verification, password reset) with Neon Auth: follow neon-auth for which emails it sends itself; only use Resend for the ones the site sends.
6. **Marketing email** (newsletters, broadcasts) needs the person's consent and an unsubscribe link. Use Resend audiences/segments and broadcasts, not a loop over customers.
7. **Limits:** Resend has a per-second rate limit and daily limits on the free plan. Batch sends with `resend.batch.send` (up to 100) and handle a 429 by waiting and retrying.

## Your own domain

Emails from a verified domain arrive; unverified ones don't. To set it up: `create-domain` (ask first), then show the person the DNS records from `get-domain` (SPF, DKIM, and MX for the return path) to add at their domain provider, then `verify-domain` once they've added them. Suggest a subdomain like `mail.theirdomain.com` or sending from `hello@theirdomain.com`. When it's verified, save `EMAIL_FROM` (Connectors → Resend).

## When an email didn't arrive

`list-emails` and `get-email` show each email's last event (delivered, bounced, complained). `list-logs` shows API errors. `list-suppressions` shows addresses Resend won't send to after a bounce or complaint. Explain the cause in plain words.

## Never

- Never send an email or broadcast from your own tools (`send-email`, `send-broadcast`) unless the person asks for that exact email; testing goes through the site's own code. In Always ask, Forge shows a card first.
- Never put the API key in a `VITE_` variable or browser code, and never paste it into the chat.
- Never email people who didn't ask for it, or buy or import contact lists.
- If the Resend tools fail with a sign-in error, say "Resend needs to be connected again" and put `[connect:resend]` on its own line.
