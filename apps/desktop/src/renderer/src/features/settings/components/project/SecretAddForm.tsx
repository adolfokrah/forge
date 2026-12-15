import type { EnvVar } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { Input } from '@renderer/components/ui/input'
import { FIELD_INPUT } from '../../lib/classes'
import { useSecretAddForm } from '../../hooks/useSecretAddForm'

/** Adds a secret: its NAME and value, saved straight away. */
export function SecretAddForm({
  vars,
  put
}: {
  vars: EnvVar[]
  put: (key: string, value: string) => Promise<boolean>
}): React.JSX.Element {
  const { name, setName, value, setValue, error, canAdd, submit } = useSecretAddForm(vars, put)
  return (
    <form className="mt-[10px]" onSubmit={(e) => void submit(e)}>
      <div className="flex gap-2">
        <Input
          aria-label="Name"
          placeholder="NAME"
          className={`${FIELD_INPUT} flex-1 font-mono text-[11.5px] md:text-[11.5px]`}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Input
          aria-label="Value"
          placeholder="Value"
          type="password"
          autoComplete="off"
          className={`${FIELD_INPUT} flex-[1.6] font-mono text-[11.5px] md:text-[11.5px]`}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <Button type="submit" className="h-[34px] px-[14px]" disabled={!canAdd}>
          Add
        </Button>
      </div>
      {error && <p className="mt-2 text-[12px] text-destructive">{error}</p>}
    </form>
  )
}
