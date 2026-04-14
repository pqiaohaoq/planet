import { useAppStore } from '@/stores/appStore'
import { TaskRow } from './TaskRow'
import { TaskCreateForm } from './TaskCreateForm'
import { TaskDetailPanel } from '@/components/task/TaskDetailPanel'
import type { TaskStatus } from '@/types'
import { getStatusLabel, getStatusColor } from '@/utils/helpers'
import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { clsx } from 'clsx'

const COLUMNS: { status: TaskStatus; label: string; color: string }[] = [
  { status: 'in_progress', label: getStatusLabel('in_progress'), color: getStatusColor('in_progress') },
  { status: 'todo', label: getStatusLabel('todo'), color: getStatusColor('todo') },
  { status: 'done', label: getStatusLabel('done'), color: getStatusColor('done') },
]

interface ListViewProps {
  projectId: string
}

export function ListView({ projectId }: ListViewProps) {
  const { selectedTaskId, addTask } = useAppStore()
  const [creatingIn, setCreatingIn] = useState<TaskStatus | null>(null)

  const handleCreate = (status: TaskStatus, title: string) => {
    addTask({
      projectId,
      title,
      description: '',
      status,
      priority: 'P2',
      labels: [],
      dueDate: null,
      subtasks: [],
    })
    setCreatingIn(null)
  }

  return (
    <div className="relative flex flex-1 overflow-hidden">
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-3xl space-y-6">
          {COLUMNS.map((col) => (
            <ListGroup
              key={col.status}
              projectId={projectId}
              status={col.status}
              label={col.label}
              color={col.color}
              creatingIn={creatingIn}
              setCreatingIn={setCreatingIn}
              onCreate={handleCreate}
            />
          ))}
        </div>
      </div>

      {selectedTaskId && <TaskDetailPanel taskId={selectedTaskId} />}
    </div>
  )
}

interface ListGroupProps {
  projectId: string
  status: TaskStatus
  label: string
  color: string
  creatingIn: TaskStatus | null
  setCreatingIn: (status: TaskStatus | null) => void
  onCreate: (status: TaskStatus, title: string) => void
}

function ListGroup({ projectId, status, label, color, creatingIn, setCreatingIn, onCreate }: ListGroupProps) {
  const { getTasksByStatus } = useAppStore()
  const tasks = getTasksByStatus(projectId, status)

  const { setNodeRef, isOver } = useDroppable({
    id: `list-column-${status}`,
    data: { status },
  })

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
          <h3 className="text-sm font-medium text-text-primary">{label}</h3>
          <span className="rounded-full bg-bg-tertiary px-1.5 py-0.5 text-xs text-text-tertiary">
            {tasks.length}
          </span>
        </div>
        <button
          onClick={() => setCreatingIn(creatingIn === status ? null : status)}
          className="flex items-center gap-1 rounded px-2 py-1 text-xs text-text-tertiary hover:bg-bg-tertiary hover:text-text-secondary transition-colors cursor-pointer"
        >
          <Plus size={14} />
          新任务
        </button>
      </div>

      <div
        ref={setNodeRef}
        className={clsx(
          'rounded-lg border border-border-primary overflow-hidden transition-colors',
          isOver && 'border-accent/50 bg-accent-muted'
        )}
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.length === 0 && creatingIn !== status && (
            <div className="flex items-center justify-center py-6 text-xs text-text-tertiary">
              暂无任务
            </div>
          )}

          {tasks.map((task, i) => (
            <TaskRow key={task.id} task={task} showBorder={i < tasks.length - 1} />
          ))}
        </SortableContext>

        {creatingIn === status && (
          <div className="border-t border-border-primary p-2">
            <TaskCreateForm
              onSubmit={(title) => onCreate(status, title)}
              onCancel={() => setCreatingIn(null)}
            />
          </div>
        )}
      </div>
    </div>
  )
}
