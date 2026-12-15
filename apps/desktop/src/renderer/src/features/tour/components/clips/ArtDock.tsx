import {
  Cube as Box,
  Hand,
  Image,
  SquaresFour as LayoutDashboard,
  ChatTeardrop as MessageSquare,
  Monitor,
  Cursor as MousePointer2,
  PencilSimpleLine as PenLine,
  MagnifyingGlassPlus as ZoomIn,
  MagnifyingGlassMinus as ZoomOut
} from '@phosphor-icons/react'
import { Separator } from '@renderer/components/ui/separator'
import { BAR_DIVIDER, DOCK_BUTTON, DOCK_ZOOM } from '@renderer/features/artifacts/lib/classes'
import { cn } from '@renderer/lib/cn'

const TOOLS = [MousePointer2, Hand, Monitor, Image, Box, PenLine, MessageSquare]

/** The board's dock, as the app draws it: tools, Tidy up and zoom (Select is on). */
export function ArtDock({ zoom }: { zoom: number }): React.JSX.Element {
  return (
    <div className="absolute bottom-3.5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-0.5 rounded-[12px] border border-line bg-ink-2 p-1 shadow-[0_16px_40px_-16px_var(--shade)]">
      {TOOLS.map((Glyph, i) => (
        <span
          key={i}
          data-state={i === 0 ? 'on' : 'off'}
          className={cn(DOCK_BUTTON, 'inline-flex items-center justify-center')}
        >
          <Glyph />
        </span>
      ))}
      <Separator orientation="vertical" className={BAR_DIVIDER} />
      {[LayoutDashboard, ZoomOut].map((Glyph, i) => (
        <span key={i} className={cn(DOCK_BUTTON, 'inline-flex items-center justify-center')}>
          <Glyph />
        </span>
      ))}
      <span className={cn(DOCK_ZOOM, 'inline-flex items-center')}>{Math.round(zoom * 100)}%</span>
      <span className={cn(DOCK_BUTTON, 'inline-flex items-center justify-center')}>
        <ZoomIn />
      </span>
    </div>
  )
}
