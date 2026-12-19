import { Microphone } from '@phosphor-icons/react'
import { DialogHead } from '@renderer/components/dialog/DialogHead'
import { Button } from '@renderer/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogFooter } from '@renderer/components/ui/dialog'
import { Progress } from '@renderer/components/ui/progress'
import { useAppSettings } from '@renderer/queries/settings'
import { cn } from '@renderer/lib/cn'
import { CARD, ERROR, FOOTER, PRIMARY, SECONDARY } from '@renderer/lib/dialog-classes'
import { megabytes, VOICE_MODEL_INFO } from '../lib/models'
import type { VoiceInputState } from '../hooks/useVoiceInput'

/** First use of voice typing: the one-time speech model download, with its progress. */
export function VoiceDownloadDialog({ voice }: { voice: VoiceInputState }): React.JSX.Element {
  const { voiceModel } = useAppSettings()
  const info = VOICE_MODEL_INFO[voiceModel]
  const size = voice.models.status?.models.find((m) => m.id === voiceModel)?.bytes ?? 0
  const progress = voice.models.progress[voiceModel]
  const busy = !!progress && !progress.error
  return (
    <Dialog open={voice.asking} onOpenChange={voice.setAsking}>
      <DialogContent showCloseButton={false} className={cn(CARD, 'sm:max-w-[460px]')}>
        <DialogHead
          title="Turn on voice typing"
          subtitle={`Speak instead of typing. Forge downloads a speech model once (${info.name}, ${megabytes(size)}) and turns your voice into text on this computer. Nothing you say leaves it.`}
          icon={
            <span className="grid size-[30px] shrink-0 place-items-center rounded-[8px] border border-line bg-ink-3">
              <Microphone size={16} />
            </span>
          }
        />
        {busy && (
          <div className="flex flex-col gap-1.5">
            <Progress value={progress.percent ?? 0} className="h-1.5" />
            <span className="text-[12.5px] text-text-faint">
              Downloading… {progress.percent ?? 0}%
            </span>
          </div>
        )}
        {voice.error && <p className={ERROR}>{voice.error}</p>}
        <DialogFooter className={FOOTER}>
          <DialogClose asChild>
            <Button type="button" variant="outline" size="sm" className={SECONDARY}>
              {busy ? 'Hide' : 'Not now'}
            </Button>
          </DialogClose>
          <Button size="sm" className={PRIMARY} disabled={busy} onClick={voice.download}>
            Download {megabytes(size)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
