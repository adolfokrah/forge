import { createFileRoute } from '@tanstack/react-router'

// An API route: GET /api/health. Add more files in src/routes/api/ for more endpoints.
export const Route = createFileRoute('/api/health')({
  server: {
    handlers: {
      GET: () => Response.json({ ok: true })
    }
  }
})
