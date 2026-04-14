import type { ButtonHTMLAttributes } from 'react'
import { clsx } from 'clsx'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
}

export function Button({
  variant = 'secondary',
  size = 'md',
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-colors cursor-pointer',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        {
          'bg-accent text-white hover:bg-accent-hover': variant === 'primary',
          'bg-bg-tertiary text-text-primary hover:bg-bg-hover border border-border-primary': variant === 'secondary',
          'bg-transparent text-text-secondary hover:bg-bg-tertiary hover:text-text-primary': variant === 'ghost',
          'bg-priority-urgent/10 text-priority-urgent hover:bg-priority-urgent/20': variant === 'danger',
        },
        {
          'h-7 px-2.5 text-xs': size === 'sm',
          'h-9 px-3.5 text-sm': size === 'md',
          'h-11 px-5 text-base': size === 'lg',
        },
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
