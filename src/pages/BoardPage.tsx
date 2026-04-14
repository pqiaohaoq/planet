import { useNavigate, useParams } from 'react-router-dom'
import { useAppStore } from '@/stores/appStore'
import { BoardView } from '@/components/board/BoardView'
import { ListView } from '@/components/board/ListView'
import { Header } from '@/components/layout/Header'

export function BoardPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const navigate = useNavigate()
  const { projects, viewMode } = useAppStore()

  if (!projectId) {
    navigate('/')
    return null
  }

  const project = projects.find((p) => p.id === projectId)
  if (!project) {
    navigate('/')
    return null
  }

  return (
    <div className="flex h-full flex-col">
      <Header />
      {viewMode === 'board' ? (
        <BoardView projectId={projectId} />
      ) : (
        <ListView projectId={projectId} />
      )}
    </div>
  )
}
