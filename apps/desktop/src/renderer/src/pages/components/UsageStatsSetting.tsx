import { useUsageStatsSetting } from '../hooks/useUsageStatsSetting'

/** The anonymous usage stats checkbox, asked during setup. */
export function UsageStatsSetting(): React.JSX.Element {
  const { usageStats, setUsageStats } = useUsageStatsSetting()
  return (
    <div className="setting">
      <label className="checkbox">
        <input
          type="checkbox"
          checked={usageStats}
          onChange={(e) => setUsageStats(e.target.checked)}
        />
        Send anonymous usage stats
      </label>
      <div className="desc">
        Once a day: a random install ID, Forge version, OS and whether an AI is set up. No names,
        projects or code. Change it any time in Settings › Forge › Privacy.
      </div>
    </div>
  )
}
