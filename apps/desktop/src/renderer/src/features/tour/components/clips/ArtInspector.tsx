import { Icon } from '@renderer/components/ui/Icon'

/** The inspector for the selected frame, with Build this into my site. */
export function ArtInspector({ built }: { built: boolean }): React.JSX.Element {
  return (
    <aside className="art-inspector">
      <h3>
        <Icon name="browser" /> Hero · Bold
      </h3>
      <div className="muted">
        Desktop 1280 · Hero · Bold
        <br />
        {built ? 'On your site.' : 'Not on your site yet.'}
      </div>
      <div>
        <div className="section-label">Notes for the AI</div>
        <div className="muted small">None yet. Pin one with the note tool.</div>
      </div>
      <span className="btn">
        <Icon name="rocket" size={14} /> Build this into my site
      </span>
      <div className="muted small">
        Frames are quick sketches. Building turns one into real pages in your project and saves a
        version you can undo.
      </div>
    </aside>
  )
}
