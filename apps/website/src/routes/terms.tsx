import { createFileRoute } from '@tanstack/react-router'
import { DocPage } from '../components/DocPage'
import { SECTIONS } from '../content/terms'

export const Route = createFileRoute('/terms')({
  head: () => ({
    meta: [
      { title: 'Terms of service · Forge' },
      {
        name: 'description',
        content: 'The terms for the Forge app, the website and Forge hosting.'
      }
    ]
  }),
  component: Terms
})

function Terms() {
  return (
    <DocPage
      title="Terms of service"
      lede="The terms for the Forge app, the website and Forge hosting. Last updated 15 December 2026."
      sections={SECTIONS}
    />
  )
}
