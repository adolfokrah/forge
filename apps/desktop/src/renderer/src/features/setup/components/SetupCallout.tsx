import { Alert, AlertDescription } from '@renderer/components/ui/alert'
import { COMPUTER } from '@renderer/lib/osWords'

/** Setup's note on whose accounts Forge uses and where projects and tools live. */
export function SetupCallout(): React.JSX.Element {
  return (
    <Alert className="flex gap-2.5 rounded-[12px] border-line bg-ink-2 px-3.5 py-3">
      <span
        aria-hidden
        className="mt-px grid size-[18px] shrink-0 place-items-center rounded-full bg-brand text-[12px] font-bold text-on-brand"
      >
        i
      </span>
      <AlertDescription className="text-[13.5px] leading-[1.55] text-text-muted">
        Forge uses your own Claude and Codex accounts. Your projects stay on this {COMPUTER}, in the
        Forge folder. Tools Forge installs go there too, and never need your password.
      </AlertDescription>
    </Alert>
  )
}
