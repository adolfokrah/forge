import { ART, artSiteAt } from '../../lib/artifacts-scene'
import { HERO_THUMB } from '../../lib/hero-thumb'
import { streamAt, typedAt } from '../../lib/timeline'
import { AppWindow } from '../app/AppWindow'
import { ProjectLayout } from '../app/ProjectLayout'
import { ChatPane } from '../app/ChatPane'
import { YouMessage } from '../app/YouMessage'
import { ForgeMessage } from '../app/ForgeMessage'
import { DemoSteps } from '../app/DemoSteps'
import { PreviewPane } from '../app/PreviewPane'
import { BakerySite } from '../site/BakerySite'
import { PageCard } from '../app/PageCard'
import { ArtBoardView } from './ArtBoardView'
import { PickBar } from './PickBar'

const PICKED = [{ kind: 'file' as const, name: 'Hero section', preview: HERO_THUMB }]

/** Artifacts clip: the hero is picked, three layouts are sketched, one is retyped and built. */
export function ArtifactsClip({ t }: { t: number }): React.JSX.Element {
  const onBoard = t >= ART.board && t < ART.previewTab
  const picking = t >= ART.pickTool && t < ART.attached
  const typing = t >= ART.attached && t < ART.sent
  const site = artSiteAt(t)
  const pick = !picking ? null : t >= ART.picked ? 'picked' : t >= ART.hovering ? 'hover' : null
  const latest = t >= ART.started ? 3 : t >= ART.editsSent ? 2 : 1

  const chat = (
    <ChatPane
      draft={typing ? typedAt(ART.prompt, ART.typing[0], ART.typing[1], t) : ''}
      focused={typing}
      attachment={typing ? 'Hero section' : null}
    >
      <YouMessage text={ART.prompt} shown={t >= ART.sent} attachments={PICKED} />
      <ForgeMessage
        shown={t >= ART.sent}
        working={t < ART.sketchDone}
        reply={streamAt(ART.replies.sketched, ART.sketchReply, t)}
        anchor={latest === 1 ? 'chat-last' : undefined}
      >
        <DemoSteps steps={ART.sketchSteps} done={ART.sketchDone} t={t} />
      </ForgeMessage>
      <YouMessage text={ART.edit} shown={t >= ART.editsSent} />
      <ForgeMessage
        shown={t >= ART.editsSent}
        working={t < ART.editDone}
        reply={streamAt(ART.replies.edited, ART.editReply, t)}
        anchor={latest === 2 ? 'chat-last' : undefined}
      >
        <DemoSteps steps={ART.editSteps} done={ART.editDone} t={t} />
      </ForgeMessage>
      <YouMessage text={ART.buildAsk} shown={t >= ART.started} />
      <ForgeMessage
        shown={t >= ART.started}
        working={t < ART.built}
        reply={streamAt(ART.replies.built, ART.builtReply, t)}
        anchor={latest === 3 ? 'chat-last' : undefined}
        after={
          <PageCard page="Home page" shown={t >= ART.card}>
            <BakerySite s={artSiteAt(ART.built)} />
          </PageCard>
        }
      >
        <DemoSteps steps={ART.buildSteps} done={ART.built} t={t} />
      </ForgeMessage>
    </ChatPane>
  )

  return (
    <AppWindow project="Crumb & Co.">
      <ProjectLayout chat={chat} tab={onBoard ? 'artifacts' : 'preview'}>
        {onBoard ? (
          <ArtBoardView t={t} />
        ) : (
          <PreviewPane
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
