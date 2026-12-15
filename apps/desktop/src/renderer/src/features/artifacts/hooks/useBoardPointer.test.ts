import { describe, expect, it, vi } from 'vitest'
import type { ArtifactFrame } from '@shared/models'
import { useBoardPointer } from './useBoardPointer'

// useBoardPointer holds no React state: it's called here as a plain function.
type Pointer = ReturnType<typeof useBoardPointer>
type Spy = ReturnType<typeof vi.fn>

const setup = (
  over: { space?: boolean; tool?: 'select' | 'hand' } = {}
): { p: Pointer; startPan: Spy; startBox: Spy; setSel: Spy } => {
  const startPan = vi.fn()
  const startBox = vi.fn()
  const setSel = vi.fn()
  // Not a real hook (no React state), so it's fine to call it outside a component.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const p = useBoardPointer({
    tool: over.tool ?? 'select',
    setTool: vi.fn(),
    space: over.space ?? false,
    zoomHeld: false,
    zoomAt: vi.fn(),
    frameSize: 'desktop',
    setGhost: vi.fn(),
    board: { current: null },
    view: { x: 0, y: 0, z: 1 },
    toBoard: () => ({ x: 0, y: 0 }),
    sel: null,
    selIds: [],
    setSel,
    setSelIds: vi.fn(),
    toggleSel: vi.fn(),
    setNote: vi.fn(),
    sketch: null,
    startStroke: vi.fn(),
    addFrame: vi.fn(),
    startMove: vi.fn(),
    startBox,
    startPan,
    startNoteDrag: vi.fn(),
    setHint: vi.fn()
  })
  return { p, startPan, startBox, setSel }
}
const board = document.createElement('div')
const onFrame = document.createElement('div')
board.append(onFrame)
const press = (target: HTMLElement): never =>
  ({
    target,
    currentTarget: board,
    shiftKey: false,
    metaKey: false,
    stopPropagation: vi.fn()
  }) as never

describe('panning the Artifacts board', () => {
  it('pans with Space held, even over a frame', () => {
    const { p, startPan, setSel } = setup({ space: true })
    p.onFrameDown({ id: 'home' } as ArtifactFrame, press(onFrame))
    p.onBoardDown(press(onFrame))
    expect(setSel).not.toHaveBeenCalled()
    expect(startPan).toHaveBeenCalledTimes(1)
  })

  it('pans with the hand tool, even over a frame', () => {
    const { p, startPan } = setup({ tool: 'hand' })
    p.onBoardDown(press(onFrame))
    expect(startPan).toHaveBeenCalledTimes(1)
  })

  it('draws a selection box on empty board with the select tool', () => {
    const { p, startPan, startBox } = setup()
    p.onBoardDown(press(board))
    expect(startBox).toHaveBeenCalled()
    expect(startPan).not.toHaveBeenCalled()
  })

  it('leaves presses on frames to the frame with the select tool', () => {
    const { p, startPan, startBox } = setup()
    p.onBoardDown(press(onFrame))
    expect(startPan).not.toHaveBeenCalled()
    expect(startBox).not.toHaveBeenCalled()
  })
})
