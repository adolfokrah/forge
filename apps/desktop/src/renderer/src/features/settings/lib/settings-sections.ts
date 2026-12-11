import { billingSection } from '@renderer/stores/ui'

/** A Settings section in the nav and the search. */
export interface Section {
  id: string
  icon: string
  title: string
  /** Words the search box matches, besides the title. */
  terms: string
}

/** Forge's own settings, one page. */
export const SECTIONS: Section[] = [
  {
    id: 'ai',
    icon: 'sparkle',
    title: 'AI helpers',
    terms: 'claude code codex model install sign in check again'
  },
  {
    id: 'accounts',
    icon: 'account',
    title: 'Accounts',
    terms: 'github sign out switch account back up automatically private public copies'
  },
  {
    id: 'hosting',
    icon: 'globe',
    title: 'Hosting & domains',
    terms: 'sites live published domain'
  },
  {
    id: 'appearance',
    icon: 'symbol-color',
    title: 'Appearance',
    terms: 'theme dark light code text size font'
  },
  {
    id: 'projects',
    icon: 'folder',
    title: 'Projects',
    terms: 'folder saved versions automatically preview start'
  },
  {
    id: 'privacy',
    icon: 'shield',
    title: 'Privacy',
    terms: 'anonymous usage stats heartbeat telemetry analytics send'
  },
  { id: 'shortcuts', icon: 'keyboard', title: 'Keyboard shortcuts', terms: 'keys commands' }
]

/** Forge's own numbers: only Forge's admins see it (Forge Cloud refuses everyone else). */
export const ADMIN_SECTION: Section = {
  id: 'admin',
  icon: 'graph-line',
  title: 'Admin',
  terms: 'stats downloads installs active users revenue customers'
}

/** Forge Pro and payments: one page each, in their own group of the sidebar. */
export const BILLING_SECTIONS: Section[] = [
  {
    id: billingSection('plan'),
    icon: 'star-empty',
    title: 'Plan',
    terms: 'billing pro free upgrade price subscription manage cancel card payment stripe'
  },
  {
    id: billingSection('usage'),
    icon: 'graph',
    title: 'Usage',
    terms: 'billing requests server time this month spending cap limit alert paused'
  },
  {
    id: billingSection('invoices'),
    icon: 'file',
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

/** Sections that are a page of their own (scrolled to the top, not into view). */
export const PAGE_IDS = new Set([...BILLING_SECTIONS, ADMIN_SECTION].map((s) => s.id))
