---
name: forge-smtp
description: Use when the site sends email through the person's own mailbox (SMTP) - contact forms, booking or order confirmations, notifications to the owner - in a project with the "Your email (SMTP)" connector. If the project also has Resend, use Resend for newsletters and bulk email.
---

# Sending email through the person's own mailbox (SMTP)

The site sends email from its **server** by logging in to the person's own mail server over SMTP. Follow forge-server for where server code lives (TanStack Start on Cloudflare Workers).

## What is already set up

`.env.local` has these, read only in server code with `serverEnv(...)`:

- `SMTP_HOST`, `SMTP_PORT` (465 or 587), `SMTP_USER`
- `SMTP_PASSWORD`: a **server secret**. Never import it in components, send it to the browser, log it or paste it in the chat. Forge publishes it as a Worker secret and stops a publish if it finds it in the site's files.
- `SMTP_FROM` may be set; if not, send from `SMTP_USER`.

## Sending (Cloudflare Workers)

Workers can't use nodemailer. Use `worker-mailer`, which talks SMTP over Cloudflare's TCP sockets and works in Forge's preview too (it runs on the same Workers runtime). Add `"nodejs_compat"` to `compatibility_flags` in the Wrangler config if it isn't there.

```ts
// server only
import { WorkerMailer } from 'worker-mailer'

export async function sendEmail(to: string, subject: string, html: string, text: string) {
  const port = Number(serverEnv('SMTP_PORT') ?? 465)
  const from = serverEnv('SMTP_FROM') ?? serverEnv('SMTP_USER')!
  await WorkerMailer.send(
    {
      host: serverEnv('SMTP_HOST')!,
      port,
      secure: port === 465,
      startTls: port !== 465,
      credentials: { username: serverEnv('SMTP_USER')!, password: serverEnv('SMTP_PASSWORD')! },
      authType: ['plain', 'login']
    },
    { from: { name: 'Site name', email: from }, to, subject, html, text }
  )
}
```

Check the package's README for its current options before using it. In a project that runs on Node instead (older Vite + Hono projects without the Cloudflare plugin), use `nodemailer` with the same settings.

## The rules

1. **Only from the server.** The browser calls the site's own server function; that code decides the recipient. A contact form always sends to the owner's address, set on the server, with the visitor's address as the reply address (`reply` in worker-mailer, `replyTo` in nodemailer), never as `from` (mail servers reject or spam-flag mail "from" addresses they don't own).
2. **Stop abuse.** Validate input (zod), limit length, add a honeypot field, rate-limit per visitor, and escape everything a visitor typed before putting it in HTML. A mailbox that sends spam gets blocked by its provider.
3. **Everyday volume only.** Mail providers allow a few hundred emails a day per mailbox, sometimes less. Never loop over a customer list; for newsletters or bulk email, suggest the Resend connector.
4. **Plain text too.** Send a `text` version with every `html` email.

## When sending fails

Explain the cause in plain words:

- Authentication failed: wrong username or password, or the provider needs an **app password** (Gmail, Outlook, Yahoo) or has SMTP sign-in turned off (Microsoft 365 admins must allow "Authenticated SMTP"). The person fixes it in Connectors → Your email (SMTP).
- Connection timed out or refused: wrong server or port. Try 465 with SSL, then 587 with STARTTLS.
- Delivered but lands in spam: the domain's SPF and DKIM records should include the mail provider; point the person to their email provider's setup page.

## Never

- Never put the password in a `VITE_` variable, browser code or a file that gets committed.
- Never send test emails to anyone but the person's own address.
