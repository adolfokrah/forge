import { AppWindow } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { WELL_STATE } from '../lib/problem-classes'
import { PreviewNote } from './PreviewNote'

/** A desktop app's place in the pane: it shows in its own window, outside Forge. */
export function AppWindowPanel({
  running,
  onShow,
  onRestart
}: {
  /** Its window is open; else it opens once the AI starts the app. */
  running: boolean
  onShow: () => void
  onRestart: () => void
}): React.JSX.Element {
  if (!running)
    return (
      <div className={WELL_STATE}>
        <PreviewNote
          icon={<AppWindow className="size-5" />}
          text="Your app opens in its own window when it runs."
        />
      </div>
    )
  return (
    <div className={WELL_STATE}>
      <PreviewNote
        icon={<AppWindow className="size-5" />}
        text="Your app is open in its own window. The AI clicks through and tests it there, native features included."
      >
        <div className="flex gap-2">
          <Button size="sm" onClick={onShow}>
            Show app
          </Button>
          <Button size="sm" variant="outline" onClick={onRestart}>
            Restart
          </Button>
        </div>
      </PreviewNote>
    </div>
  )
}
