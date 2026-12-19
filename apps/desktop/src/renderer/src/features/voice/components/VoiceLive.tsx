import { Spinner } from '@renderer/components/ui/spinner'
import type { VoiceInputState } from '../hooks/useVoiceInput'
import { VoiceWave } from './VoiceWave'

/** While voice typing: the wave as you speak (the words go straight into the box). */
export function VoiceLive({ voice }: { voice: VoiceInputState }): React.JSX.Element | null {
  if (voice.phase === 'idle')
    return voice.error && !voice.asking ? (
      <p role="alert" className="px-[2px] pb-[10px] text-[13px] leading-[1.5] text-warning">
        {voice.error}
      </p>
    ) : voice.notice ? (
      <p className="px-[2px] pb-[10px] text-[13px] leading-[1.5] text-text-faint">{voice.notice}</p>
    ) : null
  return (
    <div className="flex items-center gap-2.5 px-[2px] pb-[10px]" aria-live="polite">
      {voice.phase === 'recording' ? (
        <VoiceWave level={voice.level} />
      ) : (
        <Spinner className="size-3.5 text-text-faint" />
      )}
      <span className="text-[12.5px] text-text-faint">
        {voice.phase === 'recording'
          ? 'Listening… click the mic to finish'
          : voice.phase === 'starting'
            ? 'Starting the microphone…'
            : 'Finishing up…'}
      </span>
    </div>
  )
}
