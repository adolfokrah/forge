import { VideoCardView } from '@renderer/features/chat/components/VideoCardView'
import { CHAT } from '../../lib/chat-scene'
import { TITLE_DRAFT } from '../../lib/demo-drafts'
import { MOTION } from '../../lib/motion-scene'
import { NOOP } from '../../lib/noop'
import { streamAt, typedAt } from '../../lib/timeline'
import { AppWindow } from '../app/AppWindow'
import { ProjectLayout } from '../app/ProjectLayout'
import { ChatPane } from '../app/ChatPane'
import { YouMessage } from '../app/YouMessage'
import { ForgeMessage } from '../app/ForgeMessage'
import { DemoSteps } from '../app/DemoSteps'
import { DemoTodos } from '../app/DemoTodos'
import { DemoShot } from '../app/DemoShot'
import { MotionFrame } from '../motion/MotionFrame'
import { MotionPane } from '../motion/MotionPane'

/**
 * Motion clip: a launch video is asked for in the chat; its card opens Motion, where it
 * plays; the title is pointed at in the player and changed.
 */
export function MotionClip({ t }: { t: number }): React.JSX.Element {
  const paneOpen = t >= MOTION.opened
  const typing = t >= MOTION.typing[0] - 0.2 && t < MOTION.sent
  const pointing = t >= MOTION.picked && t < MOTION.changeSent
  const changing = t >= MOTION.changeSent
  const working = (t >= MOTION.sent && t < MOTION.todosDone) || (changing && t < MOTION.changeDone)
  const draft = typing
    ? typedAt(MOTION.prompt, MOTION.typing[0], MOTION.typing[1], t)
    : pointing
      ? typedAt(MOTION.change, MOTION.changeTyping[0], MOTION.changeTyping[1], t)
      : ''

  const chat = (
    <ChatPane
      title={CHAT.prompt}
      draft={draft}
      focused={typing || pointing}
      attachment={pointing ? TITLE_DRAFT : null}
      wide={!paneOpen}
    >
      <YouMessage text={CHAT.prompt} shown />
      <ForgeMessage shown working={false} reply={CHAT.replies.built} />
      <YouMessage text={MOTION.prompt} shown={t >= MOTION.sent} />
      <ForgeMessage
        shown={t >= MOTION.sent}
        working={t < MOTION.todosDone}
        since={t - MOTION.sent}
        reply={streamAt(MOTION.replies.made, MOTION.reply, t)}
        anchor={changing ? undefined : 'chat-last'}
        after={
          t >= MOTION.card && (
            <div className="tour-in on" data-tour="video-card">
              <VideoCardView
                name="Sourdough launch"
                loading={false}
                onOpen={NOOP}
                picture={
                  <DemoShot>
                    <MotionFrame v={16} width={1280} />
                  </DemoShot>
                }
              />
            </div>
          )
        }
      >
        <DemoTodos todos={MOTION.todos} done={MOTION.todosDone} t={t} />
      </ForgeMessage>
      <YouMessage text={MOTION.change} shown={changing} />
      <ForgeMessage
        shown={changing}
        working={changing && t < MOTION.changeDone}
        since={t - MOTION.changeSent}
        reply={streamAt(MOTION.replies.changed, MOTION.changeReply, t)}
        anchor={changing ? 'chat-last' : undefined}
      >
        <DemoSteps steps={MOTION.changeSteps} done={MOTION.changeDone} t={t} />
      </ForgeMessage>
    </ChatPane>
  )

  return (
    <AppWindow project="Crumb & Co." chat={CHAT.prompt} working={working}>
      <ProjectLayout
        chat={chat}
        paneOpen={paneOpen}
        tab="motion"
        tabs={['site', 'artifacts', 'motion']}
      >
        <MotionPane t={t} picked={pointing} />
      </ProjectLayout>
    </AppWindow>
  )
}
