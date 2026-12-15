import type { DropOn } from '../types'

/** What dropping the dragged image or component on a frame does, at the pointer. */
export function DropHint({ dropOn, k }: { dropOn: DropOn; k: number }): React.JSX.Element {
  return (
    <>
      <span className="pointer-events-none absolute inset-0 z-[5] bg-brand/5 outline-3 -outline-offset-3 outline-brand outline-dashed" />
      {(dropOn.component || dropOn.hit?.image) && dropOn.hit?.rect && (
        <span
          className="pointer-events-none absolute z-[6] bg-brand/20 outline-4 outline-brand"
          style={{
            left: dropOn.hit.rect.x,
            top: dropOn.hit.rect.y,
            width: dropOn.hit.rect.w,
            height: dropOn.hit.rect.h
          }}
        />
      )}
      <span
        className="pointer-events-none absolute z-[7] mt-3.5 ml-3.5 origin-top-left rounded-[6px] bg-brand px-2.5 py-1 text-[13px] font-semibold whitespace-nowrap text-on-brand shadow-[0_4px_12px_-4px_var(--shade)]"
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
