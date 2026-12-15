import type { ConnectorInfo } from '@shared/models'
import { statusOf } from '../lib/connector-status'
import { SectionLabel } from './SectionLabel'
import { StatusDot } from './StatusDot'

/** The detail's Overview (frames: .kv, .ask): its state and facts, then examples to ask. */
export function DetailOverview({
  c,
  signIn,
  requires,
  setDraft
}: {
  c: ConnectorInfo
  signIn: string
  requires: string[]
  setDraft: (text: string) => void
}): React.JSX.Element {
  const status = statusOf(c)
  const rows: [string, React.ReactNode][] = [
    ['Status', <StatusDot key="s" tone={status.tone} label={status.label} />],
    ['Category', c.category],
    ['Publisher', c.publisher],
    ['Sign-in', signIn],
    ...(c.needsServer ? [['Adds', 'A small server to your site'] as [string, string]] : []),
    ...(!c.added && requires.length ? [['Also adds', requires.join(', ')] as [string, string]] : [])
  ]
  return (
    <>
      <dl>
        {rows.map(([k, v]) => (
          <div
            key={k}
            className="flex items-center justify-between gap-4 border-b border-line py-[9px] text-[12.5px]"
          >
            <dt className="text-text-faint">{k}</dt>
            <dd className="min-w-0 truncate text-right text-paper">{v}</dd>
          </div>
        ))}
      </dl>
      {c.tryAsking.length > 0 && (
        <div className="mt-[18px]">
          <SectionLabel title="Try asking" />
          {c.tryAsking.map((t) => (
            <button
              key={t}
              type="button"
              title="Put this in the chat box"
              className="mb-[6px] block w-full rounded-[10px] border border-line bg-ink px-3 py-[9px] text-left text-[12.5px] text-text-muted hover:border-text-faint hover:text-paper"
              onClick={() => setDraft(t)}
            >
              “{t}”
            </button>
          ))}
        </div>
      )}
    </>
  )
}
