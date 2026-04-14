import { useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { clsx } from 'clsx'
import { ChevronRight } from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import { getPriorityColor, formatDate } from '@/utils/helpers'
import { Badge } from '@/components/ui/Badge'
import type { Task } from '@/types'

interface TaskCardProps {
  task: Task
}

export function TaskCard({ task }: TaskCardProps) {
  const { setSelectedTaskId } = useAppStore()
  const [expanded, setExpanded] = useState(false)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: { status: task.status },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const totalSubtasks = task.subtasks.length

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => setSelectedTaskId(task.id)}
      className={clsx(
        'cursor-pointer rounded-lg border border-border-primary bg-bg-secondary p-3 transition-all',
        'hover:border-border-secondary hover:bg-bg-tertiary',
        'active:cursor-grabbing',
        isDragging && 'opacity-50 shadow-xl ring-2 ring-accent/30'
      )}
    >
      <div className="mb-2 flex items-start gap-2">
        {totalSubtasks > 0 ? (
          <button
            onClick={(e) => {
              e.stopPropagation()
              setExpanded(!expanded)
            }}
            className={clsx(
              'mt-0.5 shrink-0 rounded p-0.5 text-text-tertiary hover:bg-bg-hover hover:text-text-secondary transition-all cursor-pointer',
              expanded && 'rotate-90'
            )}
          >
            <ChevronRight size={14} />
          </button>
        ) : (
          <span className="mt-0.5 w-[22px] shrink-0" />
        )}
        <span
          className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: getPriorityColor(task.priority) }}
        />
        <span className="text-sm text-text-primary leading-snug">{task.title}</span>
      </div>

      {(task.labels.length > 0 || totalSubtasks > 0 || task.dueDate) && (
        <div className="flex flex-wrap items-center gap-1.5 pl-7">
          {task.labels.map((label) => (
            <Badge key={label.id} color={label.color}>
              {label.name}
            </Badge>
          ))}
          {totalSubtasks > 0 && (
            <span className="text-xs text-text-tertiary">
              {task.subtasks.filter((s) => s.completed).length}/{totalSubtasks}
            </span>
          )}
          {task.dueDate && (
            <span className="text-xs text-text-tertiary">
              {formatDate(task.dueDate)}
            </span>
          )}
        </div>
      )}

      {expanded && totalSubtasks > 0 && (
        <div
          className="mt-2 space-y-0.5 pl-7"
          onClick={(e) => e.stopPropagation()}
        >
          {task.subtasks.map((st) => (
            <div key={st.id} className="flex items-center gap-2 py-0.5">
              <input
                type="checkbox"
                checked={st.completed}
                onChange={() => useAppStore.getState().toggleSubtask(task.id, st.id)}
                className="h-3 w-3 rounded border-border-primary accent-accent cursor-pointer"
              />
              <span className={clsx(
                'flex-1 text-xs',
                st.completed ? 'text-text-tertiary line-through' : 'text-text-secondary'
              )}>
                {st.title}
              </span>
              {st.dueDate && (
                <span className="text-[11px] text-text-tertiary">
                  {formatDate(st.dueDate)}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
