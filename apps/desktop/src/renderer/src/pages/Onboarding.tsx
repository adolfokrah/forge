import logo from '@renderer/assets/logo.png'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { COMPUTER } from '../lib/osWords'
import { useSetupChecks } from './hooks/useSetupChecks'
import { useFinishOnboarding } from './hooks/useFinishOnboarding'
import { missingList } from './lib/onboarding'
import { AgentRow } from './components/AgentRow'
import { CheckingRow } from './components/CheckingRow'
import { ToolRow } from './components/ToolRow'
import { UsageStatsSetting } from './components/UsageStatsSetting'

/** The Welcome page: checks this computer has the tools and an AI, and installs what's missing. */
export function Onboarding(): React.JSX.Element {
  const { agents, tools, checking, error, ready, complete, recheck } = useSetupChecks()
  const { finish } = useFinishOnboarding()

  return (
    <div className="center-page">
      <div className="onboard">
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <img src={logo} width={48} height={48} alt="Forge" />
          <div>
            <h1 className="h1">Welcome to Forge</h1>
            <p className="lede" style={{ marginTop: 2 }}>
              Build websites and apps by chatting. Let&apos;s check this {COMPUTER} has what Forge
              needs. Anything missing installs with one click.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="list-head">
            <span className="section-label">Build tools</span>
            <a className="link" style={{ fontSize: 12 }} onClick={recheck}>
              <Icon name="refresh" spin={checking} size={12} /> Check again
            </a>
          </div>
          <div className="check-list">
            {!tools ? (
              <CheckingRow label={`Checking this ${COMPUTER}…`} />
            ) : (
              tools.map((t) => <ToolRow key={t.id} tool={t} />)
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span className="section-label">AI helpers</span>
          <div className="check-list">
            {!agents ? (
              <CheckingRow label="Checking AI helpers…" />
            ) : (
              agents.map((a) => <AgentRow key={a.id} agent={a} isDefault={a.id === ready?.id} />)
            )}
          </div>
          {error && (
            <span className="bad" style={{ fontSize: 12 }}>
              Couldn&apos;t check: {error}
            </span>
          )}
        </div>

        <div className="callout">
          <Icon name="info" className="text-[var(--info)]" />
          <div>
            Forge uses your own Claude and Codex accounts. Your projects stay on this {COMPUTER}, in
            the Forge folder. Tools Forge installs go there too, and never need your password.
          </div>
        </div>

        {/* Said up front, before anything is sent (the first heartbeat waits ten minutes). */}
        <UsageStatsSetting />

        <div className="onboard-foot">
          {!complete && tools && agents && (
            <span className="muted" style={{ fontSize: 12 }}>
              Still needed: {missingList(tools, !!ready).join(', ')}
            </span>
          )}
          <Button size="lg" disabled={!complete} onClick={finish}>
            Continue <Icon name="arrow-right" size={14} />
          </Button>
        </div>
      </div>
    </div>
  )
}
