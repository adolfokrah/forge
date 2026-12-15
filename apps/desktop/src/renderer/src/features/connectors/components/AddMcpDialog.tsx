import { CaretDown as ChevronDownIcon } from '@phosphor-icons/react'
import { DialogHead } from '@renderer/components/dialog/DialogHead'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from '@renderer/components/ui/collapsible'
import { Dialog, DialogClose, DialogContent, DialogFooter } from '@renderer/components/ui/dialog'
import { Input } from '@renderer/components/ui/input'
import { Label } from '@renderer/components/ui/label'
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
  INPUT,
  INPUT_SM,
  LABEL,
  NEXT,
  NOTE,
  PRIMARY,
  SECONDARY
} from '@renderer/lib/dialog-classes'
import { useAddMcpForm, type AuthChoice } from '../hooks/useAddMcpForm'
import { MCP_AUTH } from '../lib/mcp-auth'

/** "Add MCP server": a name, the server's address and, under Advanced, how to sign in. */
export function AddMcpDialog({
  projectId,
  onClose
}: {
  projectId: string
  onClose: () => void
}): React.JSX.Element {
  const f = useAddMcpForm(projectId, onClose)
  const needsKey = f.auth === 'bearer' || f.auth === 'api_key'
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className={cn(CARD, 'sm:max-w-[520px]')}
        onClick={(e) => e.stopPropagation()}
      >
        <form
          className="contents"
          onSubmit={(e) => {
            e.preventDefault()
            f.connect()
          }}
        >
          <DialogHead
            title="Add MCP server"
            subtitle="Connect a remote MCP server. The AI can use its tools in this project."
            icon={
              <span className="grid size-[30px] shrink-0 place-items-center rounded-[8px] border border-line bg-ink-3">
                <Icon name="plug" size={16} />
              </span>
            }
          />
          <div>
            <Label htmlFor="mcp-name" className={LABEL}>
              Name
            </Label>
            <Input
              id="mcp-name"
              autoFocus
              className={cn(INPUT, INPUT_SM)}
              placeholder="My MCP"
              value={f.name}
              onChange={(e) => f.setName(e.target.value)}
            />
            <Label htmlFor="mcp-url" className={cn(LABEL, NEXT)}>
              Server URL
            </Label>
            <Input
              id="mcp-url"
              className={cn(INPUT, INPUT_SM)}
              placeholder="https://example.com/mcp"
              value={f.url}
              onChange={(e) => f.setUrl(e.target.value)}
            />
            <Collapsible open={f.advanced} onOpenChange={f.setAdvanced}>
              <CollapsibleTrigger className="mt-4 flex w-full items-center gap-2 border-t border-line pt-3 text-left text-[13.5px] font-medium text-paper outline-none focus-visible:text-paper">
                <ChevronDownIcon
                  className={cn(
                    'size-2.5 text-text-faint transition-transform',
                    !f.advanced && '-rotate-90'
                  )}
                />
                Advanced
              </CollapsibleTrigger>
              <CollapsibleContent className="pt-2.5 pl-[18px]">
                <Label htmlFor="mcp-auth" className={LABEL}>
                  Authentication
                </Label>
                <Select value={f.auth} onValueChange={(v) => f.setAuth(v as AuthChoice)}>
                  <SelectTrigger id="mcp-auth" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MCP_AUTH.map((a) => (
                      <SelectItem key={a.value} value={a.value}>
                        {a.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <small className={NOTE}>
                  Forge signs in through the service in your browser if it asks. Pick Bearer token
                  or API key if the service gave you one.
                </small>
                {f.auth === 'api_key' && (
                  <>
                    <Label htmlFor="mcp-header" className={cn(LABEL, NEXT)}>
                      API-key header name
                    </Label>
                    <Input
                      id="mcp-header"
                      className={cn(INPUT, INPUT_SM)}
                      value={f.header}
                      onChange={(e) => f.setHeader(e.target.value)}
                    />
                  </>
                )}
                {needsKey && (
                  <>
                    <Label htmlFor="mcp-secret" className={cn(LABEL, NEXT)}>
                      {f.auth === 'bearer' ? 'Bearer token' : 'API key'}
                    </Label>
                    <Input
                      id="mcp-secret"
                      type="password"
                      className={cn(INPUT, INPUT_SM, 'font-mono tracking-[1px]')}
                      value={f.secret}
                      onChange={(e) => f.setSecret(e.target.value)}
                    />
                    <small className={NOTE}>Kept in your Keychain. The AI never sees it.</small>
                  </>
                )}
              </CollapsibleContent>
            </Collapsible>
          </div>
          {f.error && <p className={ERROR}>{f.error}</p>}
          <DialogFooter className={FOOTER}>
            {f.busy && (
              <span className="mr-auto flex items-center gap-1.5 text-[13px] text-text-muted">
                <Spinner className="size-3.5" /> Checking the server…
              </span>
            )}
            <DialogClose asChild>
              <Button type="button" variant="outline" size="sm" className={SECONDARY}>
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" size="sm" className={PRIMARY} disabled={!f.ready}>
              Add to project
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
