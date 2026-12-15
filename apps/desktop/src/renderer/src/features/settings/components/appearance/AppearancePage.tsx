import { TextT as Type } from '@phosphor-icons/react'
import { COMPUTER } from '@renderer/lib/osWords'
import { useAppearance } from '../../hooks/useAppearance'
import { useAppSettingsForm } from '../../hooks/useAppSettingsForm'
import { PageHeader } from '../layout/PageHeader'
import { SettingRow } from '../layout/SettingRow'
import { SettingsRows } from '../layout/SettingsRows'
import { SubHeading } from '../layout/SubHeading'
import { CodePreview } from './CodePreview'
import { CodeSizeSlider } from './CodeSizeSlider'
import { ThemeChoice } from './ThemeChoice'

/** Appearance: the theme as little window previews, and the Code tab's text size with a preview. */
export function AppearancePage(): React.JSX.Element {
  const { theme, setTheme } = useAppearance()
  const { settings, save } = useAppSettingsForm()
  return (
    <>
      <PageHeader title="Appearance">How Forge looks on this {COMPUTER}.</PageHeader>
      <SubHeading>Theme</SubHeading>
      <ThemeChoice theme={theme} onChange={setTheme} />
      <SubHeading>Code</SubHeading>
      <SettingsRows>
        <SettingRow icon={Type} title="Code text size" description="Text size in the Code tab.">
          <CodeSizeSlider
            size={settings.codeFontSize}
            onChange={(n) => save({ codeFontSize: n })}
          />
        </SettingRow>
      </SettingsRows>
      <SubHeading>Preview</SubHeading>
      <CodePreview size={settings.codeFontSize} />
    </>
  )
}
