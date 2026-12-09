---
name: forge-stripe
description: Use when the site takes payments with Stripe - Buy buttons, cart checkout, donations, subscriptions and memberships, billing pages, receipts, order history, refunds, webhooks - in a project with the Stripe connector.
---

# Taking payments with Stripe

The person's customers pay through **Stripe Checkout** (Stripe's hosted payment page). The site creates each Checkout Session on its **server**, sends the customer there, and the server **checks with Stripe** before anything counts as paid. Follow forge-server for where server code lives (TanStack Start on Cloudflare Workers).

## What is already set up

- `.env.local` has `STRIPE_SECRET_KEY` (`sk_test_…`, `sk_live_…`, or a restricted `rk_…` key): a **server secret**. Read it only in server code with `serverEnv('STRIPE_SECRET_KEY')`. Never import it in components, send it to the browser or log it. Forge publishes it as a Worker secret, and stops a publish if it finds the key written out in the site's files. That check is a last safety net, not a guarantee (an encoded or split key gets past it): keeping the key in server code is what protects it.
- `.env.local` has `VITE_STRIPE_PUBLISHABLE_KEY` (`pk_…`): safe in the browser; only needed for Stripe.js features. Plain Checkout redirects don't need it.
- `STRIPE_WEBHOOK_SECRET` (`whsec_…`) may be missing at first: it only exists after the site is published and a webhook endpoint is added in Stripe. Until then, confirm payments on the return page (below). Same rules for it as the secret key.
- Test keys mean test mode: no real money moves. Build and try everything in test mode. Tell the person when it's ready to switch to live keys (Connectors tab → Stripe → Replace), and never switch for them.

## The rules

1. **Prices come from the server.** The browser sends what was ordered (product ids and quantities), never amounts. Build `line_items` on the server from the database or a server-side list (or Stripe Price ids).
2. **Amounts are in the smallest unit** (cents): $15.00 is `1500`. Integers only.
3. **Paid means Stripe says the money arrived.** Fulfil only after retrieving the Checkout Session on the server and seeing `payment_status` of `paid` (or `no_payment_required`). That check is inside `fulfilOnce`, so it applies on every path: the return page **and** webhooks. A verified webhook only proves the event came from Stripe, not that the payment went through: bank debits and vouchers complete Checkout while still `unpaid` and can fail later. Never trust the success page URL alone.
4. **Fulfil once.** The return page and the webhook can both run, even at the same time. Make fulfilment idempotent: keep a `status` on the order keyed by the session id and only move `pending → paid` once (a conditional update). `fulfilOnce(session)` returns `{ paid: false }` and changes nothing unless `session.payment_status` is `paid` or `no_payment_required`. A payment that fails later (`checkout.session.async_payment_failed`) moves the order `pending → failed` and is never fulfilled.
5. **Save orders** in the database when Neon is added (an `orders` table: id, stripe_session_id unique, items, amount, currency, email, status, paid_at). Without a database, say plainly that orders won't be kept and recommend Neon [connect:neon].

## Stripe on Cloudflare Workers

Use the official `stripe` package with Workers' fetch and Web Crypto:

```ts
// src/lib/stripe.ts (server only)
import Stripe from 'stripe'
import { serverEnv } from '@/lib/env'

export const stripe = () =>
  new Stripe(serverEnv('STRIPE_SECRET_KEY'), { httpClient: Stripe.createFetchHttpClient() })
```

Never use Node-only features (`require('crypto')`, `Buffer`-based helpers, synchronous `constructEvent`).

## One-off payments and carts

