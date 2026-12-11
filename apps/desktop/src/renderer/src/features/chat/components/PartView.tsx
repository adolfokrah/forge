import { memo } from 'react'
import type { Part } from '@renderer/lib/chat-messages'
import { ConnectorCard } from '@renderer/features/connectors/ConnectorCard'
import { splitConnectorMarkers } from '@renderer/features/connectors/lib/chat-markers'
import { Markdown } from './Markdown'
import { PreviewCard } from './PreviewCard'
import { PromptCard } from './PromptCard'
import { Steps } from './Steps'
import { ThinkingView } from './ThinkingView'
import { TodoList } from './TodoList'

/** One part of a reply: text, thinking, the to-do list, a card waiting on you, or steps. */
export const PartView = memo(function PartView({
  part,
  working,
  last,
  projectId
}: {
  part: Part
  working: boolean
  last: boolean
  projectId: string
}): React.JSX.Element {
  switch (part.kind) {
    case 'text':
      // [connect:<id>] lines become connector cards, [preview:/path] lines preview cards.
      return (
        <>
          {splitConnectorMarkers(part.text).map((seg, i) =>
            'connector' in seg ? (
              <ConnectorCard key={i} projectId={projectId} id={seg.connector} />
            ) : 'preview' in seg ? (
              <PreviewCard
                key={i}
                projectId={projectId}
                path={seg.preview}
                reply={part.text}
                ready={!working}
              />
            ) : (
              <Markdown key={i} text={seg.text} />
            )
          )}
        </>
      )
    case 'thinking':
      return <ThinkingView text={part.text} live={working && last} />
    case 'todos':
      return <TodoList items={part.items} />
    case 'prompt':
      return <PromptCard projectId={projectId} prompt={part.prompt} answer={part.answer} />
    case 'steps':
      return <Steps steps={part.steps} open={working} />
  }
})
