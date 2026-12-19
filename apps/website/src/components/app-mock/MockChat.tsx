import { useEffect, useRef } from 'react'
import type { MockItem, MockTab } from '../../content/app-mock'
import type { useModelChoice } from '../../hooks/useModelChoice'
import { MockMessage } from './MockMessage'
import { ModelPicker } from './ModelPicker'
import { PermissionMenu } from './PermissionMenu'
import { DotsIcon, MicIcon, PlusIcon } from './mock-icons'

/** The middle column: the open chat and the composer. Sending adds the message to the chat. */
export function MockChat({
  title,
  items,
  choice,
  draft,
  setDraft,
  input,
  onSend,
  onOpen
}: {
  title: string
  items: MockItem[]
  choice: ReturnType<typeof useModelChoice>
  draft: string
  setDraft: (text: string) => void
  input: React.RefObject<HTMLTextAreaElement | null>
  onSend: (text: string) => void
  onOpen: (tab: MockTab) => void
}): React.JSX.Element {
  const log = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [items])

  const submit = (e?: React.FormEvent): void => {
    e?.preventDefault()
    const text = draft.trim()
    if (!text) return
    onSend(text)
    setDraft('')
  }

  return (
    <section className="chat">
      <header><b>{title}</b><span className="ic"><DotsIcon /></span></header>
      <div className="log" ref={log}>
        {items.map((item, i) => (
          <MockMessage key={`${title}-${i}`} item={item} onOpen={onOpen} />
        ))}
      </div>
      <form className="composer" onSubmit={submit}>
        <div className="box">
          <textarea
            ref={input}
            className="ph inp"
            rows={2}
            placeholder="Ask for a change, @ a frame, / for actions"
            aria-label="Message Forge"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) submit(e)
            }}
          />
          <div className="row">
            <span className="sel icon" title="Attach"><PlusIcon /></span>
            <ModelPicker choice={choice} />
            <span className="sp" />
            <PermissionMenu />
            <span className="divv" />
            <span className="sel icon" title="Talk"><MicIcon /></span>
            <button type="submit" className="send" aria-label="Send">↑</button>
          </div>
        </div>
      </form>
    </section>
  )
}
