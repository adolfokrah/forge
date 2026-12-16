import { AppCardView } from '@renderer/features/chat/components/AppCardView'
import { DesignCardView } from '@renderer/features/chat/components/DesignCardView'
import { PreviewCardView } from '@renderer/features/chat/components/PreviewCardView'
import { VideoCardView } from '@renderer/features/chat/components/VideoCardView'
import { HERO } from '../../lib/hero-scene'
import { NOOP } from '../../lib/noop'
import { STRADA_BUILT } from '../../lib/strada'
import { streamAt, typedAt } from '../../lib/timeline'
import { ChatPane } from '../app/ChatPane'
import { DemoShot } from '../app/DemoShot'
import { DemoSteps } from '../app/DemoSteps'
import { DemoTodos } from '../app/DemoTodos'
import { ForgeMessage } from '../app/ForgeMessage'
import { FramePicture } from '../app/FramePicture'
import { YouMessage } from '../app/YouMessage'
import { StradaFilmFrame } from '../motion/StradaFilmFrame'
import { STRADA_THUMB_AT } from '../../lib/strada-film'
import { StradaFrameBody } from '../site/StradaFrameBody'
import { StradaSite } from '../site/StradaSite'

/** The hero video's one chat: four asks in turn (two from Build this), each answered with its card. */
export function HeroChat({
  t,
  assets,
  wide
}: {
  t: number
  assets: string | null
  wide: boolean
}): React.JSX.Element {
  const { design: d, website: w, mobile: m, video: v } = HERO
  const latest = t >= v.sent ? 4 : t >= m.started ? 3 : t >= w.started ? 2 : 1
  const typing = (from: number, to: number): boolean => t >= from - 0.3 && t < to
  const draft = typing(v.typing[0], v.sent) ? typedAt(v.prompt, v.typing[0], v.typing[1], t) : ''
  const card = (shown: boolean, anchor: string, el: React.ReactNode): React.ReactNode =>
    shown && (
      <div className="tour-in on" data-tour={anchor}>
        {el}
      </div>
    )

  return (
    <ChatPane title={d.prompt} draft={draft} focused={!!draft} wide={wide}>
      <YouMessage text={d.prompt} shown={t >= d.sent} />
      <ForgeMessage
        shown={t >= d.sent}
        working={t < d.done}
        since={t - d.sent}
        reply={streamAt(HERO.replies.sketched, d.reply, t)}
        anchor={latest === 1 ? 'chat-last' : undefined}
        after={card(
          t >= d.card,
          'design-card',
          <DesignCardView
            name="Home"
            onOpen={NOOP}
            picture={
              <FramePicture>
                <StradaFrameBody page="home" assets={assets} />
              </FramePicture>
            }
          />
        )}
      >
        <DemoSteps steps={d.steps} done={d.done} t={t} />
      </ForgeMessage>
      <YouMessage text={w.ask} shown={t >= w.started} />
      <ForgeMessage
        shown={t >= w.started}
        working={t < w.done}
        since={t - w.started}
        reply={streamAt(HERO.replies.built, w.reply, t)}
        anchor={latest === 2 ? 'chat-last' : undefined}
        after={card(
          t >= w.card,
          'page-card',
          <PreviewCardView
            path="/"
            big
            loading={false}
            onOpen={NOOP}
            picture={
              <DemoShot>
                <StradaSite s={STRADA_BUILT} assets={assets} />
              </DemoShot>
            }
          />
        )}
      >
        <DemoTodos todos={w.todos} done={w.done} t={t} />
      </ForgeMessage>
      <YouMessage text={m.ask} shown={t >= m.started} />
      <ForgeMessage
        shown={t >= m.started}
        working={t < m.done}
        since={t - m.started}
        reply={streamAt(HERO.replies.app, m.reply, t)}
        anchor={latest === 3 ? 'chat-last' : undefined}
        after={card(t >= m.card, 'app-card', <AppCardView onOpen={NOOP} />)}
      >
        <DemoTodos todos={m.todos} done={m.done} t={t} />
      </ForgeMessage>
      <YouMessage text={v.prompt} shown={t >= v.sent} />
      <ForgeMessage
        shown={t >= v.sent}
        working={t < v.done}
        since={t - v.sent}
        reply={streamAt(HERO.replies.video, v.reply, t)}
        anchor={latest === 4 ? 'chat-last' : undefined}
        after={card(
          t >= v.card,
          'video-card',
          <VideoCardView
            name="Strada 02 promo"
            loading={false}
            onOpen={NOOP}
            picture={
              <DemoShot>
                <StradaFilmFrame v={STRADA_THUMB_AT} width={1280} assets={assets} />
              </DemoShot>
            }
          />
        )}
      >
        <DemoTodos todos={v.todos} done={v.done} t={t} />
      </ForgeMessage>
    </ChatPane>
  )
}
