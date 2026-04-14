import { useAppStore } from '@/stores/appStore'
import { BoardColumn } from './BoardColumn'
import type { TaskStatus } from '@/types'
import { getStatusLabel, getStatusColor } from '@/utils/helpers'
import { TaskDetailPanel } from '@/components/task/TaskDetailPanel'

const COLUMNS: { status: TaskStatus; label: string; color: string }[] = [
  { status: 'todo', label: getStatusLabel('todo'), color: getStatusColor('todo') },
  { status: 'in_progress', label: getStatusLabel('in_progress'), color: getStatusColor('in_progress') },
  { status: 'done', label: getStatusLabel('done'), color: getStatusColor('done') },
]

interface BoardViewProps {
  projectId: string
}

export function BoardView({ projectId }: BoardViewProps) {
  const { getTasksByStatus, selectedTaskId } = useAppStore()

  return (
    <div className="relative flex flex-1 overflow-hidden">
      <div className="flex flex-1 gap-4 overflow-x-auto p-6">
        {COLUMNS.map((col) => (
          <BoardColumn
            key={col.status}
            projectId={projectId}
            status={col.status}
            label={col.label}
            color={col.color}
            tasks={getTasksByStatus(projectId, col.status)}
          />
        ))}
      </div>

      {selectedTaskId && <TaskDetailPanel taskId={selectedTaskId} />}
    </div>
  )
}
