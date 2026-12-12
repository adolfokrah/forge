import { Icon } from '@renderer/components/ui/Icon'
import { FixWithForgeButton } from '@renderer/components/FixWithForgeButton'

/** Over the preview while the site shows an error: what's wrong, and the AI fixes it. */
export function PreviewErrorBar({
  projectId,
  message,
  logs
}: {
  projectId: string
  message: string
  logs: () => string
}): React.JSX.Element {
  return (
    <div className="preview-error-bar" role="alert">
      <Icon name="warning" size={14} />
      <span>{message}</span>
      <FixWithForgeButton projectId={projectId} problem={message} details={logs} />
    </div>
  )
}
