import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@renderer/components/ui/dialog'
import { SUBTITLE, TITLE } from '@renderer/lib/dialog-classes'
import { TerminalScreen } from './components/TerminalScreen'
import { useSignInTerminal } from './hooks/useSignInTerminal'

/**
 * An AI's own sign-in, running in Forge's terminal over the window (instead of the
 * computer's terminal app). The person types into Claude Code, Codex or OpenCode directly.
 */
export function SignInTerminalDialog(): React.JSX.Element | null {
  const { session, close } = useSignInTerminal()
  if (!session) return null
  return (
    <Dialog open onOpenChange={(o) => !o && close()}>
      <DialogContent className="flex h-[min(560px,80vh)] flex-col gap-3 sm:max-w-[760px]">
        <DialogHeader>
          <DialogTitle className={TITLE}>{session.name}</DialogTitle>
          <DialogDescription className={SUBTITLE}>
            Follow the steps below. What you type goes straight to the AI app; Forge never sees it.
          </DialogDescription>
        </DialogHeader>
        <TerminalScreen sessionId={session.id} className="rounded-[10px] border border-line" />
      </DialogContent>
    </Dialog>
  )
}
