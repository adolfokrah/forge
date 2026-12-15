import { useShortcuts } from '../../hooks/useShortcuts'
import { PageHeader } from '../layout/PageHeader'
import { SettingRow } from '../layout/SettingRow'
import { SettingsRows } from '../layout/SettingsRows'
import { ShortcutKeys } from './ShortcutKeys'

/** Keyboard shortcuts: what each does and its keys. */
export function ShortcutsPage(): React.JSX.Element {
  const { rows } = useShortcuts()
  return (
    <>
      <PageHeader title="Keyboard shortcuts">Faster ways to move around Forge.</PageHeader>
      <SettingsRows>
        {rows.map((r) => (
          <SettingRow key={r.label} title={r.label} className="py-[10px]">
            <ShortcutKeys keys={r.keys} />
          </SettingRow>
        ))}
      </SettingsRows>
    </>
  )
}
