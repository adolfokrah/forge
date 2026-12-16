import { headlineAt } from '../../lib/artifacts-scene'
import { BakeryHero } from '../site/BakeryHero'

/**
 * What the "Hero · Bold" frame holds at time `t`, as the board shows it (its headline is
 * retyped partway through). The board and the design card both draw it, so they always match.
 */
export function BoldFrame({
  t,
  headlineAnchor,
  retyping = false
}: {
  t: number
  headlineAnchor?: string
  retyping?: boolean
}): React.JSX.Element {
  return (
    <BakeryHero
      variant="bold"
      rounded={false}
      headline={headlineAt(t)}
      headlineAnchor={headlineAnchor}
      retyping={retyping}
    />
  )
}
