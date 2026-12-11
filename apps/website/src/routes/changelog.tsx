import { createFileRoute } from '@tanstack/react-router'
import { BackHeader } from '../components/site/BackHeader'
import { ReleaseEntry } from '../components/changelog/ReleaseEntry'
import { RELEASES } from '../content/changelog'

export const Route = createFileRoute('/changelog')({
  head: () => ({
    meta: [
      { title: 'Changelog · Forge' },
      { name: 'description', content: 'What’s new in each version of Forge.' }
    ]
  }),
  component: Changelog
})

function Changelog() {
  return (
    <>
      <BackHeader />

      <main className="px-5 pt-20 pb-36 sm:px-8 sm:pt-28">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-5xl leading-[1.02] font-light tracking-[-0.04em] sm:text-7xl">
            Changelog
          </h1>
          <p className="mt-5 max-w-[48ch] text-lg text-muted text-pretty">
            New features, improvements and fixes in each version of Forge. Forge updates itself, so
            you’re always on the latest.
          </p>

          <ol className="mt-20 space-y-20 sm:mt-28 sm:space-y-28">
            {RELEASES.map((r) => (
              <ReleaseEntry key={r.version} r={r} />
            ))}
          </ol>
        </div>
      </main>
    </>
  )
}
