import type { InputHTMLAttributes } from 'react'
import { clsx } from 'clsx'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export function Input({ label, error, className, id, ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm text-text-secondary">
          {label}
        </label>
      )}
      <input
        id={id}
        className={clsx(
          'h-9 w-full rounded-md border bg-bg-secondary px-3 text-sm text-text-primary',
          'placeholder:text-text-tertiary',
          'focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent',
          'transition-colors',
          error ? 'border-priority-urgent' : 'border-border-primary',
          className
        )}
        {...props}
      />
      {error && <span className="text-xs text-priority-urgent">{error}</span>}
    </div>
  )
}
