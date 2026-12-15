import { ConnectorsView } from '@renderer/features/connectors/ConnectorsView'
import { NeonView } from '@renderer/features/neon/NeonView'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@renderer/components/ui/button'
import { useFullPageBack } from '../hooks/useFullPageBack'
import type { ProjectPage } from '../lib/project-tabs'

/** A project page opened from the sidebar (Connectors, Neon): the whole width, with a way back to the chat. */
export function ProjectFullPage({
  projectId,
  page,
  connectorFocus
}: {
  projectId: string
  page: ProjectPage
  connectorFocus: string | null
}): React.JSX.Element {
  const { back } = useFullPageBack()
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-ink">
      <div className="app-drag flex h-[42px] flex-none items-center border-b border-line pr-[calc(10px+var(--window-controls))] pl-[calc(10px+var(--shell-inset))]">
        <Button
          variant="ghost"
          size="sm"
          className="h-[30px] gap-[6px] px-[10px] text-[13.5px] text-text-muted hover:text-paper"
          onClick={back}
        >
          <ArrowLeft className="size-[14px]" strokeWidth={1.6} />
          Back to chat
        </Button>
      </div>
      {page === 'connectors' ? (
        <ConnectorsView
          key={connectorFocus ?? 'all'}
          projectId={projectId}
          focus={connectorFocus}
        />
      ) : (
        <NeonView projectId={projectId} />
      )}
    </div>
  )
}
