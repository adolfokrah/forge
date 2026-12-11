import type { DropOn } from '../types'

/** What dropping the dragged image or component on a frame does, at the pointer. */
export function DropHint({ dropOn, k }: { dropOn: DropOn; k: number }): React.JSX.Element {
  return (
    <>
      <span className="art-drop" />
      {(dropOn.component || dropOn.hit?.image) && dropOn.hit?.rect && (
        <span
          className="art-drop-target"
          style={{
            left: dropOn.hit.rect.x,
            top: dropOn.hit.rect.y,
            width: dropOn.hit.rect.w,
            height: dropOn.hit.rect.h
          }}
        />
      )}
      <span
        className="art-drop-label"
        style={{ left: dropOn.x, top: dropOn.y, transform: `scale(${k})` }}
      >
        {dropOn.component
          ? dropOn.hit?.selector && dropOn.hit.selector !== 'body'
            ? 'Put the component here'
            : 'Add the component to this frame'
          : dropOn.hit?.image
            ? 'Replace this image'
            : 'Use this image here'}
      </span>
    </>
  )
}
