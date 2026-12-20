import type { CSSProperties } from 'react'
import { IMG } from '../../../lib/showcase-image'

/** Crossfading photos with a slow push-in. Two or three slides; `period` is one full loop. */
export function Slides({
  images,
  className = ''
}: {
  images: string[]
  className?: string
}): React.JSX.Element {
  const n = images.length
  return (
    <div className={`ms-slides ms-n${n} ${className}`}>
      {images.map((src, i) => (
        <div key={src} className="ms-slide" style={{ '--i': i } as CSSProperties}>
          <img src={IMG(src)} alt="" loading="lazy" decoding="async" />
        </div>
      ))}
    </div>
  )
}
