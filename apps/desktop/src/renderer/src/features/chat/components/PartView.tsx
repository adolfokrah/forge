import { memo } from 'react'
import type { Part } from '@renderer/lib/chat-messages'
import { GeneratedMediaList } from './GeneratedMediaList'
import { ConnectorCard } from '@renderer/features/connectors/ConnectorCard'
import { splitConnectorMarkers } from '@renderer/features/connectors/lib/chat-markers'
import { Markdown } from './Markdown'
import { groupPreviews } from '../lib/previews'
import { PreviewCards } from './PreviewCards'
import { VideoCard } from './VideoCard'
import { DesignCard } from './DesignCard'
import { AppCard } from './AppCard'
import { PromptCard } from './PromptCard'
import { Steps } from './Steps'
import { ThinkingView } from './ThinkingView'
import { TodoList } from './TodoList'

/** One part of a reply: text, thinking, the to-do list, a card waiting on you, steps, or media. */
export const PartView = memo(function PartView({
  part,
  working,
  last,
  projectId,
  linked,
  mentioned,
  replyFailed,
  editsOnly = false
}: {
  part: Part
  working: boolean
  last: boolean
  /** The reply ended with a failure (its last failed action shows red). */
  replyFailed: boolean
  projectId: string
  /** Files the reply's text already shows; their media tiles are left out. */
  linked: Set<string>
  /** Files the reply's text names, for the "used" marker on a grid of images. */
  mentioned: Set<string>
  /** Steps show only their changed files (the reply's work is folded). */
  editsOnly?: boolean
}): React.JSX.Element | null {
  switch (part.kind) {
    case 'text':
      // [connect:<id>] lines become connector cards, [preview:/path] lines preview cards,
      // [video:<folder>] video cards, [design:<frame>] Design cards, [app] the mobile app's card.
      return (
        <>
          {groupPreviews(splitConnectorMarkers(part.text)).map((seg, i) =>
            'connector' in seg ? (
              <ConnectorCard key={i} projectId={projectId} id={seg.connector} />
            ) : 'video' in seg ? (
              <VideoCard key={i} projectId={projectId} id={seg.video} ready={!working} />
            ) : 'design' in seg ? (
              <DesignCard key={i} projectId={projectId} id={seg.design} />
            ) : 'app' in seg ? (
              <AppCard key={i} projectId={projectId} />
            ) : 'previews' in seg ? (
              <PreviewCards
                key={i}
                projectId={projectId}
                paths={seg.previews}
                reply={part.text}
                ready={!working}
              />
            ) : (
              <Markdown key={i} text={seg.text} projectId={projectId} />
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
      return (
        <Steps
          steps={part.steps}
          open={working}
          lastPart={last}
          replyFailed={replyFailed}
          editsOnly={editsOnly}
        />
      )
    case 'media':
      return (
        <GeneratedMediaList
          projectId={projectId}
          items={part.items.filter((m) => !linked.has(m.path))}
          mentioned={mentioned}
        />
      )
  }
})
