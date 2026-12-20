import { useMemo } from 'react'
import { useUi } from '@renderer/stores/ui'
import { useProjects } from '@renderer/stores/projects'
import { useModels } from '@renderer/stores/models'
import { useModelOptions } from '@renderer/queries/models'
import { revealProject, useOpenFolder } from '@renderer/queries/projects'
import { useChat } from '@renderer/stores/chat'
import { useIsAdmin } from '@renderer/queries/admin'
import { openPreviewInBrowser } from '@renderer/queries/palette'
import { COMPUTER, FILE_MANAGER, OS_NAME } from '@renderer/lib/osWords'
import { rememberLinkChoice } from '@renderer/features/links/lib/link-choice'
import type { Command } from '../types'

// Everything the command palette can do. Settings > Keyboard shortcuts lists the ones with keys.

/** The commands that make sense right now (home or a project). */
export function useCommands(): Command[] {
  const ui = useUi()
  const currentId = useProjects((s) => s.currentId)
  const { mutateAsync: openFolder } = useOpenFolder()
  const select = useModels((s) => s.select)
  const { options } = useModelOptions()
  const newChat = useChat((s) => s.newChat)
  const inProject = ui.page === 'project' && !!currentId
  // Only Forge's admins see this; Forge Cloud refuses the stats to anyone else.
  const admin = useIsAdmin()

  return useMemo(() => {
    const list: Command[] = [
      {
        id: 'new',
        icon: 'add',
        label: 'Project: New Project…',
        keys: ['⌘', 'N'],
        run: () => ui.go('home')
      },
      {
        id: 'updates',
        icon: 'sync',
        label: 'Forge: Check for Updates',
        run: () => window.dispatchEvent(new Event('forge:check-updates'))
      },
      // Billing lives in Settings, so it's there from Home too.
      {
        id: 'billing',
        icon: 'credit-card',
        label: 'Billing: Plan',
        run: () => ui.openBilling('plan')
      },
      {
        id: 'usage',
        icon: 'graph',
        label: 'Billing: Usage This Month',
        run: () => ui.openBilling('usage')
      },
      {
        id: 'invoices',
        icon: 'file-text',
        label: 'Billing: Invoices',
        run: () => ui.openBilling('invoices')
      },
      {
        id: 'setup',
        icon: 'tools',
        label: 'Forge: Set Up Forge Again…',
        run: () => ui.go('onboarding')
      },
      {
        id: 'tour',
        icon: 'play-circle',
        label: 'Help: Welcome Tour',
        run: () => ui.setTourOpen(true)
      },
      {
        id: 'whatsnew',
        icon: 'sparkle',
        label: 'Help: What’s New',
        run: () => ui.setWhatsNewOpen(true)
      },
      {
        id: 'open',
        icon: 'folder-opened',
        label: `Project: Open from This ${COMPUTER}…`,
        keys: ['⌘', 'O'],
        run: async () => {
          if (await openFolder().catch(() => null)) ui.go('project')
        }
      }
    ]
    if (inProject) {
      const pid = currentId!
      list.push(
        {
          id: 'rename',
          icon: 'edit',
          label: 'Project: Rename…',
          run: () => ui.startProjectAction('rename')
        },
        {
          id: 'reveal',
          icon: 'folder',
          label: `Project: Show in ${FILE_MANAGER}`,
          run: () => revealProject(pid)
        },
        {
          id: 'remove',
          icon: 'close',
          label: 'Project: Remove from Forge…',
          run: () => ui.startProjectAction('remove')
        },
        {
          id: 'trash',
          icon: 'trash',
          label: 'Project: Move to Trash…',
          run: () => ui.startProjectAction('trash')
        },
        {
          id: 'chat',
          icon: 'comment-discussion',
          label: 'Chat: New Chat',
          keys: ['⌘', 'L'],
          run: () => void newChat(pid)
        },
        {
          id: 'preview',
          icon: 'browser',
          label: 'View: Preview',
          run: () => ui.showTab('preview')
        },
        { id: 'code', icon: 'code', label: 'View: Code', run: () => ui.showTab('code') },
        {
          id: 'history',
          icon: 'history',
          label: 'View: History',
          run: () => ui.showTab('history')
        },
        {
          id: 'browser',
          icon: 'link-external',
          label: 'Preview: Open in Browser',
          run: () => openPreviewInBrowser(pid)
        },
        {
          id: 'connectors',
          icon: 'plug',
          label: 'Connectors: Browse…',
          run: () => ui.openConnectors()
        },
        {
          id: 'settings',
          icon: 'settings-gear',
          label: 'Project: Settings (Secrets, Skills, Notes, Permissions)',
          run: () => ui.openSettings()
        },
        {
          id: 'toggle-chat',
          icon: 'layout-sidebar-left',
          label: 'View: Toggle Chat',
          run: ui.toggleChat
        },
        { id: 'toggle-logs', icon: 'layout-panel', label: 'View: Toggle Logs', run: ui.toggleLogs }
      )
    }
    for (const m of options ?? [])
      if (m.available)
        list.push({
          id: `model:${m.id}`,
          icon: 'sparkle',
          label: `AI Model: Switch to ${m.label}`,
          run: () => select(m.id)
        })
    list.push(
      {
        id: 'app-settings',
        icon: 'settings-gear',
        label: 'Preferences: Open Settings',
        keys: ['⌘', ','],
        run: () => ui.openAppSettings()
      },
      {
        id: 'links-ask',
        icon: 'link-external',
        label: 'Preferences: Ask Where to Open Links Again',
        run: () => rememberLinkChoice(null)
      },
      {
        id: 'theme-toggle',
        icon: 'color-mode',
        label: 'Preferences: Toggle Light/Dark Theme',
        run: () => ui.setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark')
      },
      {
        id: 'theme-dark',
        icon: 'color-mode',
        label: 'Preferences: Color Theme: Dark Modern',
        run: () => ui.setTheme('dark')
      },
      {
        id: 'theme-light',
        icon: 'color-mode',
        label: 'Preferences: Color Theme: Light Modern',
        run: () => ui.setTheme('light')
      },
      {
        id: 'theme-graphite-dark',
        icon: 'color-mode',
        label: 'Preferences: Color Theme: Graphite Dark',
        run: () => ui.setTheme('graphite-dark')
      },
      {
        id: 'theme-graphite-light',
        icon: 'color-mode',
        label: 'Preferences: Color Theme: Graphite Light',
        run: () => ui.setTheme('graphite-light')
      },
      {
        id: 'theme-ember',
        icon: 'color-mode',
        label: 'Preferences: Color Theme: Ember',
        run: () => ui.setTheme('ember')
      },
      {
        id: 'theme-moss',
        icon: 'color-mode',
        label: 'Preferences: Color Theme: Moss',
        run: () => ui.setTheme('moss')
      },
      {
        id: 'theme-system',
        icon: 'color-mode',
        label: `Preferences: Color Theme: Match ${OS_NAME}`,
        run: () => ui.setTheme('system')
      },
      { id: 'home', icon: 'home', label: 'Go: Home (All Projects)', run: () => ui.go('home') }
    )
    if (admin)
      list.push({
        id: 'admin-stats',
        icon: 'graph-line',
        label: 'Admin: Stats',
        run: () => ui.openAppSettings('admin')
      })
    return list
  }, [ui, currentId, inProject, openFolder, options, select, newChat, admin])
}
