import { ArrowUp, DotsThree, Microphone, Plus, SidebarSimple } from '@phosphor-icons/react'
import { useEffect, useRef } from 'react'
import type { MockItem, MockTab, StradaPageId } from '../../content/app-mock'
import type { useModelChoice } from '../../hooks/useModelChoice'
import { ICON_BUTTON, SELECT_ICON } from './classes'
import { MockMessage } from './MockMessage'
import { ModelPicker } from './ModelPicker'
import { PermissionMenu } from './PermissionMenu'

/** The chat column, like the app's: its header, the messages, and the chat box. */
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
  onOpen: (tab: MockTab, page?: StradaPageId) => void
}): React.JSX.Element {
  const log = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  // The log stays on the newest message, also while a card's picture grows it, until the
  // visitor scrolls up to read.
  const pinned = useRef(true)
  const toEnd = (): void => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }
  useEffect(() => {
    pinned.current = true
    toEnd()
  }, [items])
  useEffect(() => {
    const box = inner.current
    if (!box || typeof ResizeObserver === 'undefined') return
    const watch = new ResizeObserver(() => pinned.current && toEnd())
    watch.observe(box)
    return () => watch.disconnect()
  }, [])

  const submit = (e?: React.FormEvent | React.KeyboardEvent): void => {
    e?.preventDefault()
    const text = draft.trim()
    if (!text) return
    onSend(text)
    setDraft('')
  }

  return (
    <aside className="flex h-full min-h-0 min-w-0 flex-1 flex-col">
      <header className="flex h-[42px] flex-none items-center gap-2 pr-2.5 pl-4">
        <b className="min-w-0 flex-1 truncate text-[15px] font-medium">{title}</b>
        <span className={ICON_BUTTON}>
          <DotsThree weight="bold" />
        </span>
        <span className={ICON_BUTTON}>
          <SidebarSimple />
        </span>
      </header>
      <div
        ref={log}
        onScroll={(e) => {
          const el = e.currentTarget
          pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40
        }}
        className="no-scrollbar min-h-0 flex-1 overflow-y-auto"
      >
        <div ref={inner} className="flex min-h-full flex-col justify-end gap-[14px] px-[22px] py-[18px]">
          {items.map((item, i) => (
            <MockMessage key={`${title}-${i}`} item={item} onOpen={onOpen} />
          ))}
        </div>
      </div>
      <form className="flex-none px-3 pb-3" onSubmit={submit}>
        <div className="rounded-[16px] border border-(--am-line-strong) bg-(--am-composer) px-3 pt-3 pb-2 focus-within:border-white/30">
          <textarea
            ref={input}
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) submit(e)
            }}
            placeholder="Ask for a change, / for actions"
            aria-label="Message Forge"
            className="block min-h-[36px] w-full resize-none bg-transparent px-0.5 pb-0.5 text-[14px] leading-[1.5] text-(--am-paper) placeholder:text-(--am-muted)"
          />
          <div className="mt-1.5 flex items-center gap-1 text-[13px] text-(--am-faint)">
            <span className={SELECT_ICON}>
              <Plus />
            </span>
            <ModelPicker choice={choice} />
            <span className="flex-1" />
            <PermissionMenu picked={choice.permission} onPick={choice.choosePermission} />
            <span className="mx-0.5 h-4 w-px bg-(--am-line)" />
            <span className={SELECT_ICON} title="Voice typing">
              <Microphone />
            </span>
            <button
              type="submit"
              aria-label="Send"
              disabled={!draft.trim()}
              className="grid size-7 place-items-center rounded-full bg-(--am-paper) text-(--am-ink) disabled:opacity-50"
            >
              <ArrowUp className="size-[15px]" weight="bold" />
            </button>
          </div>
        </div>
      </form>
    </aside>
  )
}
