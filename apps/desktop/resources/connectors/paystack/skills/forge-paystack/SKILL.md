---
name: forge-paystack
description: Use when the site takes payments with Paystack - a Pay button, cart checkout, donations, deposits, receipts, order history, refunds, or anything about charging cards or mobile money in GHS, NGN, KES, ZAR or USD - in a project with the Paystack connector.
---

# Taking payments with Paystack

The person's customers pay through Paystack. The site creates each payment on its **server**, the customer pays in Paystack's popup (or on Paystack's page), and the server **checks with Paystack** before anything counts as paid. Follow forge-server for where server code lives (TanStack Start on Cloudflare Workers).

## What is already set up

- `.env.local` has `PAYSTACK_SECRET_KEY` (`sk_test_…` or `sk_live_…`): a **server secret**. Read it only in server code with `serverEnv('PAYSTACK_SECRET_KEY')`. Never import it in components, never send it to the browser, never log it. Forge publishes it as a Worker secret, and stops a publish if it finds the key written out in the site's files. That check is a last safety net, not a guarantee (an encoded or split key gets past it): keeping the key in server code is what protects it.
- `.env.local` has `VITE_PAYSTACK_PUBLIC_KEY` (`pk_test_…`/`pk_live_…`): safe in the browser; only the popup uses it.
- Test keys mean test mode: no real money moves. Build and try everything in test mode. Tell the person when it's ready to switch to live keys (Connectors tab → Paystack → Replace), and never switch for them.

## The rules

1. **Prices come from the server.** The browser sends what was ordered (product ids and quantities), never amounts. The server looks up prices (from the database or a server-side list) and computes the total.
2. **Amounts are in the smallest unit** (pesewas, kobo, cents): GHS 150.00 is `15000`. Store and send integers; never floats.
3. **Create on the server, pay in the browser, verify on the server.** An order is paid only after `GET /transaction/verify/:reference` (or a verified `charge.success` webhook) says `status === "success"` **and** the amount and currency match the order. Never trust the popup's `onSuccess` alone.
4. **Fulfil once.** Verification can run twice (the return page and the webhook). Make it idempotent: keep a `status` on the order and only move `pending → paid` once (a conditional update), so goods are never given twice.
5. **Save orders** in the database when Neon is added (an `orders` table: id, reference unique, items, amount, currency, email, status, paid_at). Without a database, say plainly that orders won't be kept and recommend Neon [connect:neon].

## API (fetch; no SDK needed)

Base URL `https://api.paystack.co`, header `Authorization: Bearer ${PAYSTACK_SECRET_KEY}`, JSON bodies. Responses are `{ status: boolean, message, data }`.

```ts
// src/server/payments.ts
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { serverEnv } from '@/lib/env'

const paystack = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const res = await fetch(`https://api.paystack.co${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${serverEnv('PAYSTACK_SECRET_KEY')}`,
      'Content-Type': 'application/json'
    }
  })
  const body = (await res.json()) as { status: boolean; message: string; data: T }
  if (!res.ok || !body.status) throw new Error(body.message || 'Paystack refused the request.')
  return body.data
}

export const startPayment = createServerFn({ method: 'POST' })
  .inputValidator((d: unknown) =>
    z.object({ email: z.string().email(), items: z.array(z.object({ id: z.string(), qty: z.number().int().min(1).max(99) })) }).parse(d)
  )
  .handler(async ({ data }) => {
    const { amount, currency } = await priceOrder(data.items) // server-side prices, smallest unit
    const reference = crypto.randomUUID()
    await createPendingOrder({ reference, email: data.email, items: data.items, amount, currency })
    const tx = await paystack<{ authorization_url: string; access_code: string; reference: string }>(
      '/transaction/initialize',
      { method: 'POST', body: JSON.stringify({ email: data.email, amount, currency, reference, callback_url: `${siteUrl()}/paid` }) }
    )
    return { accessCode: tx.access_code, reference: tx.reference }
  })

export const confirmPayment = createServerFn({ method: 'POST' })
  .inputValidator((d: unknown) => z.object({ reference: z.string().min(1).max(100) }).parse(d))
  .handler(async ({ data }) => {
    const tx = await paystack<{ status: string; amount: number; currency: string; reference: string }>(
      `/transaction/verify/${encodeURIComponent(data.reference)}`
    )
    return markPaidIfMatches(tx) // checks status === 'success', amount and currency against the order; idempotent
  })
```

`currency` must be one the person's Paystack account accepts (GHS, NGN, KES, ZAR, USD…); use the shop's currency, and ask if unsure.

## Checkout in the browser

Popup (keeps people on the site): `npm i @paystack/inline-js`, then

```tsx
import PaystackPop from '@paystack/inline-js'

const { accessCode, reference } = await startPayment({ data: { email, items } })
new PaystackPop().resumeTransaction(accessCode, {
  onSuccess: async () => {
    const r = await confirmPayment({ data: { reference } })
    // show the receipt only if r says paid
  },
  onCancel: () => {/* keep the cart; let them try again */}
})
```

Import it only in client code (it touches `window`). The redirect alternative: send the customer to `authorization_url`; Paystack returns them to `callback_url?reference=…`, where the page calls `confirmPayment`.

## Webhook (recommended once published)

`src/routes/api/webhooks/paystack.ts`, POST. Paystack signs the **raw body** with HMAC-SHA512 using the secret key; the hex digest is in `x-paystack-signature`. Read `await request.text()` first, verify, then `JSON.parse`. Use Web Crypto (Workers have no Node `crypto` by default):

```ts
const raw = await request.text()
const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(serverEnv('PAYSTACK_SECRET_KEY')), { name: 'HMAC', hash: 'SHA-512' }, false, ['sign'])
const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(raw)))
const hex = [...sig].map((b) => b.toString(16).padStart(2, '0')).join('')
if (!timingSafeEqual(hex, request.headers.get('x-paystack-signature') ?? '')) return new Response('bad signature', { status: 401 })
const event = JSON.parse(raw)
if (event.event === 'charge.success') await confirmByReference(event.data.reference) // re-verify via the API, idempotent
return new Response('ok')
```

Answer 200 quickly. Tell the person to set the webhook URL (`https://<their site>/api/webhooks/paystack`) in Paystack → Settings → API Keys & Webhooks after publishing; the preview's local address can't receive webhooks.

## Testing

Test card for a successful payment: `4084 0840 8408 4081`, CVV `408`, any future expiry, PIN `0000`, OTP `123456` (more on Paystack's test payments page: https://paystack.com/docs/payments/test-payments). Never put test card numbers in the site itself.

## Refunds

`POST /refund` with `{ transaction: reference }` (optionally `amount`). Only when the person asks, and confirm first: it moves real money in live mode.
