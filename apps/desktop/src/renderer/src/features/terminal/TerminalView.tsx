import { TerminalScreen } from './components/TerminalScreen'

/**
 * A terminal tab's view: the terminal picked in the pane's row. Terminals keep running while
 * another tab shows, until closed or Forge quits.
 */
export function TerminalView({ sessionId }: { sessionId: string }): React.JSX.Element {
  return <TerminalScreen key={sessionId} sessionId={sessionId} />
}
