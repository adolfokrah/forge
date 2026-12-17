import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { HARNESS_INFOS } from '@shared/fixtures/harness-infos'

const client = new QueryClient()
client.setQueryData(['harnesses'], HARNESS_INFOS)

/** For tests: the harnesses' info already loaded, as if the main process sent it. */
export function WithHarnesses({ children }: { children: React.ReactNode }): React.JSX.Element {
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}
