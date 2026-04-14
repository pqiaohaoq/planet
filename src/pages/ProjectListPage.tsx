import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/stores/appStore'
import { Plus, MoreHorizontal, Archive, Trash2 } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { formatDate } from '@/utils/helpers'

export function ProjectListPage() {
  const navigate = useNavigate()
  const { projects, tasks, deleteProject, updateProject } = useAppStore()
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const activeProjects = projects.filter((p) => !p.archived)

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
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text-primary">所有项目</h1>
          <p className="mt-1 text-sm text-text-secondary">
            管理你的个人项目
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {activeProjects.map((project) => {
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
                    className="h-3 w-3 rounded-full"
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
                    className="h-full rounded-full transition-all duration-500"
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
                      updateProject(project.id, { archived: true })
                      setMenuOpenId(null)
                    }}
                    className="flex w-full items-center gap-2 px-3 py-1.5 text-sm text-text-secondary hover:bg-bg-tertiary cursor-pointer"
                  >
                    <Archive size={14} />
                    归档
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

        <div
          onClick={() => navigate('/')}
          className="flex min-h-[140px] cursor-pointer items-center justify-center rounded-xl border border-dashed border-border-primary bg-bg-secondary/30 transition-colors hover:border-accent hover:bg-accent-muted"
        >
          <div className="flex flex-col items-center gap-2 text-text-tertiary">
            <Plus size={24} />
            <span className="text-sm">创建新项目</span>
          </div>
        </div>
      </div>
    </div>
  )
}