```ts
// src/server/checkout.ts
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { stripe } from '@/lib/stripe'

export const startCheckout = createServerFn({ method: 'POST' })
  .inputValidator((d: unknown) =>
    z
      .object({
        items: z.array(z.object({ id: z.string(), qty: z.number().int().min(1).max(99) }))
      })
      .parse(d)
  )
  .handler(async ({ data }) => {
    const lines = await priceLines(data.items) // [{ name, unitAmount, qty }] from the server, currency from the shop
    const order = await createPendingOrder(lines)
    const session = await stripe().checkout.sessions.create(
      {
        mode: 'payment',
        line_items: lines.map((l) => ({
          quantity: l.qty,
          price_data: { currency: 'usd', unit_amount: l.unitAmount, product_data: { name: l.name } }
        })),
        success_url: `${siteUrl()}/paid?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${siteUrl()}/cart`,
        metadata: { orderId: order.id }
      },
      { idempotencyKey: `checkout-${order.id}` }
    )
    await attachSession(order.id, session.id)
    return { url: session.url! }
  })

export const confirmCheckout = createServerFn({ method: 'POST' })
  .inputValidator((d: unknown) => z.object({ sessionId: z.string().startsWith('cs_') }).parse(d))
  .handler(async ({ data }) => {
    const s = await stripe().checkout.sessions.retrieve(data.sessionId, { expand: ['line_items'] })
    return fulfilOnce(s) // checks payment_status, matches the order by s.id / metadata, idempotent
  })
```

In the browser: `const { url } = await startCheckout({ data: { items } }); window.location.href = url`. The `/paid` page reads `session_id` from the URL and calls `confirmCheckout`; show the receipt only if it says paid.

## Subscriptions

Create Products and Prices in Stripe (ask the person, or create them with the API in test mode and tell them), then `mode: 'subscription'` with `line_items: [{ price: priceId, quantity: 1 }]`. Store the customer id and subscription status per account (pairs well with Neon sign-in). Access depends on that stored status (`active` or `trialing`), never on Checkout finishing: a subscription can start `incomplete` and expire unpaid. For "manage my plan", create a Billing Portal session on the server (`stripe().billingPortal.sessions.create({ customer, return_url })`) and redirect to its `url`. Keep access in sync from webhooks (`customer.subscription.updated` / `deleted`, `invoice.paid`).

## Webhook (once published)

`src/routes/api/webhooks/stripe.ts`, POST. Verify with the **raw body** and the `Stripe-Signature` header using the async verifier and Web Crypto:

```ts
const raw = await request.text()
let event: Stripe.Event
try {
  event = await stripe().webhooks.constructEventAsync(
    raw,
    request.headers.get('stripe-signature') ?? '',
    serverEnv('STRIPE_WEBHOOK_SECRET'),
    undefined,
    Stripe.createSubtleCryptoProvider()
  )
} catch {
  return new Response('bad signature', { status: 400 })
}
const session = (id: string) => stripe().checkout.sessions.retrieve(id, { expand: ['line_items'] })
if (
  event.type === 'checkout.session.completed' ||
  event.type === 'checkout.session.async_payment_succeeded'
)
  await fulfilOnce(await session(event.data.object.id)) // fulfils only if payment_status is paid
else if (event.type === 'checkout.session.async_payment_failed')
  await markFailed(event.data.object.id) // pending → failed; never fulfilled
return new Response('ok')
```

Answer 2xx quickly and keep handlers idempotent (Stripe can send an event more than once). Tell the person, after publishing: in Stripe → Developers → Webhooks, add `https://<their site>/api/webhooks/stripe` with these events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed` (plus `customer.subscription.updated`, `customer.subscription.deleted` and `invoice.paid` for subscriptions), then paste the signing secret in Forge (Connectors → Stripe). The preview's local address can't receive webhooks; until the secret is set, the `/paid` page is what confirms payments.

## Testing

Card `4242 4242 4242 4242`, any future expiry, any CVC, any postcode. More cards (declines, 3-D Secure): https://docs.stripe.com/testing. Never put test card numbers in the site itself.

## Refunds

`stripe().refunds.create({ payment_intent })`. Only when the person asks, and confirm first: it moves real money in live mode.
