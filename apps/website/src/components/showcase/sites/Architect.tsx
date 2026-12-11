import type { CSSProperties } from 'react'
import { Frame } from '../parts/Frame'
import { Slides } from '../parts/Slides'
import { Nav } from '../parts/Nav'

/** 6. Architect: editorial white, photo left, project list right */
export function Architect(): React.JSX.Element {
  return (
    <Frame label="Studio Arc architects" className="ms-arc">
      <Nav brand="Studio Arc" links={['Projects', 'Practice', 'Contact']} />
      <Slides images={['arch-1', 'arch-2']} className="ms-arc__photo" />
      <div className="ms-arc__side">
        <p className="ms-arc__kicker">Selected projects</p>
        <ol className="ms-arc__list">
          <li className="ms-arc__item" style={{ '--i': 0 } as CSSProperties}>
            <span>House among oaks</span>
            <span>Porto, 2025</span>
          </li>
          <li className="ms-arc__item" style={{ '--i': 1 } as CSSProperties}>
            <span>Ochre apartments</span>
            <span>Madrid, 2024</span>
          </li>
          <li>
            <span>Library extension</span>
            <span>Lyon, 2023</span>
          </li>
          <li>
            <span>Studio on the dunes</span>
            <span>Comporta, 2022</span>
          </li>
        </ol>
        <p className="ms-arc__note">Calm buildings, made of few materials and a lot of light.</p>
      </div>
    </Frame>
  )
}
