import { ArrowRight } from 'lucide-react'
import { Button } from '@renderer/components/ui/button'

/** Setup's last line: what still blocks it, and Continue. */
export function SetupFooter({
  missing,
  complete,
  onContinue
}: {
  /** What still needs doing, in plain words; empty once checked and complete. */
  missing: string[]
  complete: boolean
  onContinue: () => void
}): React.JSX.Element {
  return (
    <footer className="flex items-center justify-end gap-3.5 border-t border-line pt-3.5">
      {!complete && missing.length > 0 && (
        <span className="text-[13px] text-text-muted">
          Still needed: <b className="font-medium text-paper">{missing.join(', ')}</b>
        </span>
      )}
      <Button
        size="lg"
        disabled={!complete}
        onClick={onContinue}
        className="disabled:border disabled:border-line disabled:bg-ink-3 disabled:text-text-faint disabled:opacity-100"
      >
        Continue <ArrowRight className="size-4" strokeWidth={1.8} />
      </Button>
    </footer>
  )
}
