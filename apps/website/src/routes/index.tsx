import { createFileRoute } from '@tanstack/react-router'
import { Faq } from '../components/home/Faq'
import { Features } from '../components/home/Features'
import { FinalCta } from '../components/home/FinalCta'
import { Gallery } from '../components/home/Gallery'
import { Hero } from '../components/home/Hero'
import { Pricing } from '../components/home/Pricing'
import { Showcase } from '../components/home/Showcase'
import { Statement } from '../components/home/Statement'
import { SiteFooter } from '../components/site/SiteFooter'
import { SiteNav } from '../components/site/SiteNav'
import { useReveal } from '../hooks/useReveal'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  useReveal()
  return (
    <>
      <SiteNav />
      <main>
        <Hero />
        <Showcase />
        <Features />
        <Statement />
        <Gallery />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  )
}
