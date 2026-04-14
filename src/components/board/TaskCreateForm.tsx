import { useState, useRef, useEffect } from 'react'

interface TaskCreateFormProps {
  onSubmit: (title: string) => void
  onCancel: () => void
}

export function TaskCreateForm({ onSubmit, onCancel }: TaskCreateFormProps) {
  const [title, setTitle] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && title.trim()) {
      onSubmit(title.trim())
      setTitle('')
    }
    if (e.key === 'Escape') {
      onCancel()
    }
  }

  return (
    <div className="rounded-lg border border-accent/30 bg-bg-secondary p-2">
      <input
        ref={inputRef}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          if (!title.trim()) onCancel()
        }}
        placeholder="输入任务名称..."
        className="w-full bg-transparent text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none"
      />
    </div>
  )
}
