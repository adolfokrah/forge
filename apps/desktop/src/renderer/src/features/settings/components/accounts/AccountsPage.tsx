import { CloudArrowUp as CloudUpload, Eye } from '@phosphor-icons/react'
import { COMPUTER } from '@renderer/lib/osWords'
import { Switch } from '@renderer/components/ui/switch'
import { ToggleGroup, ToggleGroupItem } from '@renderer/components/ui/toggle-group'
import { SEGMENT, SEGMENTS, SWITCH } from '../../lib/classes'
import { useAppSettingsForm } from '../../hooks/useAppSettingsForm'
import { useGitHubAccountActions } from '../../hooks/useGitHubAccountActions'
import { Hint } from '../layout/Hint'
import { PageHeader } from '../layout/PageHeader'
import { SettingRow } from '../layout/SettingRow'
import { SettingsRows } from '../layout/SettingsRows'
import { GitHubCard } from './GitHubCard'

/** Accounts: the GitHub sign-in, and how new projects are backed up there. */
export function AccountsPage(): React.JSX.Element {
  const { account, startSignIn, switchAccount, signOut } = useGitHubAccountActions()
  const { settings, save } = useAppSettingsForm()
  return (
    <>
      <PageHeader title="Accounts">
        Where Forge saves your work online. You stay signed in on this {COMPUTER} only.
      </PageHeader>
      <GitHubCard
        account={account}
        onConnect={() => void startSignIn()}
        onSwitch={switchAccount}
        onSignOut={signOut}
      />
      <SettingsRows>
        <SettingRow
          icon={CloudUpload}
          title="Back up to GitHub automatically"
          description="Saves each new version to GitHub as you work."
        >
          <Switch
            aria-label="Back up to GitHub automatically"
            className={SWITCH}
            checked={settings.autoBackup}
            onCheckedChange={(on) => save({ autoBackup: on })}
          />
        </SettingRow>
        <SettingRow
          icon={Eye}
          title="Who can see new GitHub copies"
          description="What Forge picks first when you save a project to GitHub."
        >
          <ToggleGroup
            type="single"
            aria-label="Who can see new GitHub copies"
            spacing={0.5}
            className={SEGMENTS}
            value={settings.newReposPrivate ? 'private' : 'public'}
            onValueChange={(v) => v && save({ newReposPrivate: v === 'private' })}
          >
            <ToggleGroupItem value="private" className={SEGMENT}>
              Private
            </ToggleGroupItem>
            <ToggleGroupItem value="public" className={SEGMENT}>
              Public
            </ToggleGroupItem>
          </ToggleGroup>
        </SettingRow>
      </SettingsRows>
      <Hint>
        Private: only you and people you invite. Public: anyone on the internet can see the code.
      </Hint>
    </>
  )
}
