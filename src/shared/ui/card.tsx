import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'

import { cn } from '@/shared/lib/cn'

const cardVariants = cva(
  'rounded-[var(--radius-xl)] border backdrop-blur transition-colors duration-150',
  {
    variants: {
      variant: {
        default: 'border-[color:var(--border-soft)] bg-[color:var(--surface)] shadow-[0_8px_24px_rgba(18,40,35,0.05)]',
        elevated:
          'border-[color:rgba(18,40,35,0.08)] bg-[color:var(--surface-strong)] shadow-[0_14px_38px_rgba(18,40,35,0.07)]',
        subtle:
          'border-[color:var(--border-soft)] bg-[color:var(--surface-muted)] shadow-[0_6px_18px_rgba(18,40,35,0.04)]',
        inverse:
          'border-[rgba(255,255,255,0.08)] bg-[color:var(--surface-inverse)] text-[color:var(--text-inverse)] shadow-[0_16px_36px_rgba(10,18,16,0.22)]',
      },
      interactive: {
        true: 'hover:border-[color:rgba(18,40,35,0.12)] hover:bg-white',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

type CardProps = HTMLAttributes<HTMLDivElement> & VariantProps<typeof cardVariants>

export function Card({ className, variant, interactive, ...props }: CardProps) {
  return <div className={cn(cardVariants({ variant, interactive }), className)} {...props} />
}
