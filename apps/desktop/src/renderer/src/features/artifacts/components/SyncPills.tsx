import type { ArtifactComponent, Artifacts } from '@shared/models'
import { SyncPill } from './SyncPill'

/** The buttons at the board's top right: the site style and the components, synced with the site. */
export function SyncPills({
  data,
  components,
  matchStyle,
  applyStyle,
  rebuildComponents,
  applyComponents,
  shift
}: {
  data: Artifacts
  components: ArtifactComponent[]
  matchStyle: () => void
  applyStyle: () => void
  rebuildComponents: () => void
  applyComponents: () => void
  /** A panel's width on the board's right: the pills sit left of it. */
  shift: number
}): React.JSX.Element {
  return (
    <div
      className="absolute top-3 z-[36] flex gap-1.5"
      style={{ right: 12 + shift }}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <SyncPill
        testId="sync-style"
        icon={data.style ? 'pass-filled' : 'symbol-color'}
        on={data.style}
        label={data.style ? 'Site style' : "Match my site's style"}
        changes={data.styleChanges.length}
        changesTitle={data.styleChanges
          .map((c) => `${c.name}: ${c.before || 'new'} → ${c.after}`)
          .join('\n')}
        pull={{
          label: data.style ? 'Update from my site' : "Match my site's style",
          detail: data.styleChanges.length
            ? `Replaces the board's style with the site's, including ${data.styleChanges.length} change${data.styleChanges.length === 1 ? '' : 's'} not on the site yet.`
            : "Copies the site's colours, fonts, corners and spacing onto the board.",
          run: matchStyle
        }}
        push={
          data.style
            ? {
                label: 'Apply to my site',
                detail: data.styleChanges.length
                  ? `Puts ${data.styleChanges.length} style change${data.styleChanges.length === 1 ? '' : 's'} from the board into the site's own design tokens.`
                  : 'The board and the site already match.',
                run: applyStyle,
                disabled: !data.styleChanges.length
              }
            : null
        }
      />
      <SyncPill
        testId="sync-components"
        icon={components.length ? 'pass-filled' : 'symbol-class'}
        on={components.length > 0}
        label={components.length ? `Components · ${components.length}` : 'Make components'}
        changes={data.componentChanges.length}
        changesTitle={data.componentChanges.map((c) => `${c.title}: ${c.change}`).join('\n')}
        pull={{
          label: components.length ? 'Update from my site' : 'Make components from my site',
          detail: data.componentChanges.length
            ? `Rebuilds them from the site. Components you changed here are kept unless they miss variants.`
            : 'Every reusable piece of the site and your frames, built on the site style.',
          run: rebuildComponents
        }}
        push={
          components.length
            ? {
                label: 'Apply to my site',
                detail: data.componentChanges.length
                  ? `Updates the site's real components to match ${data.componentChanges.length} change${data.componentChanges.length === 1 ? '' : 's'} on the board, and adds new ones.`
                  : 'The board and the site already match.',
                run: applyComponents,
                disabled: !data.componentChanges.length
              }
            : null
        }
      />
    </div>
  )
}
