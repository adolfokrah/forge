import type { Project } from '@shared/models'
import { AdminPage } from './admin/AdminPage'
import { AccountsPage } from './accounts/AccountsPage'
import { AiHelpersPage } from './ai/AiHelpersPage'
import { AppearancePage } from './appearance/AppearancePage'
import { BillingPage } from './billing/BillingPage'
import { HostingPage } from './hosting/HostingPage'
import { PrivacyPage } from './privacy/PrivacyPage'
import { ProjectSection } from './project/ProjectSection'
import { ProjectsPage } from './projects/ProjectsPage'
import { ShortcutsPage } from './shortcuts/ShortcutsPage'
import { BILLING_IDS, PROJECT_SECTIONS } from '../lib/settings-sections'

/** One Settings page, by its section id. */
export function SectionPage({
  id,
  project
}: {
  id: string
  project: Project | null
}): React.JSX.Element | null {
  if (project && PROJECT_SECTIONS.some((s) => s.id === id))
    return <ProjectSection key={project.id} project={project} id={id} />
  switch (id) {
    case 'ai':
      return <AiHelpersPage />
    case 'accounts':
      return <AccountsPage />
    case 'hosting':
      return <HostingPage />
    case 'appearance':
      return <AppearancePage />
    case 'projects':
      return <ProjectsPage />
    case 'privacy':
      return <PrivacyPage />
    case 'shortcuts':
      return <ShortcutsPage />
    case 'admin':
      return <AdminPage />
    case BILLING_IDS.plan:
      return <BillingPage tab="plan" />
    case BILLING_IDS.usage:
      return <BillingPage tab="usage" />
    case BILLING_IDS.invoices:
      return <BillingPage tab="invoices" />
    default:
      return null
  }
}
