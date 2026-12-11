import type { AlertEnv } from '../alerts'
import type { BillingEnv } from '../billing'
import type { CfEnv } from '../cf'

/** Everything the usage code needs: Cloudflare, Stripe, KV and email. */
export type UsageEnv = CfEnv & BillingEnv & AlertEnv
