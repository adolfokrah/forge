import type { MotionRuntimeStatus } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { Spinner } from '@renderer/components/ui/spinner'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from '@renderer/components/ui/empty'
import { SETUP_SIZE } from '../lib/constants'

/** Before the first video: what Motion is for, and setting up its video tools (one click). */
export function MotionSetup({
  status,
  error,
  onInstall
}: {
  status: MotionRuntimeStatus
  error: string | null
  onInstall: () => void
}): React.JSX.Element {
  const installing = status.state === 'installing'
  return (
    <Empty className="flex-1 p-6">
      <div className="flex w-[min(460px,100%)] flex-col items-center gap-5 rounded-[16px] border border-line bg-ink-2 p-7">
        <EmptyHeader>
          <EmptyMedia className="size-10 rounded-[10px] border border-line bg-ink-3 text-paper [&_svg]:size-5">
            <Icon name="film" />
          </EmptyMedia>
          <EmptyTitle className="text-[16px] font-medium text-paper">
            Make videos for your project
          </EmptyTitle>
          <EmptyDescription className="text-[14px] text-text-muted">
            Launch films, social clips, explainers and motion graphics. Ask in the chat and the AI
            makes them; you fine-tune them on a timeline and export an MP4.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent className="max-w-none gap-2">
          {installing ? (
            <p className="flex items-center gap-2 text-[13.5px] text-text-muted" role="status">
              <Spinner /> {status.step ?? 'Setting up'}…
            </p>
          ) : (
            <Button onClick={onInstall}>
              {status.state === 'failed' ? 'Try again' : 'Set up Forge Motion'}
            </Button>
          )}
          {error && !installing && <p className="text-[13px] text-destructive">{error}</p>}
          <p className="text-[12.5px] text-text-faint">
            Forge downloads its video tools first ({SETUP_SIZE}).
          </p>
        </EmptyContent>
      </div>
    </Empty>
  )
}
