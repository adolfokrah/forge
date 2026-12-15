import type { GitHubAccount } from '@shared/models'
import { Avatar, AvatarFallback, AvatarImage } from '@renderer/components/ui/avatar'
import { Badge } from '@renderer/components/ui/badge'
import { cn } from '@renderer/lib/cn'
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
      className="mb-[14px] gap-4 rounded-[14px] border-line bg-[radial-gradient(ellipse_at_top_left,color-mix(in_srgb,var(--paper)_7%,transparent),transparent_60%)] p-[18px]"
    >
      <ItemMedia>
        <Avatar className="size-12 border border-line-strong bg-ink-3">
          {account?.avatarUrl && <AvatarImage src={account.avatarUrl} alt="" />}
          <AvatarFallback className="bg-ink-3 text-paper">
            <Icon name="github" size={22} />
          </AvatarFallback>
        </Avatar>
      </ItemMedia>
      <ItemContent className="min-w-0 gap-0">
        <ItemTitle className="text-[15px] leading-[1.6] font-medium text-paper">
          GitHub
          <Badge
            className={cn(
              'h-[18px] rounded-full border-0 px-[7px] text-[11px] font-medium',
              account ? 'bg-[var(--git-added)] text-white' : 'bg-ink-3 text-text-muted'
            )}
          >
            {account ? 'Connected' : 'Not connected'}
          </Badge>
        </ItemTitle>
        <ItemDescription className="text-[13px] leading-[1.5] text-text-faint">
          {account
            ? `Signed in as ${account.login}. Your projects back up and publish from here.`
            : 'Connect to back up every version and keep a copy of each project online.'}
        </ItemDescription>
      </ItemContent>
      <ItemActions className="gap-1">
        {account ? (
          <>
            <Button
              variant="outline"
              size="sm"
              className="h-auto px-[10px] py-[5px] text-[13px]"
              onClick={onSwitch}
            >
              Switch account
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-auto px-[10px] py-[5px] text-[13px] text-text-faint"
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
