import { lazy, Suspense } from 'react'
import { useWhenNear } from '../../hooks/useWhenNear'
import { AppMockPlaceholder } from './AppMockPlaceholder'

const AppMock = lazy(() => import('./AppMock').then((m) => ({ default: m.AppMock })))

/**
 * The hero's Forge window, loaded once the page has finished loading and the window is
 * near the screen, so its code and photos never hold up the headline.
 */
export function AppMockLazy(): React.JSX.Element {
  const near = useWhenNear<HTMLDivElement>()
  if (!near.ready)
    return (
      <div ref={near.ref}>
        <AppMockPlaceholder />
      </div>
    )
  return (
    <Suspense fallback={<AppMockPlaceholder />}>
      <AppMock />
    </Suspense>
  )
}
