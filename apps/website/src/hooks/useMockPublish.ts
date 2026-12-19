import { useState } from 'react'

/** The hero's Publish menu: Strada is live; publish the latest changes, or take it offline (asks twice). */
export function useMockPublish() {
  const [hasChanges, setHasChanges] = useState(true)
  const [publishedAt, setPublishedAt] = useState('2 hours ago')
  const [live, setLive] = useState(true)
  const [confirmOff, setConfirmOff] = useState(false)

  return {
    live,
    hasChanges,
    publishedAt,
    confirmOff,
    publish: () => {
      setHasChanges(false)
      setPublishedAt('just now')
      setLive(true)
    },
    takeOffline: () => {
      if (!confirmOff) return setConfirmOff(true)
      setConfirmOff(false)
      setLive(false)
    },
    resetConfirm: () => setConfirmOff(false)
  }
}
