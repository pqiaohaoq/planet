import { useEffect, useRef, useState } from 'react'
import { X, Trash2, Calendar, Plus } from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import { Button, Badge, Select, MarkdownEditor } from '@/components/ui'
import { getPriorityColor, getStatusColor, formatDate } from '@/utils/helpers'
import { MOCK_LABELS } from '@/utils/mock'
import type { TaskPriority, TaskStatus, Label } from '@/types'
import { clsx } from 'clsx'

interface TaskDetailPanelProps {
  taskId: string
}

const PRIORITY_OPTIONS = [
  { value: 'P0' as TaskPriority, label: '紧急', color: getPriorityColor('P0') },
  { value: 'P1' as TaskPriority, label: '高', color: getPriorityColor('P1') },
  { value: 'P2' as TaskPriority, label: '中', color: getPriorityColor('P2') },
  { value: 'P3' as TaskPriority, label: '低', color: getPriorityColor('P3') },
]

const STATUS_OPTIONS = [
  { value: 'todo' as TaskStatus, label: '待办', color: getStatusColor('todo') },
  { value: 'in_progress' as TaskStatus, label: '进行中', color: getStatusColor('in_progress') },
  { value: 'done' as TaskStatus, label: '已完成', color: getStatusColor('done') },
]

export function TaskDetailPanel({ taskId }: TaskDetailPanelProps) {
  const { tasks, updateTask, deleteTask, setSelectedTaskId, addSubtask, updateSubtask, toggleSubtask, deleteSubtask } = useAppStore()
  const task = tasks.find((t) => t.id === taskId)
  const panelRef = useRef<HTMLDivElement>(null)
  const [newSubtask, setNewSubtask] = useState('')
  const [editingTitle, setEditingTitle] = useState(false)
  const titleRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedTaskId(null)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [setSelectedTaskId])

  useEffect(() => {
    if (editingTitle && titleRef.current) titleRef.current.focus()
  }, [editingTitle])

  if (!task) return null

  const handleAddSubtask = () => {
    if (!newSubtask.trim()) return
    addSubtask(task.id, newSubtask.trim())
    setNewSubtask('')
  }

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/30"
        onClick={() => setSelectedTaskId(null)}
      />
      <div
        ref={panelRef}
        className="fixed right-0 top-0 z-50 flex h-full w-[420px] flex-col border-l border-border-primary bg-bg-secondary shadow-2xl animate-in slide-in-from-right duration-200"
      >
        <div className="flex items-center justify-between border-b border-border-primary px-4 py-3">
          <div className="flex items-center gap-2">
            <Select
              value={task.status}
              options={STATUS_OPTIONS}
              onChange={(v) => updateTask(task.id, { status: v })}
              size="sm"
            />
            <Select
              value={task.priority}
              options={PRIORITY_OPTIONS}
              onChange={(v) => updateTask(task.id, { priority: v })}
              size="sm"
            />
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                deleteTask(task.id)
              }}
              className="rounded-md p-1.5 text-text-tertiary hover:bg-priority-urgent/10 hover:text-priority-urgent transition-colors cursor-pointer"
            >
              <Trash2 size={16} />
            </button>
            <button
              onClick={() => setSelectedTaskId(null)}
              className="rounded-md p-1.5 text-text-tertiary hover:bg-bg-tertiary hover:text-text-primary transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="mb-6">
            {editingTitle ? (
              <input
                ref={titleRef}
                value={task.title}
                onChange={(e) => updateTask(task.id, { title: e.target.value })}
                onBlur={() => setEditingTitle(false)}
                onKeyDown={(e) => e.key === 'Enter' && setEditingTitle(false)}
                className="w-full bg-transparent text-lg font-semibold text-text-primary focus:outline-none"
              />
            ) : (
              <h2
                onClick={() => setEditingTitle(true)}
                className="cursor-pointer rounded px-1 py-0.5 text-lg font-semibold text-text-primary hover:bg-bg-tertiary"
              >
                {task.title}
              </h2>
            )}
          </div>

          <div className="mb-6">
            <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-text-tertiary">
              描述
            </label>
            <MarkdownEditor
              value={task.description}
              onChange={(v) => updateTask(task.id, { description: v })}
              placeholder="添加描述，支持 Markdown 语法..."
            />
          </div>

          <div className="mb-6">
            <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-text-tertiary">
              标签
            </label>
            <div className="flex flex-wrap items-center gap-1.5">
              {task.labels.map((label) => (
                <span key={label.id} className="group relative">
                  <Badge color={label.color}>{label.name}</Badge>
                  <button
                    onClick={() => {
                      const updated = task.labels.filter((l) => l.id !== label.id)
                      updateTask(task.id, { labels: updated })
                    }}
                    className="absolute -right-1 -top-1 hidden h-3.5 w-3.5 items-center justify-center rounded-full bg-bg-primary text-text-tertiary group-hover:flex hover:text-priority-urgent cursor-pointer"
                  >
                    <X size={10} />
                  </button>
                </span>
              ))}
              <LabelPicker
                currentLabels={task.labels}
                onSelect={(label) => {
                  if (!task.labels.find((l) => l.id === label.id)) {
                    updateTask(task.id, { labels: [...task.labels, label] })
                  }
                }}
              />
            </div>
          </div>

          {task.dueDate ? (
            <div className="mb-6">
              <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-text-tertiary">
                截止日期
              </label>
              <div className="flex items-center gap-2">
                <Calendar size={14} className="shrink-0 text-text-tertiary" />
                <input
                  type="date"
                  value={task.dueDate}
                  onChange={(e) => updateTask(task.id, { dueDate: e.target.value || null })}
                  className="h-8 rounded-md border border-border-primary bg-bg-primary px-2 text-sm text-text-primary focus:border-accent focus:outline-none cursor-pointer"
                />
                <button
                  onClick={() => updateTask(task.id, { dueDate: null })}
                  className="rounded px-2 py-1 text-xs text-text-tertiary hover:bg-bg-tertiary hover:text-text-secondary transition-colors cursor-pointer"
                >
                  清除
                </button>
              </div>
            </div>
          ) : (
            <div className="mb-6">
              <button
                onClick={() => {
                  const today = new Date()
                  const y = today.getFullYear()
                  const m = String(today.getMonth() + 1).padStart(2, '0')
                  const d = String(today.getDate()).padStart(2, '0')
                  updateTask(task.id, { dueDate: `${y}-${m}-${d}` })
                }}
                className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-text-tertiary hover:bg-bg-tertiary hover:text-text-secondary transition-colors cursor-pointer"
              >
                <Calendar size={14} />
                添加截止日期
              </button>
            </div>
          )}

          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-text-tertiary">
              子任务
              {task.subtasks.length > 0 && (
                <span className="ml-1 text-text-tertiary">
                  ({task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length})
                </span>
              )}
            </label>

            <div className="space-y-1">
              {task.subtasks.map((subtask) => (
                <div
                  key={subtask.id}
                  className="group flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-bg-tertiary"
                >
                  <input
                    type="checkbox"
                    checked={subtask.completed}
                    onChange={() => toggleSubtask(task.id, subtask.id)}
                    className="h-3.5 w-3.5 rounded border-border-primary accent-accent cursor-pointer"
                  />
                  <span
                    className={clsx(
                      'flex-1 text-sm',
                      subtask.completed
                        ? 'text-text-tertiary line-through'
                        : 'text-text-primary'
                    )}
                  >
                    {subtask.title}
                  </span>
                  {subtask.dueDate ? (
                    <div className="flex items-center gap-1">
                      <input
                        type="date"
                        value={subtask.dueDate}
                        onChange={(e) => updateSubtask(task.id, subtask.id, { dueDate: e.target.value || null })}
                        className="h-6 rounded border border-border-primary bg-bg-primary px-1.5 text-[11px] text-text-secondary focus:border-accent focus:outline-none cursor-pointer"
                      />
                      <button
                        onClick={() => updateSubtask(task.id, subtask.id, { dueDate: null })}
                        className="rounded p-0.5 text-text-tertiary hover:text-priority-urgent transition-colors cursor-pointer"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        const today = new Date()
                        const y = today.getFullYear()
                        const m = String(today.getMonth() + 1).padStart(2, '0')
                        const d = String(today.getDate()).padStart(2, '0')
                        updateSubtask(task.id, subtask.id, { dueDate: `${y}-${m}-${d}` })
                      }}
                      className="rounded p-1 text-text-tertiary opacity-0 hover:text-text-secondary group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <Calendar size={12} />
                    </button>
                  )}
                  <button
                    onClick={() => deleteSubtask(task.id, subtask.id)}
                    className="rounded p-0.5 text-text-tertiary opacity-0 hover:text-priority-urgent group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-2 flex gap-2">
              <input
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddSubtask()}
                placeholder="添加子任务..."
                className="flex-1 rounded-md border border-border-primary bg-bg-primary px-2 py-1.5 text-sm text-text-primary placeholder:text-text-tertiary focus:border-accent focus:outline-none"
              />
              {newSubtask.trim() && (
                <Button size="sm" variant="primary" onClick={handleAddSubtask}>
                  添加
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-border-primary px-4 py-2">
          <div className="flex items-center justify-between text-xs text-text-tertiary">
            <span>创建于 {formatDate(task.createdAt)}</span>
            <span>更新于 {formatDate(task.updatedAt)}</span>
          </div>
        </div>
      </div>
    </>
  )
}

