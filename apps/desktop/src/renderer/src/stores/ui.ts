import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Page = 'onboarding' | 'home' | 'project'

interface UiState {
  page: Page
  /** Layout toggles from the title bar, remembered across launches. */
  chatHidden: boolean
  logsOpen: boolean
  /** Asks the project page to open its Settings tab. */
  settingsRequest: number
  /** Asks the project page to open its Connectors tab (optionally at one connector). */
  connectorsRequest: { n: number; id: string | null }
  /** Text for the chat box, e.g. a "Try asking" example picked in Connectors. */
  draft: { n: number; text: string }
  /** The command palette (title bar search, Cmd+K). */
  palette: boolean
  /** Dark Modern, Light Modern, or follow macOS. Remembered across launches. */
  theme: 'dark' | 'light' | 'system'
  /** Bumped when a project's connectors change (tabs like Database depend on them). */
  connectorsVersion: number
  /** Bumped when a project is published or unpublished (the Analytics tab depends on it). */
  hostingVersion: number
  /** Hosting & billing: which section, and why it opened (e.g. site too big). Null when closed. */
  billing: { n: number; tab: BillingTab; reason: string | null } | null
  /** Rename / remove / trash the open project, started from the palette. */
  projectAction: { kind: 'rename' | 'remove' | 'trash'; n: number } | null
  /** Asks the project page to show a tab. */
  tabRequest: { n: number; tab: 'preview' | 'code' | 'history' }
  go: (page: Page) => void
  toggleChat: () => void
  toggleLogs: () => void
  openSettings: () => void
  openConnectors: (id?: string) => void
  setDraft: (text: string) => void
  setPalette: (open: boolean) => void
  setTheme: (theme: 'dark' | 'light' | 'system') => void
  bumpConnectors: () => void
  bumpHosting: () => void
  openBilling: (tab?: BillingTab, reason?: string | null) => void
  closeBilling: () => void
  startProjectAction: (kind: 'rename' | 'remove' | 'trash' | null) => void
  showTab: (tab: 'preview' | 'code' | 'history') => void
}

export type BillingTab = 'plan' | 'usage' | 'invoices'

export const useUi = create<UiState>()(
  persist(
    (set) => ({
      page: 'onboarding',
      chatHidden: false,
      logsOpen: false,
      settingsRequest: 0,
      connectorsRequest: { n: 0, id: null },
      draft: { n: 0, text: '' },
      palette: false,
      theme: 'dark',
      connectorsVersion: 0,
      hostingVersion: 0,
      billing: null,
      projectAction: null,
      tabRequest: { n: 0, tab: 'preview' },
      go: (page) => set({ page }),
      toggleChat: () => set((s) => ({ chatHidden: !s.chatHidden })),
      toggleLogs: () => set((s) => ({ logsOpen: !s.logsOpen })),
      openSettings: () => set((s) => ({ settingsRequest: s.settingsRequest + 1 })),
      openConnectors: (id) =>
        set((s) => ({ connectorsRequest: { n: s.connectorsRequest.n + 1, id: id ?? null } })),
      setDraft: (text) => set((s) => ({ draft: { n: s.draft.n + 1, text } })),
      setPalette: (palette) => set({ palette }),
      setTheme: (theme) => set({ theme }),
      bumpConnectors: () => set((s) => ({ connectorsVersion: s.connectorsVersion + 1 })),
      bumpHosting: () => set((s) => ({ hostingVersion: s.hostingVersion + 1 })),
      openBilling: (tab = 'plan', reason = null) =>
        set((s) => ({ billing: { n: (s.billing?.n ?? 0) + 1, tab, reason } })),
      closeBilling: () => set({ billing: null }),
      startProjectAction: (kind) =>
        set((s) => ({ projectAction: kind ? { kind, n: (s.projectAction?.n ?? 0) + 1 } : null })),
      showTab: (tab) => set((s) => ({ tabRequest: { n: s.tabRequest.n + 1, tab } }))
    }),
    {
      name: 'forge.ui',
      partialize: (s) => ({ chatHidden: s.chatHidden, logsOpen: s.logsOpen, theme: s.theme })
    }
  )
)
