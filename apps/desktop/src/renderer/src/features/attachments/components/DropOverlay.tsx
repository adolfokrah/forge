import { FileText, Image, UploadSimple as Upload } from '@phosphor-icons/react'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import type { DraggedKind } from '../lib/dragged'
import { DROP_TILE_TILT } from '../lib/classes'

/** "Drop to add to your message" (.dropz): covers the chat while files are dragged over it. */
export function DropOverlay({ kinds }: { kinds: DraggedKind[] }): React.JSX.Element {
  return (
    <div
      data-testid="drop-overlay"
      className="absolute inset-[52px_10px_10px] z-20 grid place-items-center rounded-[14px] border-2 border-dashed border-paper bg-ink-2"
    >
      <div className="flex flex-col items-center gap-[6px] text-center">
        <Upload className="mb-[6px] size-[30px]" />
        <b className="text-[17px] font-medium text-paper">Drop to add to your message</b>
        <small className="text-[13.5px] text-text-muted">
          Images, PDFs, documents, data, code or a .fig file
        </small>
        {kinds.length > 0 && (
          <div className="mt-[16px] flex pl-[14px]">
            {kinds.map((k, i) => (
              <span
                key={i}
                className={cn(
                  '-ml-[14px] grid size-[62px] place-items-center rounded-[10px] border-2 border-ink bg-ink-3 text-text-muted shadow-[0_10px_30px_-8px_#000]',
                  DROP_TILE_TILT[i]
                )}
              >
                {k === 'image' ? (
                  <Image className="size-6" />
                ) : k === 'figma' ? (
                  <Icon name="symbol-color" className="size-6" />
                ) : (
                  <FileText className="size-6" />
                )}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
