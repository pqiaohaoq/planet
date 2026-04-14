import { create } from 'zustand'
import { v4 as uuid } from 'uuid'
import type { Project, Task, TaskStatus, Subtask, Label } from '@/types'
import { MOCK_PROJECTS, MOCK_TASKS } from '@/utils/mock'

interface AppState {
  projects: Project[]
  tasks: Task[]
  selectedProjectId: string | null
  selectedTaskId: string | null
  selectedLabelIds: string[]
  sidebarCollapsed: boolean
  commandMenuOpen: boolean
  viewMode: 'board' | 'list'

  setSelectedProjectId: (id: string | null) => void
  setSelectedTaskId: (id: string | null) => void
  toggleLabelFilter: (id: string) => void
  clearLabelFilter: () => void
  toggleSidebar: () => void
  setCommandMenuOpen: (open: boolean) => void
  setViewMode: (mode: 'board' | 'list') => void

  addProject: (name: string, color: string, description?: string) => Project
  updateProject: (id: string, data: Partial<Pick<Project, 'name' | 'color' | 'description' | 'archived'>>) => void
  deleteProject: (id: string) => void

  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'order'>) => Task
  updateTask: (id: string, data: Partial<Task>) => void
  deleteTask: (id: string) => void
  moveTask: (taskId: string, status: TaskStatus, order: number) => void
  reorderTasks: (status: TaskStatus, taskIds: string[]) => void

  addSubtask: (taskId: string, title: string) => void
  updateSubtask: (taskId: string, subtaskId: string, data: { title?: string; dueDate?: string | null }) => void
  toggleSubtask: (taskId: string, subtaskId: string) => void
  deleteSubtask: (taskId: string, subtaskId: string) => void

  getProjectTasks: (projectId: string) => Task[]
  getTasksByStatus: (projectId: string, status: TaskStatus) => Task[]
  getAllLabels: () => Label[]
}

export const useAppStore = create<AppState>((set, get) => ({
  projects: MOCK_PROJECTS,
  tasks: MOCK_TASKS,
  selectedProjectId: null,
  selectedTaskId: null,
  selectedLabelIds: [],
  sidebarCollapsed: false,
  commandMenuOpen: false,
  viewMode: 'list',

  setSelectedProjectId: (id) => set({ selectedProjectId: id, selectedTaskId: null, selectedLabelIds: [] }),
  setSelectedTaskId: (id) => set({ selectedTaskId: id }),
  toggleLabelFilter: (id) =>
    set((s) => {
      const exists = s.selectedLabelIds.includes(id)
      return {
        selectedLabelIds: exists
          ? s.selectedLabelIds.filter((l) => l !== id)
          : [...s.selectedLabelIds, id],
      }
    }),
  clearLabelFilter: () => set({ selectedLabelIds: [] }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setCommandMenuOpen: (open) => set({ commandMenuOpen: open }),
  setViewMode: (mode) => set({ viewMode: mode }),

  addProject: (name, color, description = '') => {
    const project: Project = {
      id: uuid(),
      name,
      color,
      description,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      archived: false,
    }
    set((s) => ({ projects: [...s.projects, project] }))
    return project
  },

  updateProject: (id, data) => {
    set((s) => ({
      projects: s.projects.map((p) =>
        p.id === id ? { ...p, ...data, updatedAt: new Date().toISOString() } : p
      ),
    }))
  },

  deleteProject: (id) => {
    set((s) => ({
      projects: s.projects.filter((p) => p.id !== id),
      tasks: s.tasks.filter((t) => t.projectId !== id),
      selectedProjectId: s.selectedProjectId === id ? null : s.selectedProjectId,
    }))
  },

  addTask: (taskData) => {
    const tasks = get().tasks
    const sameStatus = tasks.filter(
      (t) => t.projectId === taskData.projectId && t.status === taskData.status
    )
    const task: Task = {
      ...taskData,
      id: uuid(),
      order: sameStatus.length,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    set((s) => ({ tasks: [...s.tasks, task] }))
    return task
  },

  updateTask: (id, data) => {
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === id ? { ...t, ...data, updatedAt: new Date().toISOString() } : t
      ),
    }))
  },

  deleteTask: (id) => {
    set((s) => ({
      tasks: s.tasks.filter((t) => t.id !== id),
      selectedTaskId: s.selectedTaskId === id ? null : s.selectedTaskId,
    }))
  },

  moveTask: (taskId, status, order) => {
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === taskId
          ? { ...t, status, order, updatedAt: new Date().toISOString() }
          : t
      ),
    }))
  },

  reorderTasks: (status, taskIds) => {
    set((s) => ({
      tasks: s.tasks.map((t) => {
        if (t.status === status && taskIds.includes(t.id)) {
          return { ...t, order: taskIds.indexOf(t.id) }
        }
        return t
      }),
    }))
  },

  addSubtask: (taskId, title) => {
    const subtask: Subtask = { id: uuid(), title, completed: false, dueDate: null }
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === taskId
          ? { ...t, subtasks: [...t.subtasks, subtask], updatedAt: new Date().toISOString() }
          : t
      ),
    }))
  },

  updateSubtask: (taskId, subtaskId, data) => {
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subtasks: t.subtasks.map((st) =>
                st.id === subtaskId ? { ...st, ...data } : st
              ),
              updatedAt: new Date().toISOString(),
            }
          : t
      ),
    }))
  },

  toggleSubtask: (taskId, subtaskId) => {
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subtasks: t.subtasks.map((st) =>
                st.id === subtaskId ? { ...st, completed: !st.completed } : st
              ),
              updatedAt: new Date().toISOString(),
            }
          : t
      ),
    }))
  },

  deleteSubtask: (taskId, subtaskId) => {
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subtasks: t.subtasks.filter((st) => st.id !== subtaskId),
              updatedAt: new Date().toISOString(),
            }
          : t
      ),
    }))
  },

  getProjectTasks: (projectId) => {
    const { tasks, selectedLabelIds } = get()
    return tasks
      .filter((t) => {
        if (t.projectId !== projectId) return false
        if (selectedLabelIds.length > 0 && !t.labels.some((l) => selectedLabelIds.includes(l.id))) return false
        return true
      })
      .sort((a, b) => a.order - b.order)
  },

  getTasksByStatus: (projectId, status) => {
    const { tasks, selectedLabelIds } = get()
    return tasks
      .filter((t) => {
        if (t.projectId !== projectId || t.status !== status) return false
        if (selectedLabelIds.length > 0 && !t.labels.some((l) => selectedLabelIds.includes(l.id))) return false
        return true
      })
      .sort((a, b) => a.order - b.order)
  },

  getAllLabels: () => {
    const labelMap = new Map<string, Label>()
    get().tasks.forEach((t) => {
      t.labels.forEach((l) => {
        if (!labelMap.has(l.id)) labelMap.set(l.id, l)
      })
    })
    return Array.from(labelMap.values())
  },
}))
