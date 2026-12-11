import { Icon } from '@renderer/components/ui/Icon'

/** The selected frame's saved versions: Now, and the ones before it to put back. */
export function FrameVersions({
  versions,
  onRestore
}: {
  versions: { at: number }[]
  onRestore: (at: number) => void
}): React.JSX.Element {
  return (
    <div>
      <div className="section-label">Versions</div>
      <div className="art-versions">
        {versions.map((v, i) => (
          <button
            key={v.at}
            type="button"
            disabled={i === 0}
            title={i === 0 ? 'What the frame shows now' : 'Put this version back'}
            onClick={() => onRestore(v.at)}
          >
            <Icon name={i === 0 ? 'circle-filled' : 'history'} size={12} />
            {i === 0
              ? 'Now'
              : new Date(v.at).toLocaleString([], {
                  dateStyle: 'short',
                  timeStyle: 'short'
                })}
            {i > 0 && <small>Restore</small>}
          </button>
        ))}
      </div>
    </div>
  )
}
