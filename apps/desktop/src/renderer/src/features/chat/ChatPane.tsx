import { memo, useEffect, useRef, useState } from 'react'
import type { AgentStep, SetupStep, StepState } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { unwrap } from '@renderer/lib/query'
import { useQuery } from '@tanstack/react-query'
import { ModelPicker } from '@renderer/components/ModelPicker'
import { IconButton } from '@renderer/components/ui/Button'
import { Bubble, BubbleContent } from '@renderer/components/ui/bubble'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea
} from '@renderer/components/ui/input-group'
import {
  Message as MessageRow,
  MessageContent,
  MessageHeader
} from '@renderer/components/ui/message'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport
} from '@renderer/components/ui/message-scroller'
import { ChatHistory } from './ChatHistory'
import { Markdown } from './Markdown'
import { SkillMenu } from './SkillMenu'
import { matchCommands, slashQuery, useCommands } from './skills'
import { PromptCard, ThinkingView, TodoList } from './AgentParts'
import { ConnectorCard } from '@renderer/features/connectors/ConnectorCard'
import { splitConnectorMarkers } from '@renderer/features/connectors/useConnectors'
import { EffortPicker } from './EffortPicker'
import { useChatTarget, useComposerOptions } from './composerOptions'
import { useUi } from '@renderer/stores/ui'
import { LimitNotice } from './LimitNotice'
import { useBlocked } from '@renderer/queries/usage'
import { useChat, type Message, type Part } from '@renderer/stores/chat'
import { useQueue } from '@renderer/stores/queue'
import { useCurrentModel } from '@renderer/queries/models'
import { useProjects } from '@renderer/stores/projects'
import { AttachButton, AttachmentTray } from '@renderer/features/attachments/Attachments'
import { dropHandlers, toSent, useAttachments } from '@renderer/features/attachments/useAttachments'

const NO_MESSAGES: Message[] = []

const SETUP_LABELS: Record<SetupStep, string> = {
  files: 'Created your project',
  install: 'Getting the building blocks ready',
  preview: 'Starting the live preview'
}

function StateIcon({ state }: { state: StepState | AgentStep['state'] }): React.JSX.Element {
  if (state === 'done') return <Icon name="pass-filled" className="ok" size={14} />
  if (state === 'failed') return <Icon name="error" className="bad" size={14} />
  if (state === 'running') return <Icon name="loading" spin size={14} />
  return <Icon name="circle-large-outline" className="muted" size={14} />
}

