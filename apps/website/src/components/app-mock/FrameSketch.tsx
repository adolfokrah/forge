import type { MockFrame } from '../../content/app-mock'

/** The small drawing inside a frame on the window's Design board. */
export function FrameSketch({ kind }: { kind: MockFrame['kind'] }): React.JSX.Element {
  if (kind === 'menu')
    return (
      <div className="cols">
        <div className="c1"><i className="ln h" /><i className="ln" /><i className="ln" style={{ width: '70%' }} /></div>
        <div className="c3"><i className="ln" /><i className="ln" /><i className="ln" /><i className="ln" /><i className="ln" /></div>
      </div>
    )
  const warm = kind === 'warm'
  return (
    <>
      <div className={`fh ${kind}`}>
        <i className="ln h" style={{ width: warm ? '70%' : '60%' }} />
        <i className="ln" style={{ width: warm ? '85%' : '40%' }} />
        {warm && <i className="ln" style={{ width: '55%' }} />}
        <span className="fb" />
      </div>
      <div className="row3">{warm ? <><i /><i /><i /></> : <><i /><i /></>}</div>
    </>
  )
}
