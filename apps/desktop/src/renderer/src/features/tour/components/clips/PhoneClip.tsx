import { AppCardView } from '@renderer/features/chat/components/AppCardView'
import { CHAT } from '../../lib/chat-scene'
import { PHONE_TITLE } from '../../lib/demo-tabs'
import { NOOP } from '../../lib/noop'
import { PHONE, phoneScreenAt } from '../../lib/phone-scene'
import { streamAt, typedAt } from '../../lib/timeline'
import { AppWindow } from '../app/AppWindow'
import { ProjectLayout } from '../app/ProjectLayout'
import { ChatPane } from '../app/ChatPane'
import { YouMessage } from '../app/YouMessage'
import { ForgeMessage } from '../app/ForgeMessage'
import { DemoTodos } from '../app/DemoTodos'
import { PreviewPane } from '../app/PreviewPane'
import { PhonePage } from '../phone/PhonePage'
import { PhoneMock } from '../phone/PhoneMock'
import { PhoneAppScreen } from '../phone/PhoneAppScreen'
import { StoresPopover } from '../phone/StoresPopover'

/**
 * Mobile app clip: a mobile app is asked for in the bakery's project; its card opens Forge's
 * page with the QR code in a tab beside the site; it's tried on a phone, then sent to the stores.
 */
export function PhoneClip({ t }: { t: number }): React.JSX.Element {
  const paneOpen = t >= PHONE.opened
  const typing = t >= PHONE.typing[0] - 0.2 && t < PHONE.sent
  const screen = phoneScreenAt(t)

  const chat = (
    <ChatPane
      title={CHAT.prompt}
      draft={typing ? typedAt(PHONE.prompt, PHONE.typing[0], PHONE.typing[1], t) : ''}
      focused={typing}
      wide={!paneOpen}
    >
      <YouMessage text={CHAT.prompt} shown />
      <ForgeMessage shown working={false} reply={CHAT.replies.built} />
      <YouMessage text={PHONE.prompt} shown={t >= PHONE.sent} />
      <ForgeMessage
        shown={t >= PHONE.sent}
        working={t < PHONE.todosDone}
        since={t - PHONE.sent}
        reply={streamAt(PHONE.replies.made, PHONE.reply, t)}
        anchor="chat-last"
        after={
          t >= PHONE.card && (
            <div className="tour-in on" data-tour="app-card">
              <AppCardView onOpen={NOOP} />
            </div>
          )
        }
      >
        <DemoTodos todos={PHONE.todos} done={PHONE.todosDone} t={t} />
      </ForgeMessage>
    </ChatPane>
  )

  return (
    <AppWindow
      project="Crumb & Co."
      chat={CHAT.prompt}
      working={t >= PHONE.sent && t < PHONE.todosDone}
    >
      <ProjectLayout
        chat={chat}
        paneOpen={paneOpen}
        tab="phone"
        tabs={['site', 'artifacts', 'motion', 'phone']}
      >
        <PreviewPane
          url={PHONE.pageUrl}
          title={PHONE_TITLE}
          site={false}
          scroll={0}
          anchor="phone-page"
          overlay={
            <PhoneMock shown={screen !== 'off'}>
              {screen !== 'off' && (
                // The bakery's app is drawn about 180 wide; the phone lays apps out 402 wide.
                <div className="h-[350px]" style={{ zoom: 2.24 }}>
                  <PhoneAppScreen screen={screen} />
                </div>
              )}
            </PhoneMock>
          }
        >
          <PhonePage roomForPhone={screen !== 'off'} />
        </PreviewPane>
      </ProjectLayout>
      <StoresPopover shown={t >= PHONE.stores} />
    </AppWindow>
  )
}
