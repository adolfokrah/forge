import { Alert, AlertDescription } from '@renderer/components/ui/alert'
import { cn } from '@renderer/lib/cn'

/** A problem reading the site's Neon data, said in a small red box. */
export function ErrorNote({
  message,
  className
}: {
  message: string
  className?: string
}): React.JSX.Element {
  return (
    <Alert
      variant="destructive"
      className={cn('w-auto rounded-[8px] border-line px-3 py-2 text-[12.5px]', className)}
    >
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}
