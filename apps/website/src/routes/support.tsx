import { createFileRoute } from '@tanstack/react-router'
import { DocPage } from '../components/DocPage'
import { SECTIONS } from '../content/support'

export const Route = createFileRoute('/support')({
  head: () => ({
    meta: [
      { title: 'Support · Forge' },
      {
        name: 'description',
        content: 'Where to get help with Forge: bug reports, questions, installing and updating.'
      }
    ]
  }),
  component: Support
})

function Support() {
  return <DocPage title="Support" lede="Where to get help with Forge." sections={SECTIONS} />
}
