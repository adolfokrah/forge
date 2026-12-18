import { PageCard } from '@renderer/components/layout/PageCard'
import logo from '@renderer/assets/logo.png'
import { CreateKindPicker } from '@renderer/features/home/components/CreateKindPicker'
import { NOOP } from '../../lib/noop'
import { HomePromptDemo } from './HomePromptDemo'
import { RecentList } from './RecentList'

/** Home, as the app shows it: "Good to see you", what to create, the prompt being typed, recent projects. */
export function HomeScreen({
  text,
  focused,
  kind = 'web'
}: {
  text: string
  focused: boolean
  /** What to create, as chosen above the box: a website, or a design. */
  kind?: 'web' | 'design'
}): React.JSX.Element {
  return (
    <PageCard>
      <main className="relative flex min-h-0 flex-1 flex-col items-center justify-center px-12 pb-10 text-[14px] text-paper">
        <div className="absolute inset-x-0 top-0 flex h-[42px] items-center justify-end px-[14px] text-[13px] text-text-faint">
          <span>Opus 5.5 · your Claude plan</span>
        </div>
        <img src={logo} alt="" width={56} height={56} className="mb-[22px] size-14 shrink-0" />
        <h1 className="mb-6 max-w-[440px] text-center text-[30px] leading-[1.15] font-normal tracking-[-0.03em]">
          Good to see you, <span className="text-text-dim">what do you want to build today?</span>
        </h1>
        <div className="flex w-full max-w-[640px] flex-col items-start">
          <CreateKindPicker kind={kind} onPick={NOOP} />
          <HomePromptDemo text={text} focused={focused} />
        </div>
        <RecentList />
      </main>
    </PageCard>
  )
}
