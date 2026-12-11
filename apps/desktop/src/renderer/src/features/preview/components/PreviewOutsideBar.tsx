import { Icon } from '@renderer/components/ui/Icon'

/** Over the preview while it's on another website: where it is, and the way back. */
export function PreviewOutsideBar({
  url,
  onBack
}: {
  url: string
  onBack: () => void
}): React.JSX.Element {
  let host = url
  try {
    host = new URL(url).host
  } catch {
    // Shown as it is.
  }
  return (
    <div className="preview-outside" role="status">
      <Icon name="globe" size={14} />
      <span>
        Outside your site: <b>{host}</b>
      </span>
      <button type="button" className="link" onClick={onBack}>
        Back to your site
      </button>
    </div>
  )
}
