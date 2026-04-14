export type TaskStatus = 'todo' | 'in_progress' | 'done'
export type TaskPriority = 'P0' | 'P1' | 'P2' | 'P3'

export interface Label {
  id: string
  name: string
  color: string
}

export interface Subtask {
  id: string
  title: string
  completed: boolean
  dueDate: string | null
}

export interface Task {
  id: string
  projectId: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  labels: Label[]
  dueDate: string | null
  subtasks: Subtask[]
  createdAt: string
  updatedAt: string
  order: number
}

export interface Project {
  id: string
  name: string
  color: string
  description: string
  createdAt: string
  updatedAt: string
  archived: boolean
}
