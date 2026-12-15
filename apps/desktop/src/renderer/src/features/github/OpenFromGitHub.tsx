import type { GitHubRepo } from '@shared/models'
import { DialogHead } from '@renderer/components/dialog/DialogHead'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogFooter } from '@renderer/components/ui/dialog'
import { Input } from '@renderer/components/ui/input'
import { Item, ItemGroup } from '@renderer/components/ui/item'
import { Spinner } from '@renderer/components/ui/spinner'
import { cn } from '@renderer/lib/cn'
import {
  CARD,
  ERROR,
  FOOTER,
  INPUT,
  INPUT_SM,
  LIST,
  LIST_ROW,
  PRIMARY,
  SECONDARY
} from '@renderer/lib/dialog-classes'
import { useOpenFromGitHub } from './hooks/useOpenFromGitHub'
import { RepoRow } from './components/RepoRow'

/** Choose one of the repositories Forge Desktop may use; it's added when you send a prompt. */
export function OpenFromGitHub({
  onClose,
  onPick
}: {
  onClose: () => void
  onPick: (repo: GitHubRepo) => void
}): React.JSX.Element {
  const { repos, shown, query, picked, error, ...actions } = useOpenFromGitHub()
  const chosen = repos?.find((r) => r.fullName === picked) ?? null

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent showCloseButton={false} className={cn(CARD, 'sm:max-w-[520px]')}>
        <DialogHead
          title="Choose a repository"
          subtitle="Forge copies it when you send your first prompt."
        />
        <Input
          autoFocus
          aria-label="Search your projects on GitHub"
          className={cn(INPUT, INPUT_SM)}
          placeholder="Search your projects on GitHub"
          value={query}
          onChange={(e) => actions.setQuery(e.target.value)}
        />
        <ItemGroup className={cn(LIST, 'max-h-[300px] overflow-y-auto')}>
          {!repos && !error && (
            <Item className={cn(LIST_ROW, 'text-text-muted')}>
              <Spinner className="size-3.5" /> Loading…
            </Item>
          )}
          {shown.map((r) => (
            <RepoRow
              key={r.fullName}
              repo={r}
              isPicked={picked === r.fullName}
              onPick={() => actions.setPicked(r.fullName)}
              onOpen={() => onPick(r)}
            />
          ))}
          {repos && !shown.length && (
            <Item className={cn(LIST_ROW, 'text-text-muted')}>
              <Icon name="info" className="size-3.5 text-text-faint" />
              {repos.length ? 'No match.' : 'Forge Desktop can’t see any of your repositories yet.'}
            </Item>
          )}
        </ItemGroup>
        {error && <p className={ERROR}>{error}</p>}
        <DialogFooter className={FOOTER}>
          <Button
            variant="link"
            className="mr-auto h-auto gap-1.5 p-0 text-[13px] font-normal text-text-muted hover:text-paper"
            onClick={actions.chooseRepos}
          >
            <Icon name="settings-gear" className="size-3" />
            Choose which repositories Forge can use
          </Button>
          <DialogClose asChild>
            <Button variant="outline" size="sm" className={SECONDARY}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            size="sm"
            className={PRIMARY}
            disabled={!chosen}
            onClick={() => chosen && onPick(chosen)}
          >
            Use this repository
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
