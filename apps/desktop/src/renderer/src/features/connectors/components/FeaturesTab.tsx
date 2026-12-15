import type { ConnectorInfo } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Badge } from '@renderer/components/ui/badge'
import { COMPUTER } from '@renderer/lib/osWords'
import { SectionLabel } from './SectionLabel'
import { Button } from '@renderer/components/ui/button'
import { asIcon } from '@renderer/lib/icons'

/** The detail's Features: what you can build, what it adds, what Forge may do, and links. */
export function FeaturesTab({
  c,
  openLink
}: {
  c: ConnectorInfo
  /** Resources show when links can be opened (the welcome tour's picture has none). */
  openLink?: (id: string, url: string) => Promise<unknown>
}): React.JSX.Element {
  return (
    <div className="flex flex-col gap-4 text-[13.5px]">
      {c.canBuild.length > 0 && (
        <div>
          <SectionLabel title="What you can build" />
          <ul className="list-disc space-y-1 pl-4 text-text-muted">
            {c.canBuild.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      )}
      {c.features.length > 0 && (
        <div className="flex flex-col gap-3">
          {c.features.map((f) => (
            <div key={f.title} className="flex gap-[10px]">
              <Icon
                name={asIcon(f.icon)}
                className="mt-[2px] size-[14px] flex-none text-text-faint"
              />
              <div>
                <b className="block font-medium text-paper">{f.title}</b>
                <p className="text-text-muted">{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      )}
      {c.actions.length > 0 && (
        <div>
          <SectionLabel
            title={`What Forge can do${c.account || c.oauth ? ` in your ${c.name} account` : ''}`}
          />
          {c.actions.map((a) => (
            <div
              key={a.text}
              className="flex items-center justify-between gap-3 border-b border-line py-2"
            >
              <span className="text-text-muted">{a.text}</span>
              <Badge variant={a.mode === 'always' ? 'secondary' : 'outline'}>
                {a.mode === 'always' ? 'Always' : 'Asks you first'}
              </Badge>
            </div>
          ))}
        </div>
      )}
      {openLink && c.links.length > 0 && (
        <div>
          <SectionLabel title="Resources" />
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            {c.links.map((l) => (
              <Button
                key={l.url}
                variant="link"
                className="h-auto p-0 text-[14px] font-normal text-text-muted hover:text-paper"
                onClick={() => void openLink(c.id, l.url)}
              >
                {l.label}
              </Button>
            ))}
          </div>
        </div>
      )}
      <p className="text-[13px] text-text-faint">
        <Icon name="lock" className="mr-1 inline size-3 align-[-1px]" />
        Your {c.name} keys stay on this {COMPUTER} and are never sent to GitHub.
      </p>
    </div>
  )
}
