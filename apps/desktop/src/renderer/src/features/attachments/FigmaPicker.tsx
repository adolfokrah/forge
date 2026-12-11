import { useFigmaPath } from './hooks/useFigmaPath'
import { FigmaScreenPicker } from './components/FigmaScreenPicker'

/** Pick which screens of a .fig file to build. Opened by choosing or dropping a .fig. */
export function FigmaPicker({ scope }: { scope: string }): React.JSX.Element | null {
  const { path } = useFigmaPath(scope)
  return path ? <FigmaScreenPicker key={path} scope={scope} path={path} /> : null
}
