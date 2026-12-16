import { cn } from '@renderer/lib/cn'

/** Strada's footer, at the end of every page (it fades in once built). */
export function StradaFooter({ shown = true }: { shown?: boolean }): React.JSX.Element {
  return (
    <footer className={cn('sd-foot tour-in', shown && 'on')}>
      <span>Strada · Running and lifestyle footwear</span>
      <span>Shipping · Returns · Contact</span>
    </footer>
  )
}
