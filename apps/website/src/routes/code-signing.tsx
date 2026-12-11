import { createFileRoute } from '@tanstack/react-router'
import { DocPage } from '../components/DocPage'
import { SECTIONS } from '../content/code-signing'

export const Route = createFileRoute('/code-signing')({
  head: () => ({
    meta: [
      { title: 'Code signing policy · Forge' },
      {
        name: 'description',
        content: 'How Forge’s installers are built and signed, and who approves each release.'
      }
    ]
  }),
  component: CodeSigning
})

function CodeSigning() {
  return (
    <DocPage
      title="Code signing"
      lede="How Forge’s installers are built and signed."
      sections={SECTIONS}
    />
  )
}
