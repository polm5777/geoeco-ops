import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from '@radix-ui/react-slot'
import type { ButtonHTMLAttributes } from 'react'

import { cn } from '@/shared/lib/cn'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-md)] border text-sm font-semibold transition-all duration-200 focus-visible:outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      variant: {
        primary:
          'border-transparent bg-[linear-gradient(135deg,var(--accent-600),var(--accent-400))] px-4 py-2.5 text-white shadow-[0_18px_40px_rgba(15,124,114,0.24)] hover:-translate-y-0.5 hover:shadow-[0_24px_48px_rgba(15,124,114,0.28)] active:translate-y-0',
        secondary:
          'border-[color:var(--border-soft)] bg-[color:var(--surface-strong)] px-4 py-2.5 text-[color:var(--text-secondary)] shadow-[var(--shadow-soft)] hover:-translate-y-0.5 hover:bg-[color:var(--surface-muted)]',
        ghost:
          'border-transparent px-3 py-2 text-[color:var(--text-secondary)] hover:bg-white/70 hover:text-[color:var(--text-primary)]',
        danger:
          'border-transparent bg-[linear-gradient(135deg,#c35b5b,#b84747)] px-4 py-2.5 text-white shadow-[0_18px_32px_rgba(184,71,71,0.2)] hover:-translate-y-0.5',
      },
      size: {
        default: '',
        sm: 'min-h-9 rounded-[var(--radius-sm)] px-3 py-2 text-xs',
        lg: 'min-h-12 px-5 py-3 text-sm',
        icon: 'h-11 w-11 rounded-[var(--radius-md)] p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  },
)

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }

export function Button({ className, variant, size, asChild, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button'

  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />
}
