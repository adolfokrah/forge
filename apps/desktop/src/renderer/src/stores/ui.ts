import { RENAMED_THEMES, type ThemeId } from '@renderer/lib/themes'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Page = 'onboarding' | 'home' | 'projects' | 'project' | 'settings'

interface UiState {
  page: Page
  /** Where Settings goes back to. */
  beforeSettings: Page
  /** Per project: the newest version the person has seen in History (for the tab's badge). */
  historySeen: Record<string, number>
  /** Layout toggles, remembered across launches. */
  sidebarOpen: boolean
  chatHidden: boolean
  /** The pane (Preview, Code…) is hidden: the chat takes the whole width. */
  paneHidden: boolean
  logsOpen: boolean
  /** A Settings section to jump to when it opens (e.g. "skills" from the chat). */
  settingsSection: { n: number; id: string } | null
  /** The Settings page last picked in its nav, and which jump request was current then. Remembered across launches. */
  settingsPick: { id: string; request: number | null } | null
  /** The Projects page as cards or as a list (like Home's recent projects). Remembered across launches. */
  projectsLayout: 'grid' | 'list'
  /** The chat, panel and pages as rounded cards a gap apart, or flat columns split by a line. Remembered across launches. */
  panels: 'rounded' | 'flat'
  /** Asks the project page to open its Connectors tab (optionally at one connector). */
  connectorsRequest: { n: number; id: string | null }
  /** Text for the chat box, e.g. a "Try asking" example picked in Connectors. */
  draft: { n: number; text: string }
  /** The command palette (title bar search, Cmd+K). */
  palette: boolean
  /** The welcome tour dialog (first time after Setup, or from the palette). */
  tourOpen: boolean
  /** The "What's new" dialog (opened from the sidebar card or the palette). */
  whatsNewOpen: boolean
  /** The version whose notes the sidebar card offers (null: no card). Not saved. */
  whatsNewPending: string | null
  /** Dark Modern, Light Modern, or follow macOS. Remembered across launches. */
  theme: ThemeId
  /** Why Billing was opened (e.g. "site too big"), shown on its Plan page. Null when none. */
  billing: { n: number; tab: BillingTab; reason: string | null } | null
  /** Rename / remove / trash the open project, started from the palette. */
  projectAction: { kind: 'rename' | 'remove' | 'trash'; n: number } | null
  /** Asks the project page to show a tab. */
  tabRequest: { n: number; tab: RequestTab }
  /** Asks Home to open its "where your files are kept" picker (a new project starts there). */
  sourceRequest: number
  /** The open project's full page (Connectors, Neon) in place of the chat and pane; null for those. */
  projectPage: 'connectors' | 'neon' | null
  go: (page: Page) => void
  /** A new project: Home, with the picker for where its files go open first. */
  startNewProject: () => void
  setSidebarOpen: (open: boolean) => void
  toggleChat: () => void
  togglePane: () => void
  setPaneHidden: (hidden: boolean) => void
  toggleLogs: () => void
  /** Settings for the open project (secrets, skills, notes, permissions), optionally at one section. */
  openSettings: (section?: string) => void
  pickSettingsPage: (id: string, request: number | null) => void
  setProjectsLayout: (layout: 'grid' | 'list') => void
  setPanels: (panels: 'rounded' | 'flat') => void
  openConnectors: (id?: string) => void
  setDraft: (text: string) => void
  setPalette: (open: boolean) => void
  setTourOpen: (open: boolean) => void
  setWhatsNewOpen: (open: boolean) => void
  setWhatsNewPending: (version: string | null) => void
  setTheme: (theme: ThemeId) => void
  /** Settings at Billing › Plan, Usage or Invoices, optionally saying why (e.g. site too big). */
  openBilling: (tab?: BillingTab, reason?: string | null) => void
  closeBilling: () => void
  startProjectAction: (kind: 'rename' | 'remove' | 'trash' | null) => void
  showTab: (tab: RequestTab) => void
  /** Shows a project full page, or (null) goes back to the chat and pane. */
  setProjectPage: (page: 'connectors' | 'neon' | null) => void
  /**
   * The Settings screen (gear, ⌘,). Inside a project it also shows that project's
   * settings, first; `section` jumps to one of them.
   */
  openAppSettings: (section?: string) => void
  closeAppSettings: () => void
  seeHistory: (projectId: string, newest: number) => void
}

export type BillingTab = 'plan' | 'usage' | 'invoices'

/** The project tabs other parts of the window can ask for. */
export type RequestTab =
  'preview' | 'artifacts' | 'motion' | 'code' | 'history' | 'analytics' | 'neon'

/** The Settings section for each Billing page. */
export const billingSection = (tab: BillingTab): string => `billing-${tab}`

