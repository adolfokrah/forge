import { easeOutExpo, phase } from '../../../lib/ease'

/**
 * Big type that comes in line by line, each word sliding up out of its own mask, from `start`
 * seconds into the shot (`local`), one word after another.
 */
export function AdWords({
  lines,
  local,
  start = 0,
  stagger = 0.09,
  className
}: {
  lines: string[]
  local: number
  start?: number
  /** Seconds between one word and the next. */
  stagger?: number
  className?: string
}): React.JSX.Element {
  let n = 0
  return (
    <div className={className}>
      {lines.map((line) => (
        <div key={line} className="sd-ad-line">
          {line.split(' ').map((word, i) => {
            const e = easeOutExpo(phase(local, start + n++ * stagger, 0.55))
            return (
              <span key={`${word}-${i}`} className="sd-ad-mask">
                <span style={{ transform: `translateY(${(1 - e) * 105}%)` }}>{word}</span>
              </span>
            )
          })}
        </div>
      ))}
    </div>
  )
}
