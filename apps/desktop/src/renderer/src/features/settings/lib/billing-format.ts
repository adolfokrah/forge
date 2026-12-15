// Formatting for the Billing page (plans and invoices).

/** A price in its own currency, with cents only when there are some ("$12", "$2.50"). */
export const money = (cents: number, currency: string): string =>
  new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: cents % 100 ? 2 : 0
  }).format(cents / 100)

/** An invoice's amount in its own currency, always with cents ("$12.00"). */
export const invoiceMoney = (cents: number, currency: string): string =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: currency.toUpperCase() }).format(
    cents / 100
  )

/** A billing date, like "15 Jan 2027". */
export const day = (iso: string): string =>
  new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })

/** Stripe's invoice states in plain words. */
export const INVOICE_STATUS: Record<string, string> = {
  paid: 'Paid',
  open: 'Waiting for payment',
  void: 'Cancelled',
  uncollectible: 'Not paid'
}
