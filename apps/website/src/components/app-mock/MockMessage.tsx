import { useState } from 'react'
import type { MockItem, MockTab } from '../../content/app-mock'

/** Text with **bold** highlights, as the AI writes it in the chat. */
function Rich({ text }: { text: string }): React.JSX.Element {
  return <>{text.split('**').map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))}</>
}

/** A to-do list in the chat; visitors can tick items. */
function Todo({ list, done }: { list: string[]; done: number }): React.JSX.Element {
  const [ticked, setTicked] = useState(() => list.map((_, i) => i < done))
  const flip = (i: number): void => setTicked((t) => t.map((v, j) => (j === i ? !v : v)))
  return (
    <div className="todo">
      <div className="hd">
        <span>To-do</span>
        <span>{ticked.filter(Boolean).length} of {list.length}</span>
      </div>
      {list.map((t, i) => (
        <button key={t} type="button" className={ticked[i] ? 'done' : ''} aria-pressed={ticked[i]} onClick={() => flip(i)}>
          {t}
        </button>
      ))}
    </div>
  )
}

/** One message or block in the window's chat. */
export function MockMessage({ item, onOpen }: { item: MockItem; onOpen: (tab: MockTab) => void }): React.JSX.Element {
  switch (item.kind) {
    case 'me':
      return <div className="me">{item.text}</div>
    case 'ai':
      return <div className="ai"><p><Rich text={item.text} /></p></div>
    case 'live':
      return <div className="live"><i />{item.text}</div>
    case 'todo':
      return <Todo list={item.list} done={item.done} />
    case 'acts':
      return <div className="acts"><span>Copy</span><span>Retry</span><span>now</span></div>
    case 'card':
      return (
        <button type="button" className="card-a" onClick={() => onOpen(item.tab)}>
          <span className="th"><b /><s /></span>
          <span className="tx"><b>{item.title}</b><small>{item.sub}</small></span>
          <span className="go">{item.tab === 'design' ? 'Open in Design ›' : 'Open in the Preview ›'}</span>
        </button>
      )
  }
}
