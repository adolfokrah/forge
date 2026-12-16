import './assets/app.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import App from './App'
import { queryClient } from './lib/query'
import { TourRecorder } from './features/tour/TourRecorder'
import { recordRoute } from './features/tour/lib/record-route'

// A tour clip on its own, for the website's recordings; otherwise the app.
const recording = recordRoute(window.location.hash)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      {recording ? <TourRecorder route={recording} /> : <App />}
    </QueryClientProvider>
  </StrictMode>
)
