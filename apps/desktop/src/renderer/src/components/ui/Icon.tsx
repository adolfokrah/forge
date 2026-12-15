import { cn } from '@renderer/lib/cn'
import { LUCIDE, type IconName } from '@renderer/lib/icons'

/**
 * An icon by name, e.g. <Icon name="pass-filled" />, drawn with lucide-react (the names
 * and the icon each draws are in lib/icons.ts). 1em square: it follows the text size, or
 * `size`. `data-icon` names it for styles and tests.
 */
export function Icon({
  name,
  className,
  spin,
  size
}: {
  name: IconName
  className?: string
  spin?: boolean
  size?: number
}): React.JSX.Element {
  const Lucide = LUCIDE[name]
  return (
    <Lucide
      aria-hidden
      data-icon={name}
      className={cn('icon shrink-0', spin && 'animate-spin motion-reduce:animate-none', className)}
      style={size ? { fontSize: size } : undefined}
      width="1em"
      height="1em"
      strokeWidth={1.6}
    />
  )
}
