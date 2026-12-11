import { CHAT, CHAT_SCROLL, chatSiteAt } from '../../lib/chat-scene'
import { streamAt, typedAt, valueAt } from '../../lib/timeline'
import { AppWindow } from '../app/AppWindow'
import { ProjectLayout } from '../app/ProjectLayout'
import { ChatPane } from '../app/ChatPane'
import { YouMessage } from '../app/YouMessage'
import { ForgeMessage } from '../app/ForgeMessage'
import { DemoSteps } from '../app/DemoSteps'
import { PreviewPane } from '../app/PreviewPane'
import { BakerySite } from '../site/BakerySite'
import { HomeScreen } from './HomeScreen'
import { SetupList } from './SetupList'
import { StartingPreview } from './StartingPreview'

/** AI chat clip: a site is described on Home, built in a new project, changed and tried. */
export function ChatClip({ t }: { t: number }): React.JSX.Element {
  if (t < CHAT.sent + 0.3) {
    return (
      <AppWindow project={null}>
        <HomeScreen
          text={typedAt(CHAT.prompt, CHAT.typing[0], CHAT.typing[1], t)}
          focused={t >= CHAT.typing[0] - 0.3}
        />
      </AppWindow>
    )
  }
  const typingChange = t >= CHAT.changeTyping[0] - 0.2 && t < CHAT.changeSent
  const changing = t >= CHAT.changeSent
  const site = chatSiteAt(t)

  const chat = (
    <ChatPane
      draft={
        typingChange ? typedAt(CHAT.change, CHAT.changeTyping[0], CHAT.changeTyping[1], t) : ''
      }
      focused={typingChange}
    >
      <YouMessage text={CHAT.prompt} shown />
      <ForgeMessage
        shown
        working={t < CHAT.stepsDone}
        reply={streamAt(CHAT.replies.built, CHAT.reply, t)}
        anchor={changing ? undefined : 'chat-last'}
      >
        <SetupList done={CHAT.setup} t={t} />
        <DemoSteps steps={CHAT.steps} done={CHAT.stepsDone} t={t} />
      </ForgeMessage>
      <YouMessage text={CHAT.change} shown={changing} />
      <ForgeMessage
        shown={changing}
        working={changing && t < CHAT.changeDone}
        reply={streamAt(CHAT.replies.changed, CHAT.changeReply, t)}
        anchor={changing ? 'chat-last' : undefined}
      >
        <DemoSteps steps={CHAT.changeSteps} done={CHAT.changeDone} t={t} />
      </ForgeMessage>
    </ChatPane>
  )

  return (
    <AppWindow project="Crumb & Co.">
      <ProjectLayout chat={chat} tab="preview">
        {site.nav ? (
          <PreviewPane scroll={valueAt(CHAT_SCROLL, t)[0]}>
            <BakerySite s={site} />
          </PreviewPane>
        ) : (
          <StartingPreview />
        )}
      </ProjectLayout>
    </AppWindow>
  )
}
