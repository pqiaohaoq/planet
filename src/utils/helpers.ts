import type { TaskPriority, TaskStatus } from '@/types'

export function getPriorityColor(priority: TaskPriority): string {
  switch (priority) {
    case 'P0': return 'var(--color-priority-urgent)'
    case 'P1': return 'var(--color-priority-high)'
    case 'P2': return 'var(--color-priority-medium)'
    case 'P3': return 'var(--color-priority-low)'
  }
}

export function getPriorityLabel(priority: TaskPriority): string {
  switch (priority) {
    case 'P0': return '紧急'
    case 'P1': return '高'
    case 'P2': return '中'
    case 'P3': return '低'
  }
}

export function getStatusColor(status: TaskStatus): string {
  switch (status) {
    case 'todo': return 'var(--color-status-todo)'
    case 'in_progress': return 'var(--color-status-progress)'
    case 'done': return 'var(--color-status-done)'
  }
}

export function getStatusLabel(status: TaskStatus): string {
  switch (status) {
    case 'todo': return '待办'
    case 'in_progress': return '进行中'
    case 'done': return '已完成'
  }
}

export function formatDate(dateStr: string | null): string {
  if (!dateStr) return ''
  const [year, month, day] = dateStr.split('T')[0].split('-').map(Number)
  const date = new Date(year, month - 1, day)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const diffMs = date.getTime() - today.getTime()
  const days = Math.round(diffMs / (1000 * 60 * 60 * 24))
  if (days === 0) return '今天'
  if (days === 1) return '明天'
  if (days === -1) return '昨天'
  if (days > 1 && days < 7) return `${days}天后`
  if (days < -1 && days > -7) return `${Math.abs(days)}天前`
  if (days >= 7 && days < 30) return `${Math.floor(days / 7)}周后`
  if (days <= -7 && days > -30) return `${Math.floor(Math.abs(days) / 7)}周前`
  return `${month}月${day}日`
}

export const PROJECT_COLORS = [
  '#5B6FF5', '#8B5CF6', '#EC4899', '#EF4444',
  '#F59E0B', '#22C55E', '#14B8A6', '#3B82F6',
]
