import { DesignCardView } from '@renderer/features/chat/components/DesignCardView'
import { PreviewCardView } from '@renderer/features/chat/components/PreviewCardView'
import { ART, artSiteAt } from '../../lib/artifacts-scene'
import { HERO_DRAFT } from '../../lib/demo-drafts'
import { SITE_TITLE } from '../../lib/demo-tabs'
import { HERO_THUMB } from '../../lib/hero-thumb'
import { NOOP } from '../../lib/noop'
import { streamAt, typedAt } from '../../lib/timeline'
import { AppWindow } from '../app/AppWindow'
import { ProjectLayout } from '../app/ProjectLayout'
import { ChatPane } from '../app/ChatPane'
import { YouMessage } from '../app/YouMessage'
import { ForgeMessage } from '../app/ForgeMessage'
import { DemoSteps } from '../app/DemoSteps'
import { DemoShot } from '../app/DemoShot'
import { PreviewPane } from '../app/PreviewPane'
import { BakerySite } from '../site/BakerySite'
import { ArtBoardView } from './ArtBoardView'
import { DesignCardPicture } from './DesignCardPicture'
import { PickBar } from './PickBar'

const PICKED = [{ kind: 'file' as const, name: 'Hero section', preview: HERO_THUMB }]

/**
 * Design clip: the hero is picked, three layouts are sketched, the design card opens the
 * board, one is retyped and built, and the page card shows it live.
 */
export function ArtifactsClip({ t }: { t: number }): React.JSX.Element {
  const onBoard = t >= ART.board && t < ART.previewTab
  const picking = t >= ART.pickTool && t < ART.attached
  const attached = t >= ART.attached && t < ART.sent
  const typing = t >= ART.typing[0] - 0.3 && t < ART.sent
  const site = artSiteAt(t)
  const pick = !picking ? null : t >= ART.picked ? 'picked' : t >= ART.hovering ? 'hover' : null
  const latest = t >= ART.started ? 3 : t >= ART.editsSent ? 2 : 1
  const working =
    (t >= ART.sent && t < ART.sketchDone) ||
    (t >= ART.editsSent && t < ART.editDone) ||
    (t >= ART.started && t < ART.built)

  const chat = (
    <ChatPane
      title={ART.prompt}
      draft={typing ? typedAt(ART.prompt, ART.typing[0], ART.typing[1], t) : ''}
      focused={typing}
      attachment={attached ? HERO_DRAFT : null}
    >
      <YouMessage text={ART.prompt} shown={t >= ART.sent} attachments={PICKED} />
      <ForgeMessage
        shown={t >= ART.sent}
        working={t < ART.sketchDone}
        since={t - ART.sent}
        reply={streamAt(ART.replies.sketched, ART.sketchReply, t)}
        anchor={latest === 1 ? 'chat-last' : undefined}
        after={
          t >= ART.designCard && (
            <div className="tour-in on" data-tour="design-card">
              <DesignCardView
                name="Hero · Bold"
                onOpen={NOOP}
                picture={<DesignCardPicture t={t} />}
              />
            </div>
          )
        }
      >
        <DemoSteps steps={ART.sketchSteps} done={ART.sketchDone} t={t} />
      </ForgeMessage>
      <YouMessage text={ART.edit} shown={t >= ART.editsSent} />
      <ForgeMessage
        shown={t >= ART.editsSent}
        working={t < ART.editDone}
        since={t - ART.editsSent}
        reply={streamAt(ART.replies.edited, ART.editReply, t)}
        anchor={latest === 2 ? 'chat-last' : undefined}
      >
        <DemoSteps steps={ART.editSteps} done={ART.editDone} t={t} />
      </ForgeMessage>
      <YouMessage text={ART.buildAsk} shown={t >= ART.started} />
      <ForgeMessage
        shown={t >= ART.started}
        working={t < ART.built}
        since={t - ART.started}
        reply={streamAt(ART.replies.built, ART.builtReply, t)}
        anchor={latest === 3 ? 'chat-last' : undefined}
        after={
          t >= ART.card && (
            <div className="tour-in on" data-tour="page-card">
              <PreviewCardView
                path="/"
                big
                loading={false}
                onOpen={NOOP}
                picture={
                  <DemoShot>
                    <BakerySite s={artSiteAt(ART.built)} />
                  </DemoShot>
                }
              />
            </div>
          )
        }
      >
        <DemoSteps steps={ART.buildSteps} done={ART.built} t={t} />
      </ForgeMessage>
    </ChatPane>
  )

  return (
    <AppWindow project="Crumb & Co." chat={ART.prompt} working={working}>
      <ProjectLayout
        chat={chat}
        paneOpen
        tab={onBoard ? 'artifacts' : 'site'}
        tabs={t >= ART.board ? ['site', 'artifacts'] : ['site']}
      >
        {onBoard ? (
          <ArtBoardView t={t} />
        ) : (
          <PreviewPane
            url="http://localhost:5173/"
            title={SITE_TITLE}
            scroll={0}
            picking={picking}
            overlay={picking ? <PickBar picked={pick === 'picked' ? 1 : 0} /> : null}
          >
            <BakerySite s={{ ...site, pick }} />
          </PreviewPane>
        )}
      </ProjectLayout>
    </AppWindow>
  )
}
