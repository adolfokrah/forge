import type { ConnectorInfo } from '@shared/models'
import { keyMode, secretProblem, type ConnectorSecret } from '@shared/connector-secrets'
import { Badge } from '@renderer/components/ui/badge'
import { Button } from '@renderer/components/ui/button'
import { Input } from '@renderer/components/ui/input'
import { Label } from '@renderer/components/ui/label'
import { cn } from '@renderer/lib/cn'
import { ERROR, INPUT, INPUT_SM, LABEL, NOTE } from '@renderer/lib/dialog-classes'
import type { useConnectorSetup } from '../hooks/useConnectorSetup'
import { INLINE_LINK, SETUP_ROW } from '../lib/classes'
import { SetupDoneRow } from './SetupDoneRow'

/** One of the site's keys (.env.local): saved (with Replace), or the field to enter it. */
export function SecretRow({
  c,
  s,
  siteSecret,
  setup
}: {
  c: ConnectorInfo
  s: ConnectorSecret
  /** One key for the AI and the site (Resend): the site key is the account key unless replaced. */
  siteSecret: string | undefined
  setup: ReturnType<typeof useConnectorSetup>
}): React.JSX.Element | null {
  const { values, setValues, replacing, setReplacing, busy, saveSecret, openLink } = setup
  const replace = (): void => setReplacing((r) => ({ ...r, [s.name]: true }))
  // The account key covers the site too (Resend). Before it's added, the key field above
  // is all that's needed; once saved, say so and offer a separate, safer key. Signed in
  // instead (no key to reuse), the site's key is asked for as usual.
  if (s.name === siteSecret && !replacing[s.name]) {
    if (!c.accountConnected && c.secretsUnset.includes(s.name)) return null
    if (c.accountConnected && !c.secretsUnset.includes(s.name))
      return (
        <SetupDoneRow
          action={c.signedIn ? 'Replace' : 'Use a separate sending-only key'}
          actionTitle="A key that can only send emails is safer on a live site"
          onAction={replace}
        >
          Your site can send emails
          {c.signedIn && c.siteKeySecret === s.name && (
            <span className="text-text-faint"> · with its own sending-only key</span>
          )}
        </SetupDoneRow>
      )
  }
  if (!c.secretsUnset.includes(s.name) && !replacing[s.name])
    return (
      <SetupDoneRow action="Replace" onAction={replace}>
        {s.label} saved
      </SetupDoneRow>
    )
  const value = values[s.name] ?? ''
  const problem = secretProblem(s, value)
  const mode = keyMode(value)
  return (
    <form
      className={cn(SETUP_ROW, 'items-stretch gap-0')}
      onSubmit={(e) => {
        e.preventDefault()
        if (!problem) void saveSecret(s.name)
      }}
    >
      <Label htmlFor={`sec-${s.name}`} className={cn(LABEL, 'flex items-center gap-1.5')}>
        {s.label}
        {s.optional && <span className="text-text-faint"> · optional</span>}
        {mode && (
          <Badge variant={mode === 'live' ? 'default' : 'outline'}>
            {mode === 'test' ? 'Test mode' : 'Live: real money'}
          </Badge>
        )}
      </Label>
      <div className="flex gap-2">
        <Input
          id={`sec-${s.name}`}
          type={s.plain ? 'text' : 'password'}
          autoComplete="off"
          className={cn(INPUT, INPUT_SM, 'h-8 flex-1')}
          placeholder={s.placeholder}
          aria-invalid={!!problem}
          value={value}
          onChange={(e) => setValues((v) => ({ ...v, [s.name]: e.target.value }))}
        />
        <Button type="submit" size="sm" disabled={busy || !value.trim() || !!problem}>
          Save
        </Button>
      </div>
      {problem && <p className={cn(ERROR, 'mt-1.5')}>{problem}</p>}
      <small className={NOTE}>
        {s.help}{' '}
        {s.url && (
          <Button
            type="button"
            variant="link"
            className={cn(INLINE_LINK, 'text-[11.5px]')}
            onClick={() => s.url && void openLink(c.id, s.url)}
          >
            Open {c.name}
          </Button>
        )}
      </small>
    </form>
  )
}
