import { Microphone, Stop } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { Spinner } from '@renderer/components/ui/spinner'
import { SELECT_ICON } from '@renderer/features/chat/lib/classes'
import { cn } from '@renderer/lib/cn'
import type { VoiceInputState } from '../hooks/useVoiceInput'
import { VoiceDownloadDialog } from './VoiceDownloadDialog'

const TITLES = {
  idle: 'Voice typing',
  starting: 'Starting the microphone…',
  recording: 'Stop and type what you said',
  transcribing: 'Turning your words into text…'
} as const

/** The chat box's mic: click to talk, click again and the words land in the box. */
export function MicButton({ voice }: { voice: VoiceInputState }): React.JSX.Element | null {
  if (!voice.supported) return null
  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          SELECT_ICON,
          voice.phase === 'recording' && 'text-destructive hover:text-destructive'
        )}
        title={voice.error ?? TITLES[voice.phase]}
        aria-label={TITLES[voice.phase]}
        aria-pressed={voice.phase === 'recording'}
        disabled={voice.phase === 'transcribing' || voice.phase === 'starting'}
        onClick={voice.toggle}
      >
        {voice.phase === 'transcribing' || voice.phase === 'starting' ? (
          <Spinner className="size-[14px]" />
        ) : voice.phase === 'recording' ? (
          <Stop weight="fill" className="size-[13px]" />
        ) : (
          <Microphone className={cn('size-[15px]', voice.error && 'text-warning')} />
        )}
      </Button>
      <VoiceDownloadDialog voice={voice} />
    </>
  )
}
