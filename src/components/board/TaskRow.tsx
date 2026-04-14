import { useState } from 'react'
import { clsx } from 'clsx'
import { ChevronRight } from 'lucide-react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useAppStore } from '@/stores/appStore'
import { getPriorityColor, formatDate } from '@/utils/helpers'
import { Badge } from '@/components/ui/Badge'
import type { Task } from '@/types'

interface TaskRowProps {
  task: Task
  showBorder: boolean
}

export function TaskRow({ task, showBorder }: TaskRowProps) {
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
    <div className={showBorder ? 'border-b border-border-primary' : ''}>
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        onClick={() => setSelectedTaskId(task.id)}
        className={clsx(
          'flex cursor-pointer items-center gap-2 px-3 py-2.5 transition-colors hover:bg-bg-tertiary',
          'active:cursor-grabbing',
          isDragging && 'opacity-50 bg-bg-tertiary ring-2 ring-accent/30'
        )}
      >
        {totalSubtasks > 0 ? (
          <button
            onClick={(e) => {
              e.stopPropagation()
              setExpanded(!expanded)
            }}
            className={clsx(
              'shrink-0 rounded p-0.5 text-text-tertiary hover:text-text-secondary transition-all cursor-pointer',
              expanded && 'rotate-90'
            )}
          >
            <ChevronRight size={14} />
          </button>
        ) : (
          <span className="w-[22px] shrink-0" />
        )}

        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: getPriorityColor(task.priority) }}
          />
          <span className="text-xs text-text-tertiary">{task.priority}</span>
        </div>

        <span className="flex-1 truncate text-sm text-text-primary">{task.title}</span>

        <div className="flex shrink-0 items-center gap-2">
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
      </div>

      {expanded && totalSubtasks > 0 && (
        <div
          className="bg-bg-primary/50 px-3 pb-2 pl-[68px]"
          onClick={(e) => e.stopPropagation()}
        >
          {task.subtasks.map((st) => (
            <div key={st.id} className="flex items-center gap-2 py-1">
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
