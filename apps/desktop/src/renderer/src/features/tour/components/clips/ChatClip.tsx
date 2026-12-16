import { PreviewCardView } from '@renderer/features/chat/components/PreviewCardView'
import { brandOf, type BrandId } from '../../lib/brands'
import { CHAT } from '../../lib/chat-scene'
import { NOOP } from '../../lib/noop'
import { streamAt, typedAt, valueAt } from '../../lib/timeline'
import { AppWindow } from '../app/AppWindow'
import { ProjectLayout } from '../app/ProjectLayout'
import { ChatPane } from '../app/ChatPane'
import { YouMessage } from '../app/YouMessage'
import { ForgeMessage } from '../app/ForgeMessage'
import { DemoSteps } from '../app/DemoSteps'
import { DemoTodos } from '../app/DemoTodos'
import { DemoShot } from '../app/DemoShot'
import { PreviewPane } from '../app/PreviewPane'
import { BrandSite } from '../site/BrandSite'
import { HomeScreen } from './HomeScreen'
import { SetupList } from './SetupList'

/**
 * Websites clip: a site is described on Home; the project opens with the chat alone while
 * Forge works through its to-do list; its card opens the site's tab; then it's changed and tried.
 */
export function ChatClip({
  t,
  brand: brandId = 'bakery',
  assets = null
}: {
  t: number
  /** Whose site is built: the bakery (the app's tour) or Strada (the website's video). */
  brand?: BrandId
  /** Where the brand's photos and fonts are (recordings only). */
  assets?: string | null
}): React.JSX.Element {
  const brand = brandOf(brandId)
  if (t < CHAT.sent + 0.3) {
    return (
      <AppWindow project={null}>
        <HomeScreen
          text={typedAt(brand.prompt, CHAT.typing[0], CHAT.typing[1], t)}
          focused={t >= CHAT.typing[0] - 0.3}
        />
      </AppWindow>
    )
  }
  const paneOpen = t >= CHAT.opened
  const typingChange = t >= CHAT.changeTyping[0] - 0.2 && t < CHAT.changeSent
  const changing = t >= CHAT.changeSent
  const working = t < CHAT.todosDone || (changing && t < CHAT.changeDone)

  const chat = (
    <ChatPane
      title={brand.prompt}
      draft={
        typingChange ? typedAt(brand.change, CHAT.changeTyping[0], CHAT.changeTyping[1], t) : ''
      }
      focused={typingChange}
      wide={!paneOpen}
    >
      <YouMessage text={brand.prompt} shown />
      <ForgeMessage
        shown
        working={t < CHAT.todosDone}
        since={t - CHAT.sent}
        reply={streamAt(brand.replies.built, CHAT.reply, t)}
        anchor={changing ? undefined : 'chat-last'}
        after={
          t >= CHAT.card && (
            <div className="tour-in on" data-tour="page-card">
              <PreviewCardView
                path="/"
                big
                loading={false}
                onOpen={NOOP}
                picture={
                  <DemoShot>
                    <BrandSite brand={brand.id} assets={assets} t={t} built />
                  </DemoShot>
                }
              />
            </div>
          )
        }
      >
        <SetupList done={CHAT.setup} t={t} />
        <DemoTodos todos={brand.todos} done={CHAT.todosDone} t={t} />
      </ForgeMessage>
      <YouMessage text={brand.change} shown={changing} />
      <ForgeMessage
        shown={changing}
        working={changing && t < CHAT.changeDone}
        since={t - CHAT.changeSent}
        reply={streamAt(brand.replies.changed, CHAT.changeReply, t)}
        anchor={changing ? 'chat-last' : undefined}
      >
        <DemoSteps steps={brand.changeSteps} done={CHAT.changeDone} t={t} />
      </ForgeMessage>
    </ChatPane>
  )

  return (
    <AppWindow project={brand.project} chat={brand.prompt} working={working}>
      <ProjectLayout
        chat={chat}
        paneOpen={paneOpen}
        tab="site"
        tabs={['site']}
        siteTitle={brand.project}
      >
        <PreviewPane
          url="http://localhost:5173/"
          title={brand.project}
          scroll={valueAt(brand.scroll, t)[0]}
        >
          <BrandSite brand={brand.id} assets={assets} t={t} />
        </PreviewPane>
      </ProjectLayout>
    </AppWindow>
  )
}
