import {
  Book,
  ChartLine,
  ChartBar as ChartNoAxesColumn,
  CircleHalf as Contrast,
  CreditCard,
  File,
  FileText,
  Folder,
  Globe,
  Key as KeyRound,
  Keyboard,
  Shield,
  Sparkle,
  User,
  type Icon as PhosphorIcon
} from '@phosphor-icons/react'
import { billingSection } from '@renderer/stores/ui'

/** A Settings section: one page, listed in the nav and found by the search. */
export interface Section {
  id: string
  icon: PhosphorIcon
  title: string
  /** Words the search box matches, besides the title. */
  terms: string
}

/** Forge's own settings. */
export const SECTIONS: Section[] = [
  {
    id: 'ai',
    icon: Sparkle,
    title: 'AI helpers',
    terms: 'claude code codex model install sign in check again terminal'
  },
  {
    id: 'accounts',
    icon: User,
    title: 'Accounts',
    terms: 'github sign out switch account back up automatically private public copies'
  },
  {
    id: 'hosting',
    icon: Globe,
    title: 'Hosting & domains',
    terms: 'sites live published domain'
  },
  {
    id: 'appearance',
    icon: Contrast,
    title: 'Appearance',
    terms: 'theme dark light code text size font'
  },
  {
    id: 'projects',
    icon: Folder,
    title: 'Projects',
    terms: 'folder saved versions automatically preview start'
  },
  {
    id: 'privacy',
    icon: Shield,
    title: 'Privacy',
    terms: 'anonymous usage stats heartbeat telemetry analytics send'
  },
  { id: 'shortcuts', icon: Keyboard, title: 'Keyboard shortcuts', terms: 'keys commands' }
]

/** The open project's own settings, in a group named after it. */
export const PROJECT_SECTIONS: Section[] = [
  {
    id: 'secrets',
    icon: KeyRound,
    title: 'Secrets & keys',
    terms: 'env environment variables api keys tokens .env.local vite'
  },
  { id: 'skills', icon: Book, title: 'Skills', terms: 'instructions how to commands claude' },
  {
    id: 'notes',
    icon: FileText,
    title: 'Notes for the AI',
    terms: 'notes agents claude.md context'
  },
  {
    id: 'permissions',
    icon: Shield,
    title: 'Permissions',
    terms: 'ask before allow routine skip always'
  }
]

/** Forge's own numbers: only Forge's admins see it (Forge Cloud refuses everyone else). */
export const ADMIN_SECTION: Section = {
  id: 'admin',
  icon: ChartLine,
  title: 'Admin',
  terms: 'stats downloads installs active users revenue customers'
}

/** Forge Pro and payments. */
export const BILLING_SECTIONS: Section[] = [
  {
    id: billingSection('plan'),
    icon: CreditCard,
    title: 'Plan',
    terms: 'billing pro free upgrade price subscription manage cancel card payment stripe'
  },
  {
    id: billingSection('usage'),
    icon: ChartNoAxesColumn,
    title: 'Usage',
    terms: 'billing requests server time this month spending cap limit alert paused'
  },
  {
    id: billingSection('invoices'),
    icon: File,
    title: 'Invoices',
    terms: 'billing receipts payments stripe download pay'
  }
]

/** The Billing pages' section ids. */
export const BILLING_IDS = {
  plan: billingSection('plan'),
  usage: billingSection('usage'),
  invoices: billingSection('invoices')
}

/** A page's section by its title, for the icon in its header; null for a page that has none. */
export function sectionByTitle(title: string): Section | null {
  return (
    [...SECTIONS, ...PROJECT_SECTIONS, ADMIN_SECTION, ...BILLING_SECTIONS].find(
      (s) => s.title === title
    ) ?? null
  )
}
