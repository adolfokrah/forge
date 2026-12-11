// Abstract hero object: a stepped tower of dark blocks that builds itself one
// block at a time, holds, takes itself apart from the top, and starts again,
// all while slowly turning. Pure CSS 3D, driven by a small step counter.

import { BLOCKS, SURFACE } from '../content/hero-tower'
import { useTowerBuild } from '../hooks/useTowerBuild'

/** The hero's block tower, building and unbuilding itself while it turns. */
export function HeroObject(): React.JSX.Element {
  const { count } = useTowerBuild()

  return (
    <div aria-hidden="true" className="hero-object">
      <div className="hero-object__spin">
        <div className="hero-object__tower">
          {BLOCKS.map(([x, y, z], i) => (
            <div
              key={i}
              className={`hero-block ${SURFACE[i] ?? ''}`}
              style={{ '--x': x, '--y': y, '--z': z } as React.CSSProperties}
            >
              <div className={`block__body ${i < count ? '' : 'is-away'}`}>
                <div className="block__face block__top" />
                <div className="block__face block__front" />
                <div className="block__face block__back" />
                <div className="block__face block__left" />
                <div className="block__face block__right" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