function SetupCard({ projectId }: { projectId: string }): React.JSX.Element | null {
  const setup = useProjects((s) => s.setup[projectId])
  if (!setup || Object.values(setup).every((v) => v === 'done')) return null
  return (
    <div className="msg">
      <div className="msg-head">
        <span className="avatar agent">
          <Icon name="tools" size={12} />
        </span>
        Forge
      </div>
      <div className="msg-body">
        <div className="setup-list">
          {(Object.keys(SETUP_LABELS) as SetupStep[]).map((step) => (
            <div key={step} className={setup[step] === 'done' ? 'done' : ''}>
              <StateIcon state={setup[step]} />
              {SETUP_LABELS[step]}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/** One action. File changes show +/− line counts and open to a short code peek. */
function StepRow({ step }: { step: AgentStep }): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const hasCounts = step.added !== undefined
  const head = (
    <>
      <StateIcon state={step.state} />
      <span className="step">{step.label}</span>
      {hasCounts && (
        <span className="stat">
          {step.added ? <span className="add">+{step.added}</span> : null}
          {step.removed ? <span className="del">−{step.removed}</span> : null}
        </span>
      )}
    </>
  )
  const peek = step.preview ?? step.output ?? null
  if (!peek) {
    return (
      <div className="tool-row" title={step.detail ?? undefined}>
        {head}
      </div>
    )
  }
  return (
    <div className="step-peek">
      <button
        type="button"
        className="tool-row"
        title={step.detail ?? undefined}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {head}
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={12} className="muted" />
      </button>
      {open && (
        <pre className="code-peek">
          {step.detail && <div className="code-peek-file">{step.detail}</div>}
          <code>{peek}</code>
        </pre>
      )}
    </div>
  )
}

function Steps({ steps, open }: { steps: AgentStep[]; open: boolean }): React.JSX.Element {
  const rows = (
    <div className="tool">
      {steps.map((s) => (
        <StepRow key={s.id} step={s} />
      ))}
    </div>
  )
  // Short lists stay open; long finished lists fold into one line.
  if (open || steps.length <= 3) return rows
  return (
    <details className="steps">
      <summary>
        <Icon name="chevron-right" />
        <span style={{ flex: 'none' }}>{steps.length} steps</span>
      </summary>
      {rows}
    </details>
  )
}

/** "See it in the Preview": opens the page the AI just built on. */
/** "Home page", "/menu", or "Home page · pricing" for a section. */
function pageLabel(path: string): string {
  const [page, section] = path.split('#')
  const name = !page || page === '/' ? 'Home page' : page
  return section ? `${name} · ${decodeURIComponent(section).replace(/[-_]+/g, ' ')}` : name
}

/** A short name for a card's saved picture: the same reply and page give the same name. */
function shotKey(...parts: string[]): string {
  let a = 0x811c9dc5,
    b = 0x9e3779b9
  for (const ch of parts.join('\u0000')) {
    const c = ch.codePointAt(0)!
    a = Math.imul(a ^ c, 0x01000193) >>> 0
    b = Math.imul(b ^ c, 0x5bd1e995) >>> 0
  }
  return a.toString(36).padStart(7, '0') + b.toString(36).padStart(7, '0')
}

function PreviewCard({
  projectId,
  path,
  reply,
  ready
}: {
  projectId: string
  path: string
  /** The reply's text: the card's picture is saved for this reply. */
  reply: string
  /** The reply is finished (the picture is taken then, once). */
  ready: boolean
}): React.JSX.Element {
  const showTab = useUi((s) => s.showTab)
  // A screenshot of the page as it was built: taken once when the reply finishes, then
  // saved, so the card keeps showing it (not the site as it is now).
  const key = shotKey(projectId, path, reply)
  const shot = useQuery({
    queryKey: ['page-shot', key],
    queryFn: () => unwrap(window.forge.preview.shot(projectId, path, key)),
    enabled: ready,
    staleTime: Infinity,
    gcTime: Infinity,
    retry: 1
  })
  return (
    <button
      type="button"
      className="page-card"
      title="Open it in the Preview"
      onClick={() => {
        showTab('preview')
        void window.forge.preview.go(projectId, path)
      }}
    >
      <span className={cn('page-card-shot', (!ready || shot.isFetching) && 'loading')}>
        {shot.data ? (
          <img src={shot.data} alt="" />
        ) : (
          ready && !shot.isFetching && <Icon name="browser" size={22} />
        )}
      </span>
      <span className="page-card-foot">
        <Icon name="browser" size={14} />
        <span className="page-card-text">
          <b>{pageLabel(path)}</b>
          <span className="muted">Open in the Preview</span>
        </span>
        <Icon name="arrow-right" size={14} />
      </span>
    </button>
  )
}

const PartView = memo(function PartView({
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

const FOLD_CHARS = 1200

/** The user's words. A leading /skill shows as a chip; very long pastes fold. */
function UserText({ text }: { text: string }): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const m = text.match(/^\/([a-z0-9][a-z0-9-]*)(\s[\s\S]*)?$/)
  const body = m ? (m[2] ?? '').trim() : text
  const long = body.length > FOLD_CHARS || body.split('\n').length > 24
  return (
    <>
      {m && (
        <span className="skill-chip">
          <Icon name="mortar-board" size={12} />/{m[1]}
        </span>
      )}
      <div className={long && !open ? 'user-text folded' : 'user-text'}>{body}</div>
      {long && (
        <button type="button" className="link-btn" onClick={() => setOpen((o) => !o)}>
          {open ? 'Show less' : 'Show more'}
        </button>
      )}
    </>
  )
}

const MessageView = memo(function MessageView({
  msg,
  projectId
}: {
  msg: Message
  projectId: string
}): React.JSX.Element {
  if (msg.role === 'user') {
    return (
      <MessageRow className="msg">
        <MessageHeader className="msg-head">
          <span className="avatar user">
            <Icon name="account" size={12} />
          </span>
          You
        </MessageHeader>
        <MessageContent className="msg-body">
          <Bubble variant="muted" className="max-w-full">
            <BubbleContent className="user-bubble">
              {msg.attachments.length > 0 && (
                <div className="sent-attachments">
                  {msg.attachments.map((a, i) =>
                    a.kind === 'file' && a.preview ? (
                      <img key={i} src={a.preview} alt={a.name} title={a.name} />
                    ) : (
                      <span key={i} className="ctx-chip" title={a.kind === 'file' ? a.name : a.url}>
                        <Icon name={a.kind === 'file' ? 'file-pdf' : 'globe'} size={12} />
                        {a.kind === 'file' ? a.name : a.url.replace(/^https?:\/\/(www\.)?/, '')}
                      </span>
                    )
                  )}
                </div>
              )}
              <UserText text={msg.text} />
            </BubbleContent>
          </Bubble>
        </MessageContent>
      </MessageRow>
    )
  }
  const working = msg.status === 'working'
  return (
    <MessageRow className="msg">
      <MessageHeader className="msg-head">
        <span className="avatar agent">
          <Icon name="sparkle" size={12} />
        </span>
        Forge
      </MessageHeader>
      <MessageContent className="msg-body">
        {msg.parts.map((p, i) => (
          <PartView
            key={i}
            part={p}
            working={working}
            last={i === msg.parts.length - 1}
            projectId={projectId}
          />
        ))}
        {working && (
          <div className="thinking">
            <Icon name="loading" spin />
            <span className="shimmer">
              {msg.quiet
                ? 'No word from the AI for 2 minutes. It may still be working; you can stop it.'
                : msg.parts.length
                  ? 'Working…'
                  : 'Thinking…'}
            </span>
          </div>
        )}
        {msg.status === 'failed' && msg.error && (
          <div className="msg-error">
            <Icon name="error" size={14} />
            <span>{msg.error}</span>
          </div>
        )}
      </MessageContent>
    </MessageRow>
  )
})

// The chat is split so each part redraws only for what it shows: the message list for
// new words of a reply, the chat box for typing (typing used to redraw every message).
export function ChatPane({ projectId }: { projectId: string }): React.JSX.Element {
  const loadProject = useChat((s) => s.loadProject)
  const newChat = useChat((s) => s.newChat)
  const working = useChat((s) => {
    const list = s.messages[s.currentChat[projectId] ?? '']
    const last = list?.[list.length - 1]
    return last?.role === 'assistant' && last.status === 'working'
  })
  useEffect(() => {
    void loadProject(projectId)
  }, [projectId, loadProject])

  return (
    <aside className="chat">
      <div className="pane-head">
        <span className="section-label title">Chat</span>
        <IconButton title="New chat" disabled={working} onClick={() => void newChat(projectId)}>
          <Icon name="add" />
        </IconButton>
        <ChatHistory projectId={projectId} />
      </div>
      <MessageList projectId={projectId} />
      <Composer projectId={projectId} />
    </aside>
  )
}

// shadcn/ui's Message Scroller: follows the reply while you're at the bottom (scrolling
// up to read stays put), your message settles near the top as the reply streams in under
// it, and messages off screen aren't drawn.
function MessageList({ projectId }: { projectId: string }): React.JSX.Element {
  const chatId = useChat((s) => s.currentChat[projectId] ?? '')
  const messages = useChat((s) => s.messages[chatId] ?? NO_MESSAGES)
  return (
    <MessageScrollerProvider key={chatId} autoScroll defaultScrollPosition="end">
      <MessageScroller className="chat-scroller">
        <MessageScrollerViewport className="chat-scroll">
          <MessageScrollerContent className="chat-list">
            <SetupCard projectId={projectId} />
            {messages.map((m, i) => (
              <MessageScrollerItem
                key={i}
                messageId={`${chatId}-${i}`}
                scrollAnchor={m.role === 'user'}
              >
                <MessageView msg={m} projectId={projectId} />
              </MessageScrollerItem>
            ))}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton title="Jump to the latest" />
      </MessageScroller>
    </MessageScrollerProvider>
  )
}

function Composer({ projectId }: { projectId: string }): React.JSX.Element {
  const send = useChat((s) => s.send)
  const cancel = useChat((s) => s.cancel)
  // Only what the box needs about the reply: whether it's still going.
  const lastStatus = useChat((s) => {
    const list = s.messages[s.currentChat[projectId] ?? '']
    const last = list?.[list.length - 1]
    return last?.role === 'assistant' ? last.status : null
  })
  const working = lastStatus === 'working'
  const model = useCurrentModel()
  const blocked = useBlocked(model)
  const [text, setText] = useState('')
  const att = useAttachments(projectId)
  // "/" opens every skill and command the picked AI can run.
  const { commands, reload: reloadSkills } = useCommands(projectId, model?.id ?? null)
  const openSettings = useUi((s) => s.openSettings)
  const query = slashQuery(text)
  const skillItems = query === null ? [] : matchCommands(commands, query)
  const [skillIndex, setSkillIndex] = useState(0)
  const pickSkill = (name: string): void => {
    setText(`/${name} `)
    setSkillIndex(0)
  }
  const { effort, planFirst, setEffort, setPlanFirst } = useComposerOptions()
  const target = useChatTarget((s) => s.target[projectId] ?? 'site')
  // "Try asking" in Connectors puts its example here.
  const draft = useUi((s) => s.draft)
  const seenDraft = useRef(draft.n)
  useEffect(() => {
    if (draft.n === seenDraft.current) return
    seenDraft.current = draft.n
    const t = setTimeout(() => setText(draft.text), 0)
    return () => clearTimeout(t)
  }, [draft])
  // Messages written while Forge works wait here and go one at a time, like Claude Code.
  const queued = useQueue((s) => s.items[projectId]) ?? []
  const queue = useQueue()
  const sendQueued = (): void => {
    const next = queue.shift(projectId)
    if (next) void send(projectId, next.text, next.modelId, next.attachments, next.options)
  }
  // When a reply finishes, the next queued message goes. After Stop or an error
  // the queue waits for "Send now", so nothing runs that the person didn't expect.
  const prevStatus = useRef(lastStatus)
  useEffect(() => {
    const was = prevStatus.current
    prevStatus.current = lastStatus
    if (was === 'working' && lastStatus === 'done' && !blocked) {
      const t = setTimeout(sendQueued, 300)
      return () => clearTimeout(t)
    }
    return undefined
  }, [lastStatus]) // eslint-disable-line react-hooks/exhaustive-deps

  const submit = (): void => {
    const t = text.trim()
    if (!t || !model || blocked) return
    const inputs = att.toInputs()
    const shown = toSent(att.drafts)
    setText('')
    att.clear()
    if (working || queued.length)
      queue.add(projectId, {
        text: t,
        modelId: model.id,
        attachments: { inputs, shown },
        options: { effort, planFirst, target }
      })
    else void send(projectId, t, model.id, { inputs, shown }, { effort, planFirst, target })
  }

  return (
    <div className="composer">
      <LimitNotice model={model} />
      {queued.length > 0 && (
        <div className="queue" aria-label="Queued messages">
          <div className="queue-head">
            <Icon name="list-ordered" size={13} />
            <span>
              {queued.length} queued · {working ? 'sends when Forge finishes' : 'paused'}
            </span>
            {!working && (
              <button type="button" className="link" onClick={sendQueued}>
                Send now
              </button>
            )}
          </div>
          {queued.map((q, i) => (
            <div key={q.id} className="queue-row">
              <span className="queue-n">{i + 1}</span>
              <span className="queue-text" title={q.text}>
                {q.text}
                {q.attachments.shown.length > 0 && (
                  <span className="muted"> · {q.attachments.shown.length} attached</span>
                )}
              </span>
              <IconButton
                title="Edit: put it back in the chat box"
                onClick={() => {
                  queue.remove(projectId, q.id)
                  setText(q.text)
                }}
              >
                <Icon name="edit" size={13} />
              </IconButton>
              <IconButton
                title="Remove from the queue"
                onClick={() => queue.remove(projectId, q.id)}
              >
                <Icon name="close" size={13} />
              </IconButton>
            </div>
          ))}
        </div>
      )}
      <InputGroup className="prompt-box" {...dropHandlers((f) => void att.addFiles(f))}>
        {query !== null && (
          <SkillMenu
            items={skillItems}
            active={Math.min(skillIndex, Math.max(0, skillItems.length - 1))}
            onPick={(c) => pickSkill(c.name)}
            onManage={() => {
              setText('')
              openSettings('skills')
            }}
          />
        )}
        {(att.drafts.length > 0 || att.error) && (
          <InputGroupAddon align="block-start" className="p-0">
            <AttachmentTray drafts={att.drafts} error={att.error} onRemove={att.remove} />
          </InputGroupAddon>
        )}
        <InputGroupTextarea
          placeholder={
            working
              ? 'Queue another message… (sends when Forge finishes)'
              : planFirst
                ? 'Describe the change. Forge plans it first… (/ for skills)'
                : 'Ask for a change… (/ for skills and commands)'
          }
          value={text}
          onFocus={reloadSkills}
          onChange={(e) => {
            setText(e.target.value)
            setSkillIndex(0)
          }}
          onKeyDown={(e) => {
            // While the skills list is open, arrows move and Enter/Tab picks.
            if (query !== null && skillItems.length) {
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault()
                const n = skillItems.length
                setSkillIndex((i) => (i + (e.key === 'ArrowDown' ? 1 : n - 1)) % n)
                return
              }
              if (e.key === 'Enter' || e.key === 'Tab') {
                e.preventDefault()
                pickSkill(skillItems[Math.min(skillIndex, skillItems.length - 1)].name)
                return
              }
            }
            if (e.key === 'Escape' && query !== null) {
              setText('')
              return
            }
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              submit()
            }
          }}
        />
        <InputGroupAddon align="block-end" className="prompt-toolbar cursor-default">
          <AttachButton
            scope={projectId}
            onFiles={(f) => void att.addFiles(f)}
            onLink={att.addLink}
          />
          <EffortPicker value={effort} onChange={setEffort} />
          <button
            type="button"
            className={cn('composer-opt', planFirst && 'on')}
            aria-pressed={planFirst}
            title="Plan first: Forge shows you a plan to approve before changing anything"
            onClick={() => setPlanFirst(!planFirst)}
          >
            <Icon name="checklist" size={14} />
            {planFirst && 'Plan first'}
          </button>

          <span className="spacer" />
          <ModelPicker up />
          {working && text.trim() && (
            <button
              type="button"
              className="send-btn"
              title="Queue (Enter): sends when Forge finishes"
              disabled={!model || blocked}
              onClick={submit}
            >
              <Icon name="list-ordered" />
            </button>
          )}
          {working ? (
            <button
              type="button"
              className="send-btn"
              title="Stop"
              style={{ background: 'var(--button2-bg)', color: 'var(--fg)' }}
              onClick={() => cancel(projectId)}
            >
              <Icon name="debug-stop" />
            </button>
          ) : (
            <button
              type="button"
              className="send-btn"
              title="Send (Enter)"
              disabled={!text.trim() || !model || blocked}
              onClick={submit}
            >
              <Icon name="arrow-up" />
            </button>
          )}
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}
