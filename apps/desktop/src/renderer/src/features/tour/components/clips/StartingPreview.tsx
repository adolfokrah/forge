import { Icon } from '@renderer/components/ui/Icon'

/** The Preview tab while the live preview starts. */
export function StartingPreview(): React.JSX.Element {
  return (
    <div className="preview-empty" data-tour="preview">
      <div>
        <Icon name="loading" spin size={24} />
        <span>Starting the live preview…</span>
      </div>
    </div>
  )
}
