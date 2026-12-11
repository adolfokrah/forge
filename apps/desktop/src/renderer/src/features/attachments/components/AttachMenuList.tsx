import { Icon } from '@renderer/components/ui/Icon'

/** The "+" menu's three choices: a file, a website link or a Figma design. */
export function AttachMenuList({
  onFiles,
  onLink,
  onFigma
}: {
  onFiles: () => void
  onLink: () => void
  onFigma: () => void
}): React.JSX.Element {
  return (
    <div className="menu up left">
      <button type="button" className="menu-row" onClick={onFiles}>
        <Icon name="file-media" size={14} />
        <span className="menu-text">
          Image or PDF
          <small>Screenshots, sketches, mockups. You can also paste or drop them.</small>
        </span>
      </button>
      <button type="button" className="menu-row" onClick={onLink}>
        <Icon name="globe" size={14} />
        <span className="menu-text">
          Website link<small>Forge takes a screenshot to use as a reference.</small>
        </span>
      </button>
      <button type="button" className="menu-row" onClick={onFigma}>
        <Icon name="symbol-color" size={14} />
        <span className="menu-text">
          Figma design<small>Build screens from a Figma file.</small>
        </span>
      </button>
    </div>
  )
}
