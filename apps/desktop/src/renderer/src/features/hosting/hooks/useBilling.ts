import { useState } from 'react'
import type { BillingUsage, HostingPlan } from '@shared/models'
import {
  openStripe,
  refreshHosting,
  useBillingUsage,
  useFreshHostingPlan,
  watchPlanChange
} from '@renderer/queries/hosting'
import { useUi, type BillingTab } from '@renderer/stores/ui'

export type { BillingTab }

/** The Billing page's plan and usage, why it was opened, and opening Stripe. */
export function useBilling(tab: BillingTab): {
  reason: string | null
  plan: HostingPlan | null
  usage: BillingUsage | null
  error: string | null
  opening: boolean
  sent: boolean
  load: () => void
  stripe: (kind: 'upgrade' | 'manage') => Promise<void>
  current: 'free' | 'pro' | null
  signedOut: boolean
  loading: boolean
} {
  // Why Billing was opened (e.g. a site too big for Free), shown on the Plan page.
  const reason = useUi((s) => s.billing?.reason ?? null)
  // Asked fresh from Stripe each time, and again when the window comes back (from paying
  // or managing billing in the browser), so the new plan and invoices show.
  const planQ = useFreshHostingPlan()
  const usageQ = useBillingUsage()
  const plan: HostingPlan | null = planQ.data ?? null
  const usage: BillingUsage | null = usageQ.data ?? null
  const [actionError, setError] = useState<string | null>(null)
  const error = actionError ?? planQ.error?.message ?? usageQ.error?.message ?? null
  const [opening, setOpening] = useState(false)
  const [sent, setSent] = useState(false)
  const load = (): void => void refreshHosting()

  const stripe = async (kind: 'upgrade' | 'manage'): Promise<void> => {
    setOpening(true)
    setError(null)
    const r = await openStripe(kind)
    setOpening(false)
    if (r.success) {
      setSent(true)
      watchPlanChange()
    } else setError(r.error.message)
  }
  const current = plan?.plan ?? null
  const signedOut = !!error && /github/i.test(error)
  const loading = !error && (tab === 'plan' ? !plan : !usage)

  return {
    reason,
    plan,
    usage,
    error,
    opening,
    sent,
    load,
    stripe,
    current,
    signedOut,
    loading
  }
}
