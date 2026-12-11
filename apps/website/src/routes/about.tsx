import { createFileRoute } from '@tanstack/react-router'
import { AboutFacts } from '../components/about/AboutFacts'
import { AboutOpening } from '../components/about/AboutOpening'
import { AboutStory } from '../components/about/AboutStory'
import { ClosingPanel } from '../components/site/ClosingPanel'
import { SiteFooter } from '../components/site/SiteFooter'
import { SiteNav } from '../components/site/SiteNav'
import { useReveal } from '../hooks/useReveal'

export const Route = createFileRoute('/about')({
  head: () => ({
    meta: [
      { title: 'About · Forge' },
      {
        name: 'description',
        content:
          'Why Forge exists: a free, open-source app that closes the gap between the idea for a website and its first version.'
      }
    ]
  }),
  component: About
})

function About() {
  useReveal()
  return (
    <>
      <SiteNav current="/about" />
      <main className="px-5 sm:px-8">
        <div className="mx-auto max-w-6xl">
          {/* Centred opening */}
          <AboutOpening />

          {/* Photo beside the story */}
          <AboutStory />

          {/* Three facts */}
          <AboutFacts />

          <div data-reveal>
            <ClosingPanel />
          </div>
        </div>
      </main>
      <div className="mt-24">
        <SiteFooter />
      </div>
    </>
  )
}
