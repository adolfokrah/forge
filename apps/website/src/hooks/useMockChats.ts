import { useState } from 'react'
import { MOCK_CHATS, type MockItem, type MockTab } from '../content/app-mock'

/**
 * The chats in the homepage's Forge window: which one is open, which tab it shows, and the
 * messages a visitor sends (kept per chat while the page is open).
 */
export function useMockChats(): {
  current: number
  items: MockItem[]
  tab: MockTab
  setTab: (tab: MockTab) => void
  openChat: (i: number) => void
  send: (text: string, model: string, chat?: number) => void
} {
  const [current, setCurrent] = useState(0)
  const [tab, setTab] = useState<MockTab>(MOCK_CHATS[0].tab)
  const [sent, setSent] = useState<MockItem[][]>(() => MOCK_CHATS.map(() => []))

  const openChat = (i: number): void => {
    setCurrent(i)
    setTab(MOCK_CHATS[i].tab)
  }

  const send = (text: string, model: string, chat = current): void => {
    if (chat !== current) openChat(chat)
    const reply: MockItem[] = [
      { kind: 'me', text },
      { kind: 'ai', text: 'On it. I’ll show you when it’s done.' },
      { kind: 'live', text: `Working · ${model}` }
    ]
    setSent((all) => all.map((list, i) => (i === chat ? [...list, ...reply] : list)))
  }

  return { current, items: [...MOCK_CHATS[current].items, ...sent[current]], tab, setTab, openChat, send }
}
