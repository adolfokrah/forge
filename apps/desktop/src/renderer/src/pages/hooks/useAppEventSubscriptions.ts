import { useEffect } from 'react'
import { subscribeProjectEvents } from '@renderer/stores/projects'
import { subscribeChatEvents } from '@renderer/stores/chat'
import { subscribeSetup } from '@renderer/stores/setup'
import { subscribeGitHub } from '@renderer/stores/github'
import { useQueryEvents } from '@renderer/queries/events'

/** Listens to main's project, chat, setup and GitHub events for as long as the app is open. */
export function useAppEventSubscriptions(): void {
  useQueryEvents()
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