interface LabelPickerProps {
  currentLabels: Label[]
  onSelect: (label: Label) => void
}

const LABEL_COLORS = ['#8B5CF6', '#3B82F6', '#EF4444', '#F59E0B', '#22C55E', '#EC4899', '#14B8A6', '#F97316']

function LabelPicker({ currentLabels, onSelect }: LabelPickerProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const available = MOCK_LABELS.filter((l) => !currentLabels.find((c) => c.id === l.id))
  const filtered = query
    ? available.filter((l) => l.name.toLowerCase().includes(query.toLowerCase()))
    : available
  const exactMatch = MOCK_LABELS.find((l) => l.name.toLowerCase() === query.toLowerCase())
  const canCreate = query.trim() && !exactMatch && !currentLabels.find((c) => c.name.toLowerCase() === query.toLowerCase())

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
        setQuery('')
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (open && inputRef.current) inputRef.current.focus()
  }, [open])

  const handleCreate = () => {
    const name = query.trim()
    if (!name) return
    const color = LABEL_COLORS[Math.floor(Math.random() * LABEL_COLORS.length)]
    const label: Label = { id: `l_${Date.now()}`, name, color }
    onSelect(label)
    setOpen(false)
    setQuery('')
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex h-[22px] items-center gap-1 rounded-full border border-dashed border-border-primary px-2 text-xs text-text-tertiary hover:border-border-secondary hover:text-text-secondary transition-colors cursor-pointer"
      >
        <Plus size={10} />
        添加
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 w-[180px] rounded-lg border border-border-primary bg-bg-secondary shadow-xl">
          <div className="border-b border-border-primary px-2 py-1.5">
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && canCreate) handleCreate()
              }}
              placeholder="搜索或创建标签..."
              className="w-full bg-transparent text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none"
            />
          </div>
          <div className="max-h-40 overflow-y-auto py-1">
            {filtered.map((label) => (
              <button
                key={label.id}
                onClick={() => {
                  onSelect(label)
                  setOpen(false)
                  setQuery('')
                }}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-sm text-text-primary hover:bg-bg-tertiary transition-colors cursor-pointer"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: label.color }}
                />
                {label.name}
              </button>
            ))}
            {canCreate && (
              <button
                onClick={handleCreate}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-sm text-accent hover:bg-bg-tertiary transition-colors cursor-pointer"
              >
                <Plus size={12} />
                创建「{query.trim()}」
              </button>
            )}
            {filtered.length === 0 && !canCreate && (
              <div className="px-3 py-2 text-xs text-text-tertiary">无匹配标签</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
