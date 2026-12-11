import type { UseNavigateResult } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { fileUrl } from '../lib/install-links'
import type { Search } from '../lib/install-search'
import { startDownload } from './useDownload'

const DOWNLOADED = 'forge-downloaded'

/**
 * Whether the install page shows, and whether this visit started a download. Arriving from
 * a download button starts that file; opened on its own, the page goes to the homepage.
 */
export function useInstallGate(
  search: Search,
  navigate: UseNavigateResult<'/install'>
): { started: boolean; allowed: boolean } {
  // This page is only for people who just clicked a download button. Arriving from one
  // starts that file once, notes it for this browser tab (so switching systems or a
  // refresh keeps the page), then drops the flag so nothing downloads twice.
  // Anyone who opens /install on its own goes to the homepage instead.
  const [started, setStarted] = useState(false)
  const [allowed, setAllowed] = useState(false)
  const once = useRef(false)
  useEffect(() => {
    if (once.current) return
    once.current = true
    if (search.download && search.os) {
      setStarted(true)
      setAllowed(true)
      try {
        sessionStorage.setItem(DOWNLOADED, '1')
      } catch {
        // storage blocked: the page still shows this time
      }
      startDownload(fileUrl(search.os, search.file))
      void navigate({ search: { os: search.os, file: search.file }, replace: true })
      return
    }
    let downloaded = false
    try {
      downloaded = sessionStorage.getItem(DOWNLOADED) === '1'
    } catch {
      // storage blocked: treat as a direct visit
    }
    if (downloaded) setAllowed(true)
    else void navigate({ to: '/', replace: true })
  }, [search.download, search.os, search.file, navigate])

  return { started, allowed }
}
