import { ArrowClockwise, ArrowLeft, ArrowRight, ArrowSquareOut, DeviceMobile, Globe, Monitor, PencilSimple } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import type { StradaShop } from '../../hooks/useStradaShop'
import { ICON_BUTTON, PANE_BUTTON, PANE_OUTLINE } from './classes'
import { StradaPage } from './strada/StradaPage'

const PATHS = { home: '/', shop: '/shop', product: '/shop/strada-02-road', bag: '/bag' }

/** The Strada tab: the app's browser toolbar, then the shop, which works when clicked. */
export function MockPreview({ shop }: { shop: StradaShop }): React.JSX.Element {
  const [phone, setPhone] = useState(false)
  const [annotate, setAnnotate] = useState(false)
  const page = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (page.current) page.current.scrollTop = 0
  }, [shop.page])

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-[42px] flex-none items-center gap-1.5 px-2.5">
        <button type="button" className={ICON_BUTTON} aria-label="Back" onClick={() => shop.go('home')}><ArrowLeft /></button>
        <span className={ICON_BUTTON}><ArrowRight /></span>
        <span className={ICON_BUTTON}><ArrowClockwise /></span>
        <div className="flex h-7 min-w-0 flex-1 items-center gap-2 rounded-[8px] border border-(--am-line) bg-(--am-ink) px-2.5 text-[13.5px] text-(--am-muted)">
          <Globe className="size-[13px] shrink-0 text-(--am-faint)" />
          <span className="truncate">http://localhost:5173{PATHS[shop.page]}</span>
        </div>
        <button
          type="button"
          aria-pressed={annotate}
          onClick={() => setAnnotate(!annotate)}
          className={`${PANE_BUTTON} ${annotate ? 'bg-(--am-paper) text-(--am-ink)' : PANE_OUTLINE}`}
        >
          <PencilSimple /> Annotate
        </button>
        <span className="flex rounded-[8px] border border-(--am-line) p-0.5">
          <button type="button" aria-label="Phone size" aria-pressed={phone} onClick={() => setPhone(true)} className={`grid h-6 w-7 place-items-center rounded-[6px] ${phone ? 'bg-(--am-ink-3) text-(--am-paper)' : 'text-(--am-faint)'}`}>
            <DeviceMobile className="size-[14px]" />
          </button>
          <button type="button" aria-label="Desktop size" aria-pressed={!phone} onClick={() => setPhone(false)} className={`grid h-6 w-7 place-items-center rounded-[6px] ${phone ? 'text-(--am-faint)' : 'bg-(--am-ink-3) text-(--am-paper)'}`}>
            <Monitor className="size-[14px]" />
          </button>
        </span>
        <span className={ICON_BUTTON}><ArrowSquareOut /></span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden border-t border-(--am-line) bg-(--am-ink)">
        <div ref={page} className={`no-scrollbar min-h-0 flex-1 overflow-y-auto ${annotate ? 'cursor-crosshair' : ''}`}>
          {/* The shop is drawn a little zoomed out on desktop size, so more of the page shows. */}
          <div className={phone ? 'mx-auto w-[390px]' : ''} style={phone ? undefined : { zoom: 0.85 }}>
            <StradaPage page={shop.page} bag={shop.bag} added={shop.added} go={shop.go} add={shop.add} />
          </div>
        </div>
      </div>
    </div>
  )
}
