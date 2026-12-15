import type { LucideProps } from 'lucide-react'

/** An empty icon-sized space, so rows with and without a tick line up. */
export function BlankIcon({ size = 24, className, style }: LucideProps): React.JSX.Element {
  return <svg width={size} height={size} className={className} style={style} aria-hidden />
}
