import { cn } from '@renderer/lib/cn'

/** A codicon, e.g. <Icon name="pass-filled" />. */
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
  return (
    <i
      aria-hidden
      className={cn('codicon', `codicon-${name}`, spin && 'codicon-modifier-spin', className)}
      style={size ? { fontSize: size } : undefined}
    />
  )
}
