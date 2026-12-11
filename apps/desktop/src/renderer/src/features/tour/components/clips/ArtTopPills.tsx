import { Icon } from '@renderer/components/ui/Icon'

/** The board's top row: sketches-only note, and the site style and components syncs. */
export function ArtTopPills(): React.JSX.Element {
  return (
    <>
      <span className="art-note">
        <Icon name="lock" size={12} /> Sketches only · your site is unchanged
      </span>
      <div className="art-pills">
        <div className="art-sync">
          <span className="art-style">
            <Icon name="symbol-color" size={13} /> Match my site&apos;s style
            <Icon name="chevron-down" size={12} />
          </span>
        </div>
        <div className="art-sync">
          <span className="art-style">
            <Icon name="symbol-class" size={13} /> Make components
            <Icon name="chevron-down" size={12} />
          </span>
        </div>
      </div>
    </>
  )
}
