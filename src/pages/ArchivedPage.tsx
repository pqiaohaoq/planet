import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/stores/appStore'
import { MoreHorizontal, RotateCcw, Trash2, ArchiveRestore } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { formatDate } from '@/utils/helpers'

export function ArchivedPage() {
  const navigate = useNavigate()
  const { projects, tasks, deleteProject, updateProject } = useAppStore()
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const archivedProjects = projects.filter((p) => p.archived)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpenId(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const getTaskStats = (projectId: string) => {
    const projectTasks = tasks.filter((t) => t.projectId === projectId)
    const total = projectTasks.length
    const done = projectTasks.filter((t) => t.status === 'done').length
    return { total, done }
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-text-primary">已归档项目</h1>
        <p className="mt-1 text-sm text-text-secondary">
          恢复或彻底删除你的归档项目
        </p>
      </div>

      {archivedProjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-text-tertiary">
          <ArchiveRestore size={40} className="mb-3 opacity-40" />
          <p className="text-sm">暂无归档项目</p>
          <button
            onClick={() => navigate('/')}
            className="mt-3 text-sm text-accent hover:text-accent-hover transition-colors cursor-pointer"
          >
            返回项目列表
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {archivedProjects.map((project) => {
            const stats = getTaskStats(project.id)
            const progress = stats.total > 0 ? (stats.done / stats.total) * 100 : 0

            return (
              <div
                key={project.id}
                onClick={() => navigate(`/project/${project.id}`)}
                className="group relative cursor-pointer rounded-xl border border-border-primary bg-bg-secondary p-4 transition-all hover:border-border-secondary hover:bg-bg-tertiary"
              >
                <div className="mb-3 flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full opacity-60"
                      style={{ backgroundColor: project.color }}
                    />
                    <h3 className="font-medium text-text-primary">{project.name}</h3>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setMenuOpenId(menuOpenId === project.id ? null : project.id)
                    }}
                    className="rounded-md p-1 text-text-tertiary opacity-0 transition-opacity hover:bg-bg-hover group-hover:opacity-100 cursor-pointer"
                  >
                    <MoreHorizontal size={16} />
                  </button>
                </div>

                {project.description && (
                  <p className="mb-3 line-clamp-2 text-xs text-text-tertiary">
                    {project.description}
                  </p>
                )}

                <div className="mt-auto">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-text-tertiary">
                      {stats.done}/{stats.total} 已完成
                    </span>
                    <span className="text-text-tertiary">
                      {formatDate(project.updatedAt)}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-bg-hover">
                    <div
                      className="h-full rounded-full transition-all duration-500 opacity-60"
                      style={{
                        width: `${progress}%`,
                        backgroundColor: project.color,
                      }}
                    />
                  </div>
                </div>

                {menuOpenId === project.id && (
                  <div
                    ref={menuRef}
                    className="absolute right-2 top-8 z-50 w-36 rounded-lg border border-border-primary bg-bg-secondary py-1 shadow-xl"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => {
                        updateProject(project.id, { archived: false })
                        setMenuOpenId(null)
                      }}
                      className="flex w-full items-center gap-2 px-3 py-1.5 text-sm text-text-secondary hover:bg-bg-tertiary cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      恢复
                    </button>
                    <button
                      onClick={() => {
                        deleteProject(project.id)
                        setMenuOpenId(null)
                      }}
                      className="flex w-full items-center gap-2 px-3 py-1.5 text-sm text-priority-urgent hover:bg-bg-tertiary cursor-pointer"
                    >
                      <Trash2 size={14} />
                      删除
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
