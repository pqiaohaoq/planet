import { useState } from 'react'
import { useDroppable } from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { Plus } from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import { TaskCard } from './TaskCard'
import { TaskCreateForm } from './TaskCreateForm'
import type { Task, TaskStatus } from '@/types'

interface BoardColumnProps {
  projectId: string
  status: TaskStatus
  label: string
  color: string
  tasks: Task[]
}

export function BoardColumn({ projectId, status, label, color, tasks }: BoardColumnProps) {
  const [showCreate, setShowCreate] = useState(false)
  const { addTask } = useAppStore()

  const { setNodeRef, isOver } = useDroppable({
    id: `column-${status}`,
    data: { status },
  })

  const handleCreate = (title: string) => {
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
    setShowCreate(false)
  }

  return (
    <div className="flex w-72 shrink-0 flex-col">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
          <h3 className="text-sm font-medium text-text-primary">{label}</h3>
          <span className="rounded-full bg-bg-tertiary px-1.5 py-0.5 text-xs text-text-tertiary">
            {tasks.length}
          </span>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="rounded p-0.5 text-text-tertiary hover:bg-bg-tertiary hover:text-text-secondary transition-colors cursor-pointer"
        >
          <Plus size={16} />
        </button>
      </div>

      <div
        ref={setNodeRef}
        className={`flex flex-1 flex-col gap-2 rounded-lg p-1 transition-colors ${
          isOver ? 'bg-accent-muted' : ''
        }`}
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </SortableContext>

        {showCreate && (
          <TaskCreateForm
            onSubmit={handleCreate}
            onCancel={() => setShowCreate(false)}
          />
        )}

        {tasks.length === 0 && !showCreate && (
          <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-border-primary text-xs text-text-tertiary">
            暂无任务
          </div>
        )}
      </div>
    </div>
  )
}
