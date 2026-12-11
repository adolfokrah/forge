import { Icon } from '@renderer/components/ui/Icon'

/** The bar for text retyped in a frame, waiting to go to the AI. */
export function ArtTextEdits(): React.JSX.Element {
  return (
    <div className="art-edits" data-tour="art-edits">
      <Icon name="edit" size={14} />1 text change
      <span className="btn" data-tour="send-edits">
        Send to AI
      </span>
      <span className="btn secondary">Discard</span>
    </div>
  )
}
