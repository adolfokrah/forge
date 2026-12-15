import { DialogHead } from '@renderer/components/dialog/DialogHead'
import { OptionCard } from '@renderer/components/dialog/OptionCard'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogFooter } from '@renderer/components/ui/dialog'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText
} from '@renderer/components/ui/input-group'
import { Label } from '@renderer/components/ui/label'
import { RadioGroup } from '@renderer/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@renderer/components/ui/select'
import { Spinner } from '@renderer/components/ui/spinner'
import { cn } from '@renderer/lib/cn'
import {
  CARD,
  ERROR,
  FOOTER,
  INPUT_GROUP,
  INPUT_IN_GROUP,
  INPUT_PREFIX,
  LABEL,
  PRIMARY,
  SECONDARY
} from '@renderer/lib/dialog-classes'
import { FixWithForgeButton } from '@renderer/components/FixWithForgeButton'
import { SECRET_UPLOAD_BLOCKED } from '@shared/constants'
import { repoName } from '../lib/repo-name'
import { useGitHubPublish } from '../hooks/useGitHubPublish'

/** Save to GitHub: a copy of the project in a new repository, with all its versions. */
export function PublishDialog({
  projectId,
  onClose
}: {
  projectId: string
  /** Not used: the dialog is centred now. Kept so callers don't have to change. */
  anchor?: HTMLElement | null
  onClose: () => void
}): React.JSX.Element {
  const { owners, owner, setOwner, name, setName, isPrivate, setPrivate, busy, error, save } =
    useGitHubPublish(projectId, onClose)

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent showCloseButton={false} className={cn(CARD, 'sm:max-w-[520px]')}>
        <DialogHead
          title="Save to GitHub"
          subtitle="A copy of this project on GitHub, kept up to date as you work."
          closeDisabled={busy}
        />
        <div>
          <Label htmlFor="gh-name" className={LABEL}>
            Name on GitHub
          </Label>
          <InputGroup className={INPUT_GROUP}>
            <InputGroupAddon className={INPUT_PREFIX}>
              {owners.length > 1 ? (
                // The person's account or one of their organisations.
                <Select value={owner} onValueChange={setOwner} disabled={busy}>
                  <SelectTrigger
                    aria-label="Owner"
                    className="h-auto gap-0.5 border-0 bg-transparent p-0 text-[14.5px] text-text-faint shadow-none hover:text-paper dark:bg-transparent [&>svg]:size-3"
                  >
                    <SelectValue>{owner}/</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {owners.map((o) => (
                      <SelectItem key={o.login} value={o.login}>
                        {o.login}
                        {o.kind === 'org' ? ' (organization)' : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <InputGroupText>{owner}/</InputGroupText>
              )}
            </InputGroupAddon>
            <InputGroupInput
              id="gh-name"
              className={INPUT_IN_GROUP}
              value={name}
              disabled={busy}
              onChange={(e) => setName(repoName(e.target.value))}
            />
          </InputGroup>
        </div>
        <div>
          <Label className={LABEL}>Who can see it</Label>
          <RadioGroup
            className="flex gap-2 *:flex-1"
            value={isPrivate ? 'private' : 'public'}
            onValueChange={(v) => setPrivate(v === 'private')}
            disabled={busy}
          >
            <OptionCard value="private" title="Private" note="Only you and people you invite." />
            <OptionCard
              value="public"
              title="Public"
              note="Anyone on the internet can see the code."
            />
          </RadioGroup>
        </div>
        {error && <p className={ERROR}>{error}</p>}
        {error?.startsWith(SECRET_UPLOAD_BLOCKED) && (
          <div>
            <FixWithForgeButton
              projectId={projectId}
              problem={`${error} Move it into Secrets & keys (.env.local) and use it from there.`}
              onAsked={onClose}
            />
          </div>
        )}
        <DialogFooter className={FOOTER}>
          <span className="mr-auto flex text-text-muted" aria-hidden>
            <Icon name="github" size={15} />
          </span>
          <DialogClose asChild>
            <Button variant="outline" size="sm" className={SECONDARY} disabled={busy}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            size="sm"
            className={PRIMARY}
            disabled={busy || !owner || !name}
            onClick={() => void save()}
          >
            {busy && <Spinner className="size-3.5" />}
            Save to GitHub
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
