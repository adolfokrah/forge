import { Button } from '@renderer/components/ui/WorkbenchButton'
import { COMPUTER, FILE_MANAGER } from '@renderer/lib/osWords'
import { useAppSettingsForm } from '../hooks/useAppSettingsForm'
import { useProjectsLocation } from '../hooks/useProjectsLocation'

/** Projects: where they're saved, saving versions, and starting the preview. */
export function Projects(): React.JSX.Element {
  const { folder, revealProjectsFolder } = useProjectsLocation()
  const { settings, save } = useAppSettingsForm()
  return (
    <>
      <div className="setting">
        <div className="lbl">Where projects are saved</div>
        <div className="desc">
          A folder on this {COMPUTER}. Projects you open from elsewhere stay where they are.
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <code className="mono" style={{ fontSize: 12 }}>
            {folder ?? '…'}
          </code>
          <Button variant="secondary" onClick={() => void revealProjectsFolder()}>
            Show in {FILE_MANAGER}
          </Button>
        </div>
      </div>
      <div className="setting">
        <div className="lbl">Save versions automatically</div>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={settings.saveVersions}
            onChange={(e) => save({ saveVersions: e.target.checked })}
          />
          Save a version after every change so you can go back to it. When off, save from History.
        </label>
      </div>
      <div className="setting">
        <div className="lbl">Start the preview automatically</div>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={settings.autoStartPreview}
            onChange={(e) => save({ autoStartPreview: e.target.checked })}
          />
          Show the live preview as soon as a project opens. When off, press Start in the preview.
        </label>
      </div>
    </>
  )
}
