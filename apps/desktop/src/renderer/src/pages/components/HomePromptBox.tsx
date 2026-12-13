import { Icon } from '@renderer/components/ui/Icon'
import { ModelPicker } from '@renderer/components/ModelPicker'
import { AttachButton, AttachmentTray } from '@renderer/features/attachments/Attachments'
import { dropHandlers, type useAttachments } from '@renderer/features/attachments/useAttachments'
import type { ModelOption } from '@shared/models'
import type { HomeSource } from '../hooks/useNewProject'
import { SourcePicker } from './SourcePicker'

/** Home's message box: a starting folder or repository, attachments, the prompt and the model. */
export function HomePromptBox({
  prompt,
  setPrompt,
  att,
  model,
  busy,
  blocked,
  source,
  pickFolder,
  pickGithub,
  clearSource,
  start
}: {
  prompt: string
  setPrompt: (text: string) => void
  att: ReturnType<typeof useAttachments>
  model: ModelOption | null
  busy: boolean
  blocked: boolean
  source: HomeSource | null
  pickFolder: () => void
  pickGithub: () => void
  clearSource: () => void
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
        placeholder={
          source
            ? 'What should the AI do with it? Describe it in your own words…'
            : 'A landing page for a coffee subscription called Brewline, with pricing and an FAQ…'
        }
      />
      <div className="prompt-toolbar">
        <AttachButton scope={'home'} onFiles={(f) => void att.addFiles(f)} onLink={att.addLink} />
        <SourcePicker
          source={source}
          pickFolder={pickFolder}
          pickGithub={pickGithub}
          clearSource={clearSource}
        />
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
