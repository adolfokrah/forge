import { Item, ItemContent, ItemTitle } from '@renderer/components/ui/item'
import { NAME, ROW } from '../lib/classes'
import { StateDot } from './StateDot'

/** A placeholder Setup row while Forge is still checking. */
export function CheckingRow({ label }: { label: string }): React.JSX.Element {
  return (
    <Item className={ROW}>
      <StateDot state="busy" />
      <ItemContent>
        <ItemTitle className={NAME}>{label}</ItemTitle>
      </ItemContent>
    </Item>
  )
}
