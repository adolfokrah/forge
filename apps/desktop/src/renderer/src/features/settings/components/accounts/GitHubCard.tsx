import type { GitHubAccount } from '@shared/models'
import { Avatar, AvatarFallback, AvatarImage } from '@renderer/components/ui/avatar'
import { Button } from '@renderer/components/ui/button'
import { Icon } from '@renderer/components/ui/Icon'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle
} from '@renderer/components/ui/item'

/** The GitHub account Forge saves to: who is signed in, with Switch account and Sign out. */
export function GitHubCard({
  account,
  onConnect,
  onSwitch,
  onSignOut
}: {
  account: GitHubAccount | null
  onConnect: () => void
  onSwitch: () => void
  onSignOut: () => void
}): React.JSX.Element {
  return (
    <Item
      variant="outline"
      className="mb-[14px] gap-3 rounded-[12px] border-line bg-ink-2 p-[14px]"
    >
      <ItemMedia>
        <Avatar className="size-9 bg-ink-3">
          {account?.avatarUrl && <AvatarImage src={account.avatarUrl} alt="" />}
          <AvatarFallback className="bg-ink-3 text-paper">
            <Icon name="github" size={18} />
          </AvatarFallback>
        </Avatar>
      </ItemMedia>
      <ItemContent className="min-w-0 gap-0">
        <ItemTitle className="text-[13px] leading-[1.6] font-medium text-paper">GitHub</ItemTitle>
        <ItemDescription className="text-[11.5px] leading-[1.45] text-text-faint">
          {account ? `Signed in as ${account.login}` : 'Not connected'}
        </ItemDescription>
      </ItemContent>
      <ItemActions className="gap-1">
        {account ? (
          <>
            <Button
              variant="outline"
              size="sm"
              className="h-auto px-[10px] py-[5px] text-[12px]"
              onClick={onSwitch}
            >
              Switch account
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-auto px-[10px] py-[5px] text-[12px] text-text-faint"
              onClick={onSignOut}
            >
              Sign out
            </Button>
          </>
        ) : (
          <Button size="sm" onClick={onConnect}>
            Connect
          </Button>
        )}
      </ItemActions>
    </Item>
  )
}
