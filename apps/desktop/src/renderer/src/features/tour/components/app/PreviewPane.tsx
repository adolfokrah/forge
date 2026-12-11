import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'

/** The Preview tab: its toolbar and the site, scrolled down by `scroll` pixels. */
export function PreviewPane({
  scroll,
  picking = false,
  overlay,
  children
}: {
  scroll: number
  /** The Select tool is on. */
  picking?: boolean
  /** Drawn over the page, like the Select tool's bar. */
  overlay?: React.ReactNode
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <>
      <div className="preview-toolbar">
        <span className="icon-btn">
          <Icon name="refresh" />
        </span>
        <div className="url-bar">
          <Icon name="eye" />
          <span className="url-text">Preview · only you can see this</span>
          <span className="page-pick">
            <Icon name="file" size={12} />
            Home
            <Icon name="chevron-down" size={12} />
          </span>
        </div>
        <span className={cn('icon-btn', picking && 'on')} data-tour="pick-tool">
          <Icon name="inspect" />
        </span>
        <span className="icon-btn">
          <Icon name="edit" />
        </span>
        <div className="seg">
          <span className="on">
            <Icon name="device-desktop" />
          </span>
          <span>
            <Icon name="device-mobile" />
          </span>
        </div>
        <span className="icon-btn">
          <Icon name="link-external" />
        </span>
      </div>
      <div className="preview-stage tour-preview-stage" data-tour="preview">
        <div className="site-frame tour-site-frame">
          <div style={{ transform: `translateY(${-scroll}px)` }}>{children}</div>
        </div>
        {overlay}
      </div>
    </>
  )
}
