import { OS_NAME } from '@renderer/lib/osWords'
import { useAppearance } from '../hooks/useAppearance'
import { useAppSettingsForm } from '../hooks/useAppSettingsForm'

/** Appearance: theme and the Code tab's text size. */
export function Appearance(): React.JSX.Element {
  const { theme, setTheme } = useAppearance()
  const { settings, save } = useAppSettingsForm()
  return (
    <>
      <div className="setting">
        <div className="lbl">Theme</div>
        <div className="desc">Dark or light.</div>
        <select
          aria-label="Theme"
          value={theme}
          onChange={(e) => setTheme(e.target.value as typeof theme)}
        >
          <option value="dark">Dark Modern</option>
          <option value="light">Light Modern</option>
          <option value="system">Match {OS_NAME}</option>
        </select>
      </div>
      <div className="setting">
        <div className="lbl">Code text size</div>
        <div className="desc">Text size in the Code tab.</div>
        <select
          aria-label="Code text size"
          value={settings.codeFontSize}
          onChange={(e) => save({ codeFontSize: Number(e.target.value) })}
        >
          {[11, 12, 13, 14, 15, 16, 18, 20].map((n) => (
            <option key={n} value={n}>
              {n}
              {n === 13 ? ' (default)' : ''}
            </option>
          ))}
        </select>
      </div>
    </>
  )
}
