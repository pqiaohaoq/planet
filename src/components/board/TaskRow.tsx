import { clsx } from 'clsx'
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
        'flex cursor-pointer items-center gap-3 px-3 py-2.5 transition-colors hover:bg-bg-tertiary',
        'active:cursor-grabbing',
        showBorder && 'border-b border-border-primary',
        isDragging && 'opacity-50 bg-bg-tertiary ring-2 ring-accent/30'
      )}
    >
      <div className="flex items-center gap-1.5 w-12 shrink-0">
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
            {completedSubtasks}/{totalSubtasks}
          </span>
        )}
        {task.dueDate && (
          <span className="text-xs text-text-tertiary">
            {formatDate(task.dueDate)}
          </span>
        )}
      </div>
    </div>
  )
}
