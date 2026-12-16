import { useEffect } from 'react'
import { subscribeProjectEvents } from '@renderer/stores/projects'
import { subscribeChatEvents } from '@renderer/stores/chat'
import { subscribeSetup } from '@renderer/stores/setup'
import { subscribeGitHub } from '@renderer/stores/github'
import { useQueryEvents } from '@renderer/queries/events'
import { useNotificationClicks } from './useNotificationClicks'
import { useChatOnScreen } from './useChatOnScreen'

/**
 * Listens to main's project, chat, setup, GitHub and notification-click events, and tells
 * main which chat is on screen, for as long as the app is open.
 */
export function useAppEventSubscriptions(): void {
  useQueryEvents()
  useNotificationClicks()
  useChatOnScreen()
  // Subscribe once; each returns its own cleanup (Strict Mode runs this twice in dev).
  useEffect(() => {
    const offs = [
      subscribeProjectEvents(),
      subscribeChatEvents(),
      subscribeSetup(),
      subscribeGitHub()
    ]
    return () => offs.forEach((off) => off())
  }, [])
}
