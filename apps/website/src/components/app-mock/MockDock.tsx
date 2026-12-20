import {
  CaretDown,
  ChatTeardrop,
  Check,
  Cube,
  Cursor,
  DeviceMobile,
  DeviceTablet,
  Hand,
  Hash,
  Image,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
  Monitor,
  PencilSimpleLine,
  Rows,
  SquaresFour
} from '@phosphor-icons/react'
import { useState } from 'react'
import { useMenu } from '../../hooks/useMenu'
import { MENU } from './classes'

export type DockTool = 'select' | 'hand' | 'frame' | 'draw' | 'note'

/** A dock button, like the app's: 32px, light icon; the one in use turns the accent blue with a soft tint. */
const BUTTON =
  'grid size-8 place-items-center rounded-[8px] text-(--am-muted) hover:bg-(--am-ink-3) hover:text-(--am-paper) aria-pressed:bg-(--am-brand)/15 aria-pressed:text-(--am-brand) aria-pressed:hover:bg-(--am-brand)/20 [&_svg]:size-[17px]'
const DIVIDER = 'mx-1 h-[18px] w-px bg-(--am-line)'

const SIZES = [
  { id: 'desktop', label: 'Desktop', hint: '1280', icon: Monitor },
  { id: 'tablet', label: 'Tablet', hint: '768', icon: DeviceTablet },
  { id: 'phone', label: 'Phone', hint: '390', icon: DeviceMobile },
  { id: 'section', label: 'Section', hint: '1280', icon: Rows }
]

/** The dock at the bottom of the board, like the app's: tools, frame sizes, images, components, tidy up and zoom. */
export function MockDock({
  tool,
  setTool,
  zoom,
  onZoomIn,
  onZoomOut,
  onFit
}: {
  tool: DockTool
  setTool: (tool: DockTool) => void
  zoom: number
  onZoomIn: () => void
  onZoomOut: () => void
  onFit: () => void
}): React.JSX.Element {
  const [panel, setPanel] = useState<'images' | 'components' | null>(null)
  const toolButton = (value: DockTool, label: string, Icon: typeof Cursor) => (
    <button type="button" aria-label={label} aria-pressed={tool === value} title={label} onClick={() => setTool(value)} className={BUTTON}>
      <Icon weight={tool === value ? 'fill' : 'regular'} />
    </button>
  )
  const panelButton = (value: 'images' | 'components', label: string, Icon: typeof Cursor) => (
    <button
      type="button"
      aria-label={label}
      aria-pressed={panel === value}
      title={label}
      onClick={() => setPanel(panel === value ? null : value)}
      className={BUTTON}
    >
      <Icon weight={panel === value ? 'fill' : 'regular'} />
    </button>
  )

  return (
    <div className="flex items-center gap-0.5 rounded-[12px] border border-(--am-line) bg-(--am-ink-2) p-1 shadow-[0_16px_40px_-16px_#000]">
      {toolButton('select', 'Select and move', Cursor)}
      {toolButton('hand', 'Move around', Hand)}
      <span className={DIVIDER} />
      <FrameTool on={tool === 'frame'} pick={() => setTool('frame')} />
      {panelButton('images', 'Images', Image)}
      {panelButton('components', 'Components', Cube)}
      {toolButton('draw', 'Draw on a frame', PencilSimpleLine)}
      {toolButton('note', 'Pin a note for the AI', ChatTeardrop)}
      <span className={DIVIDER} />
      <button type="button" aria-label="Tidy up this page" title="Tidy up this page" className={BUTTON}>
        <SquaresFour />
      </button>
      <button type="button" aria-label="Zoom out" className={BUTTON} onClick={onZoomOut}>
        <MagnifyingGlassMinus />
      </button>
      <button
        type="button"
        aria-label={`${Math.round(zoom * 100)}%, fit everything`}
        className="h-8 rounded-[8px] px-1.5 text-[13px] text-(--am-muted) tabular-nums hover:bg-(--am-ink-3) hover:text-(--am-paper)"
        onClick={onFit}
      >
        {Math.round(zoom * 100)}%
      </button>
      <button type="button" aria-label="Zoom in" className={BUTTON} onClick={onZoomIn}>
        <MagnifyingGlassPlus />
      </button>
    </div>
  )
}

/** The frame tool: picks it, with its sizes in a menu above. */
function FrameTool({ on, pick }: { on: boolean; pick: () => void }): React.JSX.Element {
  const menu = useMenu<HTMLSpanElement>()
  const [size, setSize] = useState('desktop')
  return (
    <span className="relative inline-flex" ref={menu.ref}>
      <button
        ref={menu.buttonRef}
        type="button"
        aria-label="New frame"
        aria-pressed={on}
        aria-expanded={menu.open}
        onClick={() => {
          pick()
          menu.toggle()
        }}
        className={`${BUTTON} flex! w-auto! items-center gap-0.5 px-1.5`}
      >
        <Hash weight={on ? 'fill' : 'regular'} />
        <CaretDown className="size-3! text-(--am-faint)" />
      </button>
      {menu.open && (
        <div ref={menu.menuRef} className={`${MENU} bottom-[calc(100%+10px)] left-0 w-56`}>
          {SIZES.map((s) => (
            <button
              key={s.id}
              type="button"
              className="flex w-full items-center gap-2 rounded-[7px] px-2 py-1.5 text-left text-[14px] hover:bg-(--am-ink-3) [&>svg]:size-4 [&>svg]:text-(--am-muted)"
              onClick={() => {
                setSize(s.id)
                menu.close()
              }}
            >
              <s.icon />
              <span className="flex-1">{s.label}</span>
              <span className="flex items-center gap-1.5 text-[12px] text-(--am-faint)">
                {s.hint}
                {s.id === size && <Check className="size-3 text-(--am-paper)" />}
              </span>
            </button>
          ))}
        </div>
      )}
    </span>
  )
}
