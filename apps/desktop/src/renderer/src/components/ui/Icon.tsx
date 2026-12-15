import { cn } from '@renderer/lib/cn'
import { LUCIDE } from '@renderer/lib/icons'

/**
 * An icon by its codicon name, e.g. <Icon name="pass-filled" />. Drawn with lucide when
 * the name is mapped (lib/icons.ts), otherwise as the codicon. Either way it keeps the
 * `codicon codicon-<name>` classes, so the styles and tests that size, colour or find
 * icons by those classes keep working, and it is 1em square like the codicon font.
 */
export function Icon({
  name,
  className,
  spin,
  size
}: {
  name: string
  className?: string
  spin?: boolean
  size?: number
}): React.JSX.Element {
  const Lucide = LUCIDE[name]
  const classes = cn('codicon', `codicon-${name}`, spin && 'codicon-modifier-spin', className)
  const style = size ? { fontSize: size } : undefined
  if (!Lucide) return <i aria-hidden className={classes} style={style} />
  return (
    <Lucide
      aria-hidden
      className={cn(classes, 'lucide-icon')}
      style={style}
      width="1em"
      height="1em"
      strokeWidth={1.6}
    />
  )
}
