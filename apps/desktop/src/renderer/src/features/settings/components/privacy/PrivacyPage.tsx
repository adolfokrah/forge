import { Pulse as Activity } from '@phosphor-icons/react'
import { Switch } from '@renderer/components/ui/switch'
import { COMPUTER } from '@renderer/lib/osWords'
import { SWITCH } from '../../lib/classes'
import { NEVER_SENT, SENT } from '../../lib/privacy'
import { useAppSettingsForm } from '../../hooks/useAppSettingsForm'
import { PageHeader } from '../layout/PageHeader'
import { SettingRow } from '../layout/SettingRow'
import { SettingsRows } from '../layout/SettingsRows'
import { SentList } from './SentList'

/** Privacy: whether Forge sends its anonymous daily note, and what it holds. */
export function PrivacyPage(): React.JSX.Element {
  const { settings, save } = useAppSettingsForm()
  return (
    <>
      <PageHeader title="Privacy">
        Forge runs on your {COMPUTER}. Your projects, chats and keys stay there.
      </PageHeader>
      <SettingsRows>
        <SettingRow
          icon={Activity}
          title="Send anonymous usage stats"
          description="A tiny daily note that Forge is in use, so we know which versions people run. No names, no projects."
        >
          <Switch
            aria-label="Send anonymous usage stats"
            className={SWITCH}
            checked={settings.usageStats}
            onCheckedChange={(on) => save({ usageStats: on })}
          />
        </SettingRow>
      </SettingsRows>
      <div className="mt-[14px] grid grid-cols-2 gap-[10px]">
        <SentList title="What’s sent" items={SENT} sent />
        <SentList title="Never sent" items={NEVER_SENT} sent={false} />
      </div>
    </>
  )
}
