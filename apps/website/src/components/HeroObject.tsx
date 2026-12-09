import { useEffect, useState } from 'react'

// Abstract hero object: a stepped tower of dark blocks that builds itself one
// block at a time, holds, takes itself apart from the top, and starts again,
// all while slowly turning. Pure CSS 3D, driven by a small step counter.

// [x, y, layer] in block units; listed in build order (bottom layer first).
const BLOCKS: [number, number, number][] = [
  [0, 0, 0], [1, 0, 0], [2, 0, 0],
  [0, 1, 0], [1, 1, 0], [2, 1, 0],
  [0, 2, 0], [1, 2, 0], [2, 2, 0],
  [0.5, 0.5, 1], [1.5, 0.5, 1], [0.5, 1.5, 1], [1.5, 1.5, 1],
  [1, 1, 2]
]

// A few blocks get a textured or brighter surface so the tower doesn't read as one flat mass.
const SURFACE: Record<number, string> = { 1: 'block--mesh', 5: 'block--satin', 7: 'block--mesh', 10: 'block--satin', 13: 'block--mesh' }

const STEP_MS = 240
const HOLD_BUILT_MS = 2600
const HOLD_EMPTY_MS = 500

export function HeroObject() {
  // How many blocks are in place. Starts complete so the server render shows the full tower.
  const [count, setCount] = useState(BLOCKS.length)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let n = BLOCKS.length
    let dir = -1
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      n += dir
      setCount(n)
      let wait = STEP_MS
      if (n === 0) {
        dir = 1
        wait = HOLD_EMPTY_MS
      } else if (n === BLOCKS.length) {
        dir = -1
        wait = HOLD_BUILT_MS
      }
      timer = setTimeout(tick, wait)
    }
    timer = setTimeout(tick, HOLD_BUILT_MS)
    return () => clearTimeout(timer)
  }, [])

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
