import '@xterm/xterm/css/xterm.css'
import { cn } from '@renderer/lib/cn'
import { useXterm } from '../hooks/useXterm'

/** One of Forge's terminals, drawn to fill its place. */
export function TerminalScreen({
  sessionId,
  className
}: {
  sessionId: string
  className?: string
}): React.JSX.Element {
  const { ref } = useXterm(sessionId)
  return (
    <div
      ref={ref}
      data-testid="terminal-screen"
      className={cn('min-h-0 flex-1 overflow-hidden bg-ink px-3 py-2', className)}
    />
  )
}
