import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@renderer/lib/cn'

// Classes come from workbench.css (.btn, .icon-btn), so buttons match the prototype exactly.
const button = cva('btn', {
  variants: {
    variant: { primary: '', secondary: 'secondary', ghost: 'ghost' },
    size: { md: '', lg: 'lg' }
  },
  defaultVariants: { variant: 'primary', size: 'md' }
})

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof button>

export function Button({ variant, size, className, ...props }: ButtonProps): React.JSX.Element {
  return <button type="button" className={cn(button({ variant, size }), className)} {...props} />
}

export function IconButton({
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>): React.JSX.Element {
  return <button type="button" className={cn('icon-btn', className)} {...props} />
}
