---
name: forge-cashiar
description: Use when the site shows or sells things from the person's Cashiar shop - products, prices, categories, stock, cart and checkout, orders, bookings and services, rooms, events and tickets, table reservations - in a project with the Cashiar connector.
---

# Selling with Cashiar (Storefront API)

The person runs their shop in Cashiar. Their products, prices, stock, promotions and orders live there; the website shows them and sends orders back. Never invent products or prices, and never copy shop data into the code or a database: always read it live from the API.

## What is already set up

- `.env.local` has `VITE_CASHIAR_KEY`: the shop's **publishable** key (`pk_live_…`). It is safe in browser code (it can only read what the online store shows and place orders), so call the API straight from the site. Never ask for or use an `sk_` key.
- The whole API is described in `storefront-api.json` next to this file (OpenAPI, 31 operations). Read an operation there before using it. Docs for anything else: https://docs.cashiar.app/llms.txt

## Client (once per project)

Generate a typed client with TanStack Query helpers from the spec next to this file:

```bash
npx @hey-api/openapi-ts -i <path to storefront-api.json> -o src/cashiar \
  -c @hey-api/client-fetch -p @tanstack/react-query
```

(Install `@tanstack/react-query` and wrap the app in `QueryClientProvider`.) Never edit `src/cashiar/` by hand; regenerate instead. Configure it once in `src/lib/cashiar.ts`:

```ts
import { client } from '@/cashiar/client.gen'

client.setConfig({
  baseUrl: 'https://api.cashiar.app',
  headers: { Authorization: `Bearer ${import.meta.env.VITE_CASHIAR_KEY}` }
})
```

Then: `useQuery(listProductsOptions({ query: { collection: id, sort: 'price', inStock: 'true' } }))`.

## The shop

- `getShop` first: name, logo, currency, opening hours, what it sells (`sellsProducts`, `sellsServices`, `sellsRooms`, `sellsTickets`, `takesTableReservations`), pickup/delivery options and zones, payment options (`payOnline`, `payFirst`…), `collections` (its categories) and `tags`. Build only the flows the shop uses.
- Categories are collections: `listProducts({ query: { collection: id } })` (comma-separated for several). Filter, search and sort with API parameters (`q`, `tag`, `minPrice`, `maxPrice`, `inStock`, `onOffer`, `sort`), never by filtering a full list in the browser.
- Lists are cursor-paged: `{ items, nextCursor }`; pass `cursor` for "Load more". `limit` 1-200.

## Products

- A product has `versions` (variants: size, colour) each with its own `sellingPrice`, `imageUrl` and `inStock` (`null` = stock not tracked), optional `sellingUnits` (pack sizes), `addonGroups` (`one`/`many`, `required`), `priceTypes` (Retail is `id: null`, plus the shop's price lists), `promotions` and `tags`.
- `soldOut` products: follow the shop's `outOfStock` setting (`sold_out` shows them marked, `hide` leaves them out).
- `asks` are questions the shop needs answered (name to print on a shirt): show a field for each and send answers as `details` (`{ label, value }`) on the cart line. The shop's own `asks` go on the order.
- Images: `imageUrl` may be null; design a tasteful fallback. Always set width/height or aspect-ratio.

## Money

Every amount is an integer in the currency's smallest unit (`1250` = GH₵12.50). Format with:

```ts
export const money = (minor: number, currency: string) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(minor / 100)
```

Prices always come from the API. The cart only stores what was picked.

## Cart and checkout

- The cart lives in the browser (`localStorage`): lines of `{ variantId, quantity, sellingUnitId?, priceListId?, addons?, details?, note? }`. Lines with different details are different lines. Only send a `priceListId` the API returned in that product's `priceTypes` (the price lists the online store shows); never take one from the URL, a form or anything else a visitor controls, and leave it out for Retail.
- Price it with `quoteCart` (`POST /cart` with `lines`, `deliveryZone`, `promoCodes`): show its `lines`, `discount`, `taxes`, `deliveryFee`, `total` and `promotions.nudges` ("Add GH₵20 more for free delivery").
- Pickup: `getPickupTimes` / `pickupBranches` when the shop has several branches.
- Place it with `createOrder` (`POST /orders`): `customerName`, `customerPhone`, `fulfilment` (`pickup` | `delivery`), `lines`, plus `deliverTo`, `deliveryZone`, `branchId`, `pickupDate`/`pickupTime`, `details`, `promoCodes`, `note`.
- Send an `Idempotency-Key` header (one `crypto.randomUUID()` per checkout attempt) on every POST so a double click never makes two orders.
- Paying online (only when `payOnline`): send `payNow: true` and `returnUrl` (`${location.origin}/paid`), then redirect to the returned `payUrl`. On `/paid`, never trust the `status` in the URL: poll `getOrder(id)` until `paid >= total`, and show the order `number`. Keep the order id in `sessionStorage` before redirecting.
- Promo codes: a bad code returns 400 with a human message; show it next to the field.

## Bookings and more

Services and bookings (`listServices`, `getFreeTimes`/`services/times`, `createBooking`), rooms (`listRoomTypes`, `getFreeRooms`, `createStay`), events and tickets (`listEvents`, `getEvent`, `getEventDays`, `getEventSlots`, `buyTickets`), cars and properties, and table reservations (`getTableTimes`, `reserveTable`) work the same way: read times from the API, send the customer's name and phone, redirect to `payUrl` when paying online.

## Errors and limits

- Errors are `{ statusCode, error, message }`; `message` is written for people, so show it. Validation errors add `issues.fieldErrors`: show them on the fields.
- 403 means this site is not on the shop's allowed sites (Cashiar › Settings › Developers). 404 can mean the online store is closed: show a friendly "The shop is closed right now" page with the shop's contact details.
- Rate limits: 600 reads and 20 orders per minute per key; on 429 wait for `Retry-After`.

## Rules

- Customers have no accounts in Cashiar: they are identified by name and phone per order.
- Webhooks (order paid, stock changed) need the site's server (forge-server skill) and signature checks; only add them when asked.
- Testing: there is no test key; a test order placed from the preview appears in the shop as a real online order. Tell the person before placing one and suggest cancelling it in Cashiar.
- Design the store with the forge-design skill: real product photos, clear prices, a calm checkout. In the summary, describe the shopping experience, not the API.
