import { AdminStats } from '@renderer/features/admin/AdminStats'
import { BillingPage } from '@renderer/features/hosting/BillingPage'
import { Accounts } from './Accounts'
import { AiHelpers } from './AiHelpers'
import { Appearance } from './Appearance'
import { Hosting } from './Hosting'
import { Privacy } from './Privacy'
import { Projects } from './Projects'
import { Shortcuts } from './Shortcuts'
import { BILLING_IDS } from '../lib/settings-sections'

/** What each Forge, Admin and Billing section shows, by section id. */
export const BODIES: Record<string, () => React.JSX.Element> = {
  ai: () => <AiHelpers />,
  accounts: () => <Accounts />,
  hosting: () => <Hosting />,
  appearance: () => <Appearance />,
  projects: () => <Projects />,
  privacy: () => <Privacy />,
  shortcuts: () => <Shortcuts />,
  admin: () => <AdminStats />,
  [BILLING_IDS.plan]: () => <BillingPage tab="plan" />,
  [BILLING_IDS.usage]: () => <BillingPage tab="usage" />,
  [BILLING_IDS.invoices]: () => <BillingPage tab="invoices" />
}
