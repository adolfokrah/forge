import { Icon } from '@renderer/components/ui/Icon'
import { ModelPicker } from '@renderer/components/ModelPicker'
import { AttachButton, AttachmentTray } from '@renderer/features/attachments/Attachments'
import { dropHandlers, type useAttachments } from '@renderer/features/attachments/useAttachments'
import type { ModelOption } from '@shared/models'

/** Home's message box: attachments, the prompt, the model and the start button. */
export function HomePromptBox({
  prompt,
  setPrompt,
  att,
  model,
  busy,
  blocked,
  start
}: {
  prompt: string
  setPrompt: (text: string) => void
  att: ReturnType<typeof useAttachments>
  model: ModelOption | null
  busy: boolean
  blocked: boolean
  start: () => Promise<void>
}): React.JSX.Element {
  return (
    <div className="prompt-box" {...dropHandlers((f) => void att.addFiles(f))}>
      <AttachmentTray drafts={att.drafts} error={att.error} onRemove={att.remove} />
      <textarea
        rows={3}
        autoFocus
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void start()
        }}
        placeholder="A landing page for a coffee subscription called Brewline, with pricing and an FAQ…"
      />
      <div className="prompt-toolbar">
        <AttachButton scope={'home'} onFiles={(f) => void att.addFiles(f)} onLink={att.addLink} />
        <span className="spacer" />
        <ModelPicker />
        <button
          type="button"
          className="send-btn"
          title="Start building (⌘↵)"
          disabled={!prompt.trim() || !model || busy || blocked}
          onClick={() => void start()}
        >
          <Icon name={busy ? 'loading' : 'arrow-up'} spin={busy} />
        </button>
      </div>
    </div>
  )
}
