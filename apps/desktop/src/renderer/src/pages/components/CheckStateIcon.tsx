import { Icon } from '@renderer/components/ui/Icon'

/** A setup row's icon: busy, ready, missing or needing attention. */
export function CheckStateIcon({
  ok,
  busy,
  missing
}: {
  ok: boolean
  busy: boolean
  missing: boolean
}): React.JSX.Element {
  if (busy) return <Icon name="loading" spin />
  if (ok) return <Icon name="pass-filled" className="ok" />
  return missing ? <Icon name="error" className="bad" /> : <Icon name="warning" className="warn" />
}