/** Window-wide UI state: the page, panels, theme, palette and Settings navigation. */
export const useUi = create<UiState>()(
  persist(
    (set, get) => ({
      page: 'onboarding',
      beforeSettings: 'home',
      historySeen: {},
      sidebarOpen: true,
      chatHidden: false,
      paneHidden: false,
      logsOpen: false,
      settingsSection: null,
      settingsPick: null,
      projectsLayout: 'grid',
      panels: 'rounded',
      connectorsRequest: { n: 0, id: null },
      draft: { n: 0, text: '' },
      palette: false,
      tourOpen: false,
      whatsNewOpen: false,
      whatsNewPending: null,
      theme: 'graphite-dark',
      billing: null,
      projectAction: null,
      tabRequest: { n: 0, tab: 'preview' },
      sourceRequest: 0,
      projectPage: null,
      go: (page) => set({ page }),
      startNewProject: () => set((s) => ({ page: 'home', sourceRequest: s.sourceRequest + 1 })),
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      // The chat and the pane are never both hidden: hiding one brings the other back.
      toggleChat: () =>
        set((s) => ({
          chatHidden: !s.chatHidden,
          paneHidden: s.chatHidden ? s.paneHidden : false
        })),
      setPaneHidden: (paneHidden) =>
        set((s) => ({ paneHidden, chatHidden: paneHidden ? false : s.chatHidden })),
      togglePane: () =>
        set((s) => ({
          paneHidden: !s.paneHidden,
          chatHidden: s.paneHidden ? s.chatHidden : false
        })),
      toggleLogs: () => set((s) => ({ logsOpen: !s.logsOpen })),
      openSettings: (section) => get().openAppSettings(section),
      openConnectors: (id) =>
        set((s) => ({
          projectPage: 'connectors',
          connectorsRequest: { n: s.connectorsRequest.n + 1, id: id ?? null }
        })),
      setDraft: (text) => set((s) => ({ draft: { n: s.draft.n + 1, text } })),
      setPalette: (palette) => set({ palette }),
      setTourOpen: (tourOpen) => set({ tourOpen }),
      setWhatsNewOpen: (whatsNewOpen) => set({ whatsNewOpen }),
      setWhatsNewPending: (whatsNewPending) => set({ whatsNewPending }),
      setTheme: (theme) => set({ theme }),
      openBilling: (tab = 'plan', reason = null) => {
        set((s) => ({ billing: { n: (s.billing?.n ?? 0) + 1, tab, reason } }))
        get().openAppSettings(billingSection(tab))
      },
      closeBilling: () => set({ billing: null }),
      startProjectAction: (kind) =>
        set((s) => ({ projectAction: kind ? { kind, n: (s.projectAction?.n ?? 0) + 1 } : null })),
      // Neon is a full page; every other tab sits in the pane, so the pane comes back.
      showTab: (tab) =>
        set((s) =>
          tab === 'neon'
            ? { projectPage: 'neon' }
            : { projectPage: null, tabRequest: { n: s.tabRequest.n + 1, tab } }
        ),
      setProjectPage: (projectPage) => set({ projectPage }),
      openAppSettings: (section) =>
        set((s): Partial<UiState> => {
          if (s.page === 'onboarding') return {}
          return {
            page: 'settings',
            beforeSettings: s.page === 'settings' ? s.beforeSettings : s.page,
            settingsSection: section
              ? { n: (s.settingsSection?.n ?? 0) + 1, id: section }
              : s.settingsSection
          }
        }),
      setProjectsLayout: (projectsLayout) => set({ projectsLayout }),
      setPanels: (panels) => set({ panels }),
      pickSettingsPage: (id, request) => set({ settingsPick: { id, request } }),
      closeAppSettings: () => set((s) => ({ page: s.beforeSettings })),
      seeHistory: (projectId, newest) =>
        set((s) =>
          s.historySeen[projectId] === newest
            ? {}
            : { historySeen: { ...s.historySeen, [projectId]: newest } }
        )
    }),
    {
      name: 'forge.ui',
      // 2: Flat panels became the default, so the 'rounded' every earlier launch saved by default is dropped.
      // 3: The Orca themes were renamed Graphite.
      // 4: Rounded panels are the default again, so the 'flat' every launch since 2 saved by default is dropped.
      version: 4,
      migrate: (state) => {
        const rest = { ...(state as Record<string, unknown>) }
        delete rest.panels
        const renamed = RENAMED_THEMES[rest.theme as string]
        if (renamed) rest.theme = renamed
        return rest as never
      },
      partialize: (s) => ({
        sidebarOpen: s.sidebarOpen,
        chatHidden: s.chatHidden,
        paneHidden: s.paneHidden,
        logsOpen: s.logsOpen,
        theme: s.theme,
        // Saved without its request number: those restart at 1 every launch, so an old one could
        // match a new request and hide it. Null matches "no request yet", the state at launch.
        settingsPick: s.settingsPick ? { id: s.settingsPick.id, request: null } : null,
        projectsLayout: s.projectsLayout,
        panels: s.panels,
        historySeen: s.historySeen
      })
    }
  )
)
