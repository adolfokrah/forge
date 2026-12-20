import { CaretRight, CircleNotch, Sparkle } from '@phosphor-icons/react'
import { useState } from 'react'
import type { MockItem, MockTab, StradaPageId } from '../../content/app-mock'
import { FrameShot } from './FrameShot'
import { MockWorked } from './MockWorked'

/** Text with **bold** highlights, as the AI writes it. */
function Rich({ text }: { text: string }): React.JSX.Element {
  return (
    <>
      {text.split('**').map((part, i) =>
        i % 2 ? (
          <strong key={i} className="font-medium text-(--am-paper)">
            {part}
          </strong>
        ) : (
          part
        )
      )}
    </>
  )
}

/** The AI's to-do list, like the app's; visitors can tick items. */
function Todo({ list, done }: { list: string[]; done: number }): React.JSX.Element {
  const [ticked, setTicked] = useState(() => list.map((_, i) => i < done))
  return (
    <div className="rounded-[12px] border border-(--am-line) bg-(--am-ink-2) px-3 py-2.5">
      <div className="mb-1 flex justify-between text-[13px] text-(--am-faint)">
        <span>To-do</span>
        <span>
          {ticked.filter(Boolean).length} of {list.length}
        </span>
      </div>
      {list.map((t, i) => (
        <button
          key={t}
          type="button"
          aria-pressed={ticked[i]}
          onClick={() => setTicked((v) => v.map((x, j) => (j === i ? !x : x)))}
          className={`flex w-full items-center gap-[9px] py-[3px] text-left text-[14px] ${ticked[i] ? 'text-(--am-faint) line-through' : 'text-(--am-muted)'}`}
        >
          <span
            className={`size-3 shrink-0 rounded-full border-[1.5px] border-(--am-faint) ${ticked[i] ? 'bg-(--am-faint)' : ''}`}
          />
          {t}
        </button>
      ))}
    </div>
  )
}

/** One message or part of a reply in the window's chat, drawn like the app's. */
export function MockMessage({
  item,
  onOpen
}: {
  item: MockItem
  onOpen: (tab: MockTab, page?: StradaPageId) => void
}): React.JSX.Element {
  switch (item.kind) {
    case 'me':
      return (
        <div className="ml-auto max-w-[85%] rounded-[14px] bg-(--am-ink-3) px-4 py-2.5 leading-[1.45]">
          {item.text}
        </div>
      )
    case 'steps':
      return (
        <div className="flex flex-col gap-3 text-(--am-muted)">
          {item.list.map((s) => (
            <span key={s} className="flex items-center gap-2">
              <Sparkle className="size-[15px] text-(--am-faint)" />
              {s}
            </span>
          ))}
        </div>
      )
    case 'worked':
      return <MockWorked time={item.time} items={item.items} onOpen={onOpen} />
    case 'todo':
      return <Todo list={item.list} done={item.done} />
    case 'ai':
      return (
        <p className="leading-[1.6] text-(--am-muted)">
          <Rich text={item.text} />
        </p>
      )
    case 'live':
      return (
        <span className="flex items-center gap-2 text-(--am-faint)">
          <CircleNotch className="size-[14px] animate-spin motion-reduce:animate-none" />
          {item.text}
        </span>
      )
    case 'acts':
      return (
        <div className="flex gap-3.5 text-[13.5px] text-(--am-faint)">
          <span>Copy</span>
          <span>Retry</span>
          <span>now</span>
        </div>
      )
    case 'card':
      return (
        <div className="relative block w-full cursor-pointer overflow-hidden rounded-[12px] border border-(--am-line) bg-(--am-ink-2) text-left hover:border-(--am-line-strong)">
          {/* Opens the page. Laid over the card, so its name isn't mixed with the page's text. */}
          <button
            type="button"
            aria-label={`${item.title}: ${item.tab === 'design' ? 'open in Design' : 'open in the Preview'}`}
            onClick={() => onOpen(item.tab, item.page)}
            className="absolute inset-0 z-10 cursor-pointer rounded-[12px]"
          />
          <div className="h-[176px] overflow-hidden border-b border-(--am-line)" aria-hidden="true">
            <FrameShot page={item.page ?? 'home'} scale={378 / 1280} height={176 / (378 / 1280)} />
          </div>
          <span className="flex items-center gap-2 px-3.5 py-2.5">
            <span className="min-w-0 flex-1">
              <b className="block font-medium">{item.title}</b>
              <small className="block text-[13px] text-(--am-faint)">{item.sub}</small>
            </span>
            <span className="flex items-center gap-1 text-(--am-muted)">
              {item.tab === 'design' ? 'Open in Design' : 'Open in the Preview'}
              <CaretRight className="size-3" />
            </span>
          </span>
        </div>
      )
  }
}
