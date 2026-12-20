import { ArrowLeft, ArrowRight } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { useNav } from '@renderer/stores/navigation'
import { useNavCan } from '../hooks/useNavHistory'
import { TOP_BUTTON } from '@renderer/features/sidebar/lib/classes'

/** Back and Forward through the screens visited (Home, a project, Settings…), like a browser. */
export function NavButtons(): React.JSX.Element {
  const can = useNavCan()
  const go = useNav((s) => s.go)
  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        title="Back"
        aria-label="Back"
        disabled={!can.back}
        className={TOP_BUTTON}
        onClick={() => go(-1)}
      >
        <ArrowLeft />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        title="Forward"
        aria-label="Forward"
        disabled={!can.forward}
        className={TOP_BUTTON}
        onClick={() => go(1)}
      >
        <ArrowRight />
      </Button>
    </>
  )
}
