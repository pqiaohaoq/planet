import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { clsx } from 'clsx'
import { useAppStore } from '@/stores/appStore'
import { getPriorityColor, formatDate } from '@/utils/helpers'
import { Badge } from '@/components/ui/Badge'
import type { Task } from '@/types'

interface TaskCardProps {
  task: Task
}

export function TaskCard({ task }: TaskCardProps) {
  const { setSelectedTaskId } = useAppStore()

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

  const completedSubtasks = task.subtasks.filter((s) => s.completed).length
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
        <span
          className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: getPriorityColor(task.priority) }}
        />
        <span className="text-sm text-text-primary leading-snug">{task.title}</span>
      </div>

      {(task.labels.length > 0 || totalSubtasks > 0 || task.dueDate) && (
        <div className="flex flex-wrap items-center gap-1.5 pl-4">
          {task.labels.map((label) => (
            <Badge key={label.id} color={label.color}>
              {label.name}
            </Badge>
          ))}
          {totalSubtasks > 0 && (
            <span className="text-xs text-text-tertiary">
              {completedSubtasks}/{totalSubtasks}
            </span>
          )}
          {task.dueDate && (
            <span className="text-xs text-text-tertiary">
              {formatDate(task.dueDate)}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
