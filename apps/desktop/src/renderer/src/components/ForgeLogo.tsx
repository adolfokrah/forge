import logo from '@renderer/assets/logo.png'
import { cn } from '@renderer/lib/cn'

/** Forge's logo: white on the dark theme, inverted (black) on the light one. */
export function ForgeLogo({
  size,
  alt = 'Forge',
  className
}: {
  size: number
  alt?: string
  className?: string
}): React.JSX.Element {
  return (
    <img
      src={logo}
      alt={alt}
      width={size}
      height={size}
      className={cn('shrink-0 [[data-theme=light]_&]:invert', className)}
    />
  )
}
