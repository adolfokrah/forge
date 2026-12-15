import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { hostOrUrl } from '../lib/preview-text'
import { BAR_BUTTON, PROBLEM_BAR } from '../lib/problem-classes'

/** Above the preview while it's on another website: where it is, and the way back. */
export function PreviewOutsideBar({
  url,
  onBack
}: {
  url: string
  onBack: () => void
}): React.JSX.Element {
  return (
    <div role="status" className={PROBLEM_BAR}>
      <Icon name="globe" className="size-[14px] flex-none text-paper" />
      <div className="min-w-0 flex-1 truncate">
        Outside your site: <b>{hostOrUrl(url)}</b>
      </div>
      <Button variant="outline" size="sm" className={BAR_BUTTON} onClick={onBack}>
        Back to your site
      </Button>
    </div>
  )
}
