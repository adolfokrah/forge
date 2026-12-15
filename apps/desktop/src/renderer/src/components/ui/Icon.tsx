import { cn } from '@renderer/lib/cn'
import type { IconWeight } from '@phosphor-icons/react'
import { ICONS, type IconName } from '@renderer/lib/icons'

/**
 * An icon by name, e.g. <Icon name="pass-filled" />, drawn with Phosphor (the names
 * and the icon each draws are in lib/icons.ts). 1em square: it follows the text size, or
 * `size`. `data-icon` names it for styles and tests.
 */
export function Icon({
  name,
  className,
  spin,
  size,
  weight
}: {
  name: IconName
  className?: string
  spin?: boolean
  size?: number
  /** Phosphor's weight; "fill" for the solid version (an active tool). */
  weight?: IconWeight
}): React.JSX.Element {
  const Glyph = ICONS[name]
  return (
    <Glyph
      aria-hidden
      data-icon={name}
      className={cn('icon shrink-0', spin && 'animate-spin motion-reduce:animate-none', className)}
      style={size ? { fontSize: size } : undefined}
      size="1em"
      weight={weight}
    />
  )
}
