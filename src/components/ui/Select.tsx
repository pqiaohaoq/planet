import { clsx } from 'clsx'
import { ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface SelectOption<T> {
  value: T
  label: string
  color?: string
}

interface SelectProps<T> {
  value: T
  options: SelectOption<T>[]
  onChange: (value: T) => void
  className?: string
  size?: 'sm' | 'md'
}

export function Select<T extends string>({
  value,
  options,
  onChange,
  className,
  size = 'md',
}: SelectProps<T>) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const selected = options.find((o) => o.value === value)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div ref={ref} className={clsx('relative', className)}>
      <button
        onClick={() => setOpen(!open)}
        className={clsx(
          'inline-flex items-center gap-1.5 rounded-md border border-border-primary bg-bg-tertiary font-medium transition-colors cursor-pointer',
          'hover:bg-bg-hover',
          size === 'sm' ? 'h-7 px-2 text-xs' : 'h-9 px-3 text-sm'
        )}
      >
        {selected?.color && (
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: selected.color }}
          />
        )}
        <span className="text-text-primary">{selected?.label ?? value}</span>
        <ChevronDown size={14} className="text-text-tertiary" />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 min-w-[140px] rounded-lg border border-border-primary bg-bg-secondary py-1 shadow-xl">
          {options.map((option) => (
            <button
              key={option.value}
              onClick={() => {
                onChange(option.value)
                setOpen(false)
              }}
              className={clsx(
                'flex w-full items-center gap-2 px-3 py-1.5 text-sm transition-colors cursor-pointer',
                'hover:bg-bg-tertiary',
                value === option.value
                  ? 'text-accent'
                  : 'text-text-primary'
              )}
            >
              {option.color && (
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: option.color }}
                />
              )}
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
