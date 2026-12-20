import type { ErrorHandler } from 'hono'
import { StripeError } from '../billing'
import { HttpError } from '../cf'
import type { AppEnv } from '../env'

/** Turns a thrown error into Forge Cloud's JSON error answer. */
export const handleError: ErrorHandler<AppEnv> = (e, c) => {
  // Stripe's own words can name customers and prices: they go to the log, not the caller.
  if (e instanceof StripeError) {
    console.log('stripe error:', e.message)
    return c.json({ error: 'Billing is unavailable right now. Try again in a minute.' }, 502)
  }
  const status = e instanceof HttpError ? e.status : 500
  return c.json(
    {
      error: e instanceof HttpError ? e.message : 'Something went wrong on Forge Cloud.',
      ...(e instanceof HttpError && e.code ? { code: e.code } : {})
    },
    status as 500
  )
}
