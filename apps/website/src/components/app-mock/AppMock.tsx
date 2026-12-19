import { useRef, useState } from 'react'
import { MOCK_CHATS } from '../../content/app-mock'
import { useMockChats } from '../../hooks/useMockChats'
import { useFitScale } from '../../hooks/useFitScale'
import { useModelChoice } from '../../hooks/useModelChoice'
import { MockChat } from './MockChat'
import { MockPane } from './MockPane'
import { MockSidebar } from './MockSidebar'

/**
 * The Forge app drawn in HTML for the homepage hero: Ama's bakery with its chats, the
 * site in the Preview tab and hero options on the Design board. Visitors can click
 * through it, switch tabs and models, and send messages. Nothing moves on its own.
 * Drawn at desktop size and shrunk to fit narrower screens; on phones it stops shrinking
 * while still readable and visitors swipe across it.
 */
const WIDTH = 1152
const MIN_SCALE = 0.7

export function AppMock(): React.JSX.Element {
  const chats = useMockChats()
  const choice = useModelChoice()
  const [draft, setDraft] = useState('')
  const input = useRef<HTMLTextAreaElement>(null)
  const fit = useFitScale<HTMLDivElement>(WIDTH, MIN_SCALE)

  return (
    <div ref={fit.ref} className="app-mock-scroll">
      <div
        className="fw"
        role="region"
        aria-label="Try Forge: a sample project, Ama’s bakery"
        style={{ width: WIDTH, zoom: fit.scale }}
      >
        <div className="win">
          <MockSidebar current={chats.current} onOpen={chats.openChat} />
          <MockChat
            title={MOCK_CHATS[chats.current].title}
            items={chats.items}
            choice={choice}
            draft={draft}
            setDraft={setDraft}
            input={input}
            onSend={(text) => chats.send(text, choice.model)}
            onOpen={chats.setTab}
          />
          <MockPane
            tab={chats.tab}
            setTab={chats.setTab}
            onBuild={(frame) => chats.send(`Build “${frame}” into the homepage.`, choice.model, 0)}
            onAsk={(frame) => {
              setDraft(`@${frame} `)
              input.current?.focus()
            }}
          />
        </div>
      </div>
    </div>
  )
}
