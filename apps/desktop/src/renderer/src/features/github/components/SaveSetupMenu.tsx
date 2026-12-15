import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import { MenuHead } from '@renderer/components/menu/MenuHead'
import { MenuTileItem } from '@renderer/components/menu/MenuTileItem'
import { PaneMenuTrigger } from '@renderer/components/menu/PaneMenuTrigger'

/** Save for a project not on GitHub yet: connect GitHub, or save a first copy there. */
export function SaveSetupMenu({
  signedIn,
  triggerRef,
  connect,
  save
}: {
  signedIn: boolean
  /** The first save's dialog opens from the button. */
  triggerRef: (el: HTMLElement | null) => void
  connect: () => void
  save: () => void
}): React.JSX.Element {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <PaneMenuTrigger ref={triggerRef} icon="github" label="Save" title="Save on GitHub" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-[320px] p-[6px]">
        <MenuHead
          icon="github"
          title="Not on GitHub yet"
          sub="Keep a copy of this project, with every version."
        />
        {signedIn ? (
          <MenuTileItem
            primary
            icon="arrow-up"
            title="Save to GitHub"
            description="Makes a copy of this project on GitHub."
            onSelect={save}
          />
        ) : (
          <MenuTileItem
            primary
            icon="sign-in"
            title="Connect GitHub"
            description="Sign in so Forge can save this project on GitHub."
            onSelect={connect}
          />
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
