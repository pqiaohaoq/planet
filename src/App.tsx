import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { DndContext, type DragEndEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { MainLayout } from '@/components/layout/MainLayout'
import { RequireAuth } from '@/components/layout/RequireAuth'
import { CommandMenu } from '@/components/command-menu/CommandMenu'
import { useAppStore } from '@/stores/appStore'
import { useAuthStore } from '@/stores/authStore'
import { LoginPage } from '@/pages/LoginPage'
import { ProjectListPage } from '@/pages/ProjectListPage'
import { ArchivedPage } from '@/pages/ArchivedPage'
import { BoardPage } from '@/pages/BoardPage'

function AuthenticatedApp() {
  const { moveTask, tasks } = useAppStore()

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over) return

    const taskId = active.id as string
    const task = tasks.find((t) => t.id === taskId)
    if (!task) return

    if (over.id.toString().startsWith('column-')) {
      const newStatus = over.id.toString().replace('column-', '') as 'todo' | 'in_progress' | 'done'
      if (newStatus !== task.status) {
        moveTask(taskId, newStatus, 0)
      }
    } else if (over.id.toString().startsWith('list-column-')) {
      const newStatus = over.id.toString().replace('list-column-', '') as 'todo' | 'in_progress' | 'done'
      if (newStatus !== task.status) {
        moveTask(taskId, newStatus, 0)
      }
    } else {
      const overTask = tasks.find((t) => t.id === over.id)
      if (overTask && overTask.status !== task.status) {
        moveTask(taskId, overTask.status, overTask.order)
      }
    }
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <RequireAuth>
        <Routes>
          <Route path="/login" element={<Navigate to="/" replace />} />
          <Route
            element={
              <MainLayout />
            }
          >
            <Route path="/" element={<ProjectListPage />} />
            <Route path="/archived" element={<ArchivedPage />} />
            <Route path="/project/:projectId" element={<BoardPage />} />
          </Route>
        </Routes>
        <CommandMenu />
      </RequireAuth>
    </DndContext>
  )
}

function App() {
  const initAuth = useAuthStore((s) => s.init)

  useEffect(() => {
    initAuth()
  }, [initAuth])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/*" element={<AuthenticatedApp />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
