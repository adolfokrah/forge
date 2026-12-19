import { MOCK_CHATS } from '../../content/app-mock'
import { GridIcon, PlugIcon, PlusIcon, SearchIcon, SidebarIcon } from './mock-icons'

/** The window's left column: menu, Ama's bakery and its chats, other projects, AI accounts. */
export function MockSidebar({
  current,
  onOpen
}: {
  current: number
  onOpen: (i: number) => void
}): React.JSX.Element {
  return (
    <aside className="side">
      <div className="top">
        <span><SidebarIcon /></span>
        <span><SearchIcon /></span>
      </div>
      <div className="m new"><PlusIcon />New chat</div>
      <div className="m"><GridIcon />Design</div>
      <div className="m"><PlugIcon />Connectors</div>

      <h6>Projects <span aria-hidden="true">＋</span></h6>
      <div className="pj open"><span className="car">▾</span><i className="c3">A</i>Ama’s bakery</div>
      <div className="kids">
        {MOCK_CHATS.map((chat, i) => (
          <button
            key={chat.title}
            type="button"
            className={`s ${i === current ? 'on' : ''}`}
            aria-current={i === current}
            onClick={() => onOpen(i)}
          >
            {chat.title} {chat.age ? <em>{chat.age}</em> : <span className="run" title="Working" />}
          </button>
        ))}
      </div>
      <div className="pj"><span className="car">▸</span><i className="c2">S</i>Strada shoes <em>3d</em></div>
      <div className="pj"><span className="car">▸</span><i className="c4">R</i>Run club app <em>1w</em></div>
      <div className="s more" style={{ paddingLeft: 9 }}>All projects</div>

      <div className="grow" />
      <div className="acc">
        <span className="stk">
          <img className="at3" src="/ai/claude-code-tile.svg" alt="" />
          <img className="at3" src="/ai/chatgpt-tile.svg" alt="" />
          <img className="at3" src="/ai/gemini-tile.svg" alt="" />
        </span>
        <div className="tx"><b>AI accounts</b><small>Claude 33% · ChatGPT 78%</small></div>
        <span className="chv">⌃</span>
      </div>
    </aside>
  )
}
