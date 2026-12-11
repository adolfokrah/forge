import { createFileRoute } from '@tanstack/react-router'
import { DocPage } from '../components/DocPage'
import { SECTIONS } from '../content/privacy'

export const Route = createFileRoute('/privacy')({
  head: () => ({
    meta: [
      { title: 'Privacy · Forge' },
      {
        name: 'description',
        content: 'What Forge and Forge hosting send and keep, and how to turn it off.'
      }
    ]
  }),
  component: Privacy
})

function Privacy() {
  return (
    <DocPage
      title="Privacy"
      lede="What Forge and Forge hosting send and keep."
      sections={SECTIONS}
    />
  )
}
