import { Icon } from '@renderer/components/ui/Icon'
import { ART, NEW_HEADLINE } from '../../lib/artifacts-scene'
import { BakeryHero } from '../site/BakeryHero'

/** Build this, as the app asks it: what the AI should do, and what it gets. */
export function ArtBuildDialog(): React.JSX.Element {
  return (
    <div className="modal-overlay open">
      <div className="modal art-build" role="dialog" data-tour="build-dialog">
        <div className="art-build-head">
          <div className="thumb tour-thumb">
            <div>
              <BakeryHero variant="bold" rounded={false} headline={NEW_HEADLINE} />
            </div>
          </div>
          <div>
            <div className="h2">Build “Hero · Bold” into your site</div>
            <div className="muted small">
              The AI builds it properly in your project, with your pages and data, and saves a
              version you can undo in History.
            </div>
          </div>
        </div>
        <div className="modal-body">
          <label className="field">
            <span>What should the AI do with it?</span>
            <div className="input tour-ask">{ART.buildAsk}</div>
          </label>
          <div>
            <div className="section-label">What the AI gets</div>
            <div className="art-brief">
              <div className="art-row">
                <Icon name="browser" size={14} />
                <span>
                  Hero · Bold<small>The frame itself</small>
                </span>
              </div>
              <div className="art-row">
                <Icon name="symbol-color" size={14} />
                <span>
                  Colors and fonts
                  <small>Added to the project’s design notes, so later pages match</small>
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="modal-foot">
          <span className="btn secondary">Cancel</span>
          <span className="btn" data-tour="start-building">
            <Icon name="rocket" size={14} /> Start building
          </span>
        </div>
      </div>
    </div>
  )
}
