import logo from '@renderer/assets/logo.png'
import { OpenFromGitHub } from '@renderer/features/github/OpenFromGitHub'
import { LimitNotice } from '@renderer/features/chat/LimitNotice'
import { cn } from '@renderer/lib/cn'
import { useHomeView } from './hooks/useHomeView'
import { useNewProject } from './hooks/useNewProject'
import { useOpenProject } from './hooks/useOpenProject'
import { HomePromptBox } from './components/HomePromptBox'
import { StarterCards } from './components/StarterCards'
import { StarterChips } from './components/StarterChips'
import { CreateKindPicker } from './components/CreateKindPicker'
import { cardsFor, startersFor } from './lib/create-kinds'

/** Home: "Good to see you", what to create, the prompt box and starters. Projects are in the sidebar. */
export function HomeView(): React.JSX.Element {
  const { firstRun, plan } = useHomeView()
  const box = useNewProject()
  const { githubOpen, openFromGitHub, closeGitHub } = useOpenProject()

  return (
    <main
      className={cn(
        'relative flex min-h-0 flex-1 flex-col items-center overflow-y-auto bg-ink px-12 pb-10 text-[14px] text-paper',
        'justify-center'
      )}
    >
      {githubOpen && (
        <OpenFromGitHub
          onClose={closeGitHub}
          onPick={(repo) => {
            box.pickGithub(repo)
            closeGitHub()
          }}
        />
      )}
      <div className="app-drag absolute inset-x-0 top-0 flex h-[42px] items-center justify-end px-[14px] text-[13px] text-text-faint">
        <span>{plan}</span>
      </div>
      <img src={logo} alt="Forge" width={56} height={56} className="mb-[22px] size-14 shrink-0" />
      <h1 className="mb-7 max-w-[480px] text-center text-[44px] leading-[1.05] font-normal tracking-[-0.04em]">
        Good to see you, <span className="text-text-dim">what do you want to build today?</span>
      </h1>
      {/* What to create, docked on top of the prompt box. */}
      <div className="flex w-full max-w-[640px] flex-col items-start">
        <CreateKindPicker kind={box.kind} onPick={box.setKind} />
        <HomePromptBox box={box} pickGithub={openFromGitHub} />
      </div>
      {firstRun ? (
        <StarterCards cards={cardsFor(box.kind)} onPick={box.setPrompt} />
      ) : (
        <StarterChips starters={startersFor(box.kind)} onPick={box.setPrompt} />
      )}
      <div className="flex w-full max-w-[640px] flex-col gap-2 empty:hidden">
        <LimitNotice model={box.model} />
        {box.error && <span className="mt-3 text-[13px] text-destructive">{box.error}</span>}
      </div>
    </main>
  )
}
