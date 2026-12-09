import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  return (
    <main className="grid min-h-screen place-items-center bg-white text-neutral-400">
      <p className="text-sm">Your site will appear here.</p>
    </main>
  )
}
