import { useState, useRef, useEffect } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Eye, Edit3 } from 'lucide-react'
import { clsx } from 'clsx'

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  minRows?: number
}

export function MarkdownEditor({ value, onChange, placeholder = '支持 Markdown 语法...', minRows = 6 }: MarkdownEditorProps) {
  const [mode, setMode] = useState<'edit' | 'preview'>(value ? 'preview' : 'edit')
  const [internalValue, setInternalValue] = useState(value)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    setInternalValue(value)
  }, [value])

  useEffect(() => {
    if (mode === 'edit' && textareaRef.current) {
      textareaRef.current.focus()
      const len = textareaRef.current.value.length
      textareaRef.current.setSelectionRange(len, len)
    }
  }, [mode])

  const handleBlur = () => {
    onChange(internalValue)
  }

  const hasContent = value.trim().length > 0

  return (
    <div className="rounded-lg border border-border-primary overflow-hidden">
      {hasContent && (
        <div className="flex items-center gap-0.5 border-b border-border-primary bg-bg-tertiary/50 px-1 py-0.5">
          <button
            onClick={() => setMode('edit')}
            className={clsx(
              'flex items-center gap-1 rounded px-2 py-1 text-xs font-medium transition-colors cursor-pointer',
              mode === 'edit'
                ? 'bg-bg-secondary text-text-primary shadow-sm'
                : 'text-text-tertiary hover:text-text-secondary'
            )}
          >
            <Edit3 size={12} />
            编辑
          </button>
          <button
            onClick={() => {
              onChange(internalValue)
              setMode('preview')
            }}
            className={clsx(
              'flex items-center gap-1 rounded px-2 py-1 text-xs font-medium transition-colors cursor-pointer',
              mode === 'preview'
                ? 'bg-bg-secondary text-text-primary shadow-sm'
                : 'text-text-tertiary hover:text-text-secondary'
            )}
          >
            <Eye size={12} />
            预览
          </button>
        </div>
      )}

      {mode === 'edit' || !hasContent ? (
        <div className="relative">
          <textarea
            ref={textareaRef}
            value={internalValue}
            onChange={(e) => setInternalValue(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={(e) => {
              if (e.key === 'Tab') {
                e.preventDefault()
                const start = e.currentTarget.selectionStart
                const end = e.currentTarget.selectionEnd
                const newVal = internalValue.substring(0, start) + '  ' + internalValue.substring(end)
                setInternalValue(newVal)
                setTimeout(() => {
                  if (textareaRef.current) {
                    textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 2
                  }
                }, 0)
              }
            }}
            placeholder={placeholder}
            rows={minRows}
            className="w-full resize-y bg-bg-primary p-3 text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none font-mono leading-relaxed"
          />
          {!hasContent && (
            <div className="pointer-events-none absolute right-3 bottom-3 text-[10px] text-text-tertiary/50">
              Markdown
            </div>
          )}
        </div>
      ) : (
        <div
          onClick={() => setMode('edit')}
          className="cursor-pointer p-3 hover:bg-bg-tertiary/30 transition-colors"
        >
          <div className="prose prose-sm prose-invert max-w-none markdown-body">
            <Markdown remarkPlugins={[remarkGfm]}>{value}</Markdown>
          </div>
        </div>
      )}
    </div>
  )
}
