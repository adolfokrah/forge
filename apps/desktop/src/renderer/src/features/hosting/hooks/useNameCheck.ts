import { useEffect, useState } from 'react'
import type { UseQueryResult } from '@tanstack/react-query'
import { useSiteNameCheck, type SiteNameAnswer } from '@renderer/queries/hosting'
import type { Check } from '../types'

/** Is a new site's name free? Checked a moment after typing stops. */
export function useNameCheck(
  name: string,
  updating: boolean
): { check: Check; nameQ: UseQueryResult<SiteNameAnswer> } {
  // Is the name free? Checked a moment after typing stops.
  const [typed, setTyped] = useState(name)
  useEffect(() => {
    const t = setTimeout(() => setTyped(name), 400)
    return () => clearTimeout(t)
  }, [name])
  const nameQ = useSiteNameCheck(typed, !updating)
  const check: Check = updating
    ? { state: 'idle' }
    : nameQ.isFetching
      ? { state: 'checking' }
      : nameQ.error
        ? { state: 'bad', reason: nameQ.error.message }
        : !nameQ.data
          ? { state: 'idle' }
          : nameQ.data.available
            ? { state: 'ok', reason: nameQ.data.mine ? 'You already use this name.' : null }
            : { state: 'bad', reason: nameQ.data.reason }

  return { check, nameQ }
}
