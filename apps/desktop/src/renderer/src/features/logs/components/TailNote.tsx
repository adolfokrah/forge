import type { TailState } from '@shared/models'
import { Spinner } from '@renderer/components/ui/spinner'
import { LogLine } from './LogLine'

/** What the live part says before any request has arrived. */
export function TailNote({ status }: { status: TailState }): React.JSX.Element {
  switch (status.state) {
    case 'connecting':
      return (
        <div className="flex items-center gap-2 text-text-faint">
          <Spinner className="size-3" /> Connecting to your live site…
        </div>
      )
    case 'on':
      return (
        <div className="text-text-faint">
          Watching your live site. Open it in a browser and each request shows up here.
        </div>
      )
    case 'error':
      return <LogLine line={{ text: status.message, level: 'error' }} />
    default:
      return <div className="text-text-faint">Nothing here yet.</div>
  }
}
