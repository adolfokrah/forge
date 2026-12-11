import { CHAT } from '../../lib/chat-scene'
import { CONN, connectorsAt } from '../../lib/connectors-scene'
import { streamAt } from '../../lib/timeline'
import { AppWindow } from '../app/AppWindow'
import { ProjectLayout } from '../app/ProjectLayout'
import { ChatPane } from '../app/ChatPane'
import { YouMessage } from '../app/YouMessage'
import { ForgeMessage } from '../app/ForgeMessage'
import { DemoSteps } from '../app/DemoSteps'
import { CxSide } from './CxSide'
import { CxDetail } from './CxDetail'
import { MailToast } from './MailToast'

/** Connectors clip: Resend is found, added and connected, then the AI builds with it. */
export function ConnectorsClip({ t }: { t: number }): React.JSX.Element {
  const view = connectorsAt(t)
  const asking = t >= CONN.asked && t < CONN.sent
  const sent = t >= CONN.sent
  const ask = view.selected.tryAsking[0]

  const chat = (
    <ChatPane draft={asking ? ask : ''} focused={asking}>
      <YouMessage text={CHAT.prompt} shown />
      <ForgeMessage
        shown
        working={false}
        reply={CHAT.replies.built}
        anchor={sent ? undefined : 'chat-last'}
      />
      <YouMessage text={ask} shown={sent} />
      <ForgeMessage
        shown={sent}
        working={sent && t < CONN.stepsDone}
        reply={streamAt(CONN.reply, CONN.replied, t)}
        anchor={sent ? 'chat-last' : undefined}
      >
        <DemoSteps steps={CONN.steps} done={CONN.stepsDone} t={t} />
      </ForgeMessage>
    </ChatPane>
  )

  return (
    <AppWindow project="Crumb & Co.">
      <ProjectLayout chat={chat} tab="connectors" connectorsTab>
        <div className="code-split connectors-view">
          <CxSide search={view.search} list={view.list} selectedId={view.selected.id} />
          <div className="cx-detail-wrap">
            <CxDetail c={view.selected} tab={view.tab} signingIn={view.signingIn} />
          </div>
        </div>
      </ProjectLayout>
      <MailToast shown={t >= CONN.mail} />
    </AppWindow>
  )
}
