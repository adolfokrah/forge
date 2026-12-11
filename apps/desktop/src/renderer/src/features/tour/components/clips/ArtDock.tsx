import { Icon } from '@renderer/components/ui/Icon'

/** The board's dock: tools, Tidy up and zoom. */
export function ArtDock({ zoom }: { zoom: number }): React.JSX.Element {
  return (
    <div className="art-dock">
      <span className="icon-btn on">
        <Icon name="inspect" />
      </span>
      <span className="icon-btn">
        <Icon name="move" />
      </span>
      <span className="icon-btn">
        <Icon name="primitive-square" />
      </span>
      <span className="icon-btn">
        <Icon name="file-media" />
      </span>
      <span className="icon-btn">
        <Icon name="symbol-class" />
      </span>
      <span className="icon-btn">
        <Icon name="edit" />
      </span>
      <span className="icon-btn">
        <Icon name="comment" />
      </span>
      <span className="sep" />
      <span className="icon-btn">
        <Icon name="layout" />
      </span>
      <span className="icon-btn">
        <Icon name="zoom-out" />
      </span>
      <span className="art-zoom">{Math.round(zoom * 100)}%</span>
      <span className="icon-btn">
        <Icon name="zoom-in" />
      </span>
    </div>
  )
}
