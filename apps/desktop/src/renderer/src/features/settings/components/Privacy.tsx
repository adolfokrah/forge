import { useAppSettingsForm } from '../hooks/useAppSettingsForm'

/** Privacy: whether Forge sends its anonymous daily usage stats. */
export function Privacy(): React.JSX.Element {
  const { settings, save } = useAppSettingsForm()
  return (
    <div className="setting">
      <div className="lbl">Send anonymous usage stats</div>
      <div className="desc">
        Once a day: a random install ID, Forge version, OS and whether an AI is set up. No names,
        projects or code.
      </div>
      <label className="checkbox">
        <input
          type="checkbox"
          checked={settings.usageStats}
          onChange={(e) => save({ usageStats: e.target.checked })}
        />
        Help Forge’s makers see how many people use Forge
      </label>
    </div>
  )
}
