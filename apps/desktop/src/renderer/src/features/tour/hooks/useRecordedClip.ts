import { useCallback, useEffect } from 'react'
import type { SceneScript } from '../lib/timeline'
import { useDemoClock } from './useDemoClock'

/** What a recorder (the website's scenes/record.mjs) watches: drawn, and played to the end. */
type SceneFlags = { ready?: boolean; done?: boolean }

/** Plays one clip once for a recording, telling the recorder when it starts and ends. */
export function useRecordedClip(clip: string, script: SceneScript): number {
  const ended = useCallback(() => {
    ;(window as unknown as { __scene: SceneFlags }).__scene.done = true
  }, [])
  const { t } = useDemoClock(clip, ended, { length: script.length, pace: script.pace })
  useEffect(() => {
    ;(window as unknown as { __scene: SceneFlags }).__scene = { ready: true, done: false }
  }, [])
  return t
}
