import { GraduationCap } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { cn } from '@renderer/lib/cn'
import { FOLD_CHARS } from '../lib/constants'
import { useUserText } from '../hooks/useUserText'

/** The user's words. A leading /skill (or /plugin:skill) shows as a chip; very long pastes fold. */
export function UserText({ text }: { text: string }): React.JSX.Element {
  const { open, setOpen } = useUserText()
  const m = text.match(/^\/([a-z0-9][a-z0-9-]*(?::[a-z0-9][a-z0-9-]*)?)(\s[\s\S]*)?$/)
  const body = m ? (m[2] ?? '').trim() : text
  const long = body.length > FOLD_CHARS || body.split('\n').length > 24
  return (
    <>
      {m && (
        <span className="mr-[6px] inline-flex items-center gap-[4px] rounded-full bg-ink-3 px-[7px] py-px font-mono text-[12.5px] text-text-muted">
          <GraduationCap className="size-3" />/{m[1]}
        </span>
      )}
      <div
        className={cn(
          'whitespace-pre-wrap',
          long &&
            !open &&
            'max-h-[220px] overflow-hidden [mask-image:linear-gradient(#000_70%,transparent)]'
        )}
      >
        {body}
      </div>
      {long && (
        <Button
          variant="link"
          size="xs"
          className="h-auto px-0 text-text-faint"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? 'Show less' : 'Show more'}
        </Button>
      )}
    </>
  )
}
