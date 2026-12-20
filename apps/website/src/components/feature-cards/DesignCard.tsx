import { Check } from '@phosphor-icons/react'
import { useState } from 'react'
import type { BoardFrameData } from '../../content/app-mock'
import { useMounted } from '../../hooks/useMounted'
import { useWindowScale } from '../../hooks/useWindowScale'
import { BoardFrame } from '../app-mock/BoardFrame'
import { MockDock, type DockTool } from '../app-mock/MockDock'
import { PagePicker } from '../app-mock/PagePicker'

/** The card's size in its own pixels; it's shrunk to fit the showcase column. */
const W = 1000
const H = 800
const ZOOM = 0.28

/** Strada's pages on the board, cut to what the card shows (board pixels, like the hero's). */
const FRAMES: BoardFrameData[] = [
  { body: 'shop', name: 'Shop', kind: 'page', x: 0, y: 0, w: 1280, h: 1700 },
  { body: 'home', name: 'Home', kind: 'page', x: 1440, y: 0, w: 1280, h: 1700 },
  { body: 'home', name: 'Home · Phone', kind: 'page', x: 2880, y: 0, w: 390, h: 1700 }
]

/**
 * The feature visual for the Design board: the hero window's board, drawn the same way
 * (grey canvas, Strada's frames, the picked one in blue with its size, Build this, the dock).
 * Frames can be picked and the dock's tools switched.
 */
export function DesignCard(): React.JSX.Element {
  const fit = useWindowScale<HTMLDivElement>(W, false)
  // The frames (with their photos) are drawn once the section's island starts.
  const mounted = useMounted()
  const [picked, setPicked] = useState<string | null>('Home')
  const [tool, setTool] = useState<DockTool>('select')

  return (
    <div
      ref={fit.ref}
      className="feature-card relative overflow-hidden rounded-xl"
      style={{ aspectRatio: '5 / 4' }}
    >
      <div className="feature-card__media" data-fade="left">
        <div
          className={`am relative${mounted ? ' am-font' : ''}`}
          role="img"
          aria-label="Forge's Design board: Strada's shop, home and phone pages side by side, the home page picked, with Build this"
          style={{ width: W, height: H, zoom: fit.scale }}
        >
          <div
            className="absolute top-[60px] left-[110px] h-[800px] w-[960px] overflow-hidden"
            onClick={(e) => e.target === e.currentTarget && setPicked(null)}
          >
            <div
              className="absolute top-0 left-0 origin-top-left"
              style={{ transform: `translate(-73px, 92px) scale(${ZOOM})` }}
            >
              {mounted &&
                FRAMES.map((f) => (
                <BoardFrame
                  key={f.name}
                  frame={f}
                  zoom={ZOOM}
                  picked={picked === f.name}
                  onPick={() => setPicked(f.name)}
                />
              ))}
            </div>
            <PagePicker page="home" onPick={() => {}} />
            <div className="absolute top-[600px] left-[509px] flex -translate-x-1/2 flex-col items-center gap-2">
              {picked && (
                <div className="flex items-center gap-1 rounded-[10px] border border-(--am-line-strong) bg-(--am-ink-2) p-1 pl-3 whitespace-nowrap shadow-[0_16px_40px_-16px_#000]">
                  <Check className="size-3.5 text-(--am-muted)" />
                  <span className="mr-1 ml-1.5 text-[13px]">{picked}</span>
                  <span className="rounded-[6px] px-2 py-1 text-[13px] text-(--am-muted)">
                    Ask about it
                  </span>
                  <span className="h-7 rounded-[8px] bg-(--am-paper) px-3 text-[13px] leading-7 font-medium text-(--am-ink)">
                    Build this
                  </span>
                </div>
              )}
              <MockDock
                tool={tool}
                setTool={setTool}
                zoom={ZOOM}
                onZoomIn={() => {}}
                onZoomOut={() => {}}
                onFit={() => {}}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
