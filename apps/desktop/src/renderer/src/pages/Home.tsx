import { OpenFromGitHub } from '@renderer/features/github/OpenFromGitHub'
import { LimitNotice } from '@renderer/features/chat/LimitNotice'
import { useNewProject } from './hooks/useNewProject'
import { useOpenProject } from './hooks/useOpenProject'
import { HomePromptBox } from './components/HomePromptBox'
import { StarterChips } from './components/StarterChips'
import { RecentProjects } from './components/RecentProjects'

/** Home: describe what to build, optionally starting from a folder or repository. */
export function Home(): React.JSX.Element {
  const {
    prompt,
    setPrompt,
    att,
    model,
    busy,
    blocked,
    error,
    source,
    pickFolder,
    pickGithub,
    clearSource,
    start
  } = useNewProject()
  const { openProject, githubOpen, openFromGitHub, closeGitHub } = useOpenProject()

  return (
    <div className="center-page" style={{ paddingTop: 72 }}>
      {githubOpen && (
        <OpenFromGitHub
          onClose={closeGitHub}
          onPick={(repo) => {
            pickGithub(repo)
            closeGitHub()
          }}
        />
      )}
      <div className="home">
        <div>
          <h1 className="h1">What do you want to build?</h1>
          <p className="lede">
            Describe it in your own words. Forge builds it and you watch it come together.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <HomePromptBox
            prompt={prompt}
            setPrompt={setPrompt}
            att={att}
            model={model}
            busy={busy}
            blocked={blocked}
            source={source}
            pickFolder={() => void pickFolder()}
            pickGithub={openFromGitHub}
            clearSource={clearSource}
            start={start}
          />
          <StarterChips onPick={setPrompt} />
          <LimitNotice model={model} />
          {error && <span className="home-error">{error}</span>}
        </div>

        <div>
          <RecentProjects openProject={openProject} />
        </div>
      </div>
    </div>
  )
}
