import {
  Globe,
  SquaresFour as LayoutDashboard,
  ChatTeardrop as MessageSquare
} from '@phosphor-icons/react'
import { useShortcuts } from '../../hooks/useShortcuts'
import { IconTile } from '../layout/IconTile'
import { PageHeader } from '../layout/PageHeader'
import { SettingRow } from '../layout/SettingRow'
import { SettingsRows } from '../layout/SettingsRows'
import { ShortcutKeys } from './ShortcutKeys'

/** Each group's icon. */
const GROUP_ICON = { Everywhere: Globe, Chat: MessageSquare, 'Artifacts board': LayoutDashboard }

/** Keyboard shortcuts, grouped by where they work: what each does and its keys. */
export function ShortcutsPage(): React.JSX.Element {
  const { groups } = useShortcuts()
  return (
    <>
      <PageHeader title="Keyboard shortcuts">Faster ways to move around Forge.</PageHeader>
      {groups.map(({ group, items }) => (
        <section key={group} className="mb-5">
          <h2 className="mb-2 flex items-center gap-[10px] text-[13.5px] font-medium text-paper">
            <IconTile icon={GROUP_ICON[group]} />
            {group}
          </h2>
          <SettingsRows>
            {items.map((r) => (
              <SettingRow key={r.label} title={r.label} className="py-[10px]">
                <ShortcutKeys keys={r.keys} />
              </SettingRow>
            ))}
          </SettingsRows>
        </section>
      ))}
    </>
  )
}
