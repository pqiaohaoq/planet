import { useEffect, useState, useRef } from 'react'
import { Search, FolderKanban, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/stores/appStore'

export function CommandMenu() {
  const { commandMenuOpen, setCommandMenuOpen, tasks, projects } = useAppStore()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setCommandMenuOpen(!commandMenuOpen)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [commandMenuOpen, setCommandMenuOpen])

  useEffect(() => {
    if (commandMenuOpen) {
      setQuery('')
      setTimeout(() => inputRef.current?.focus(), 0)
    }
  }, [commandMenuOpen])

  const filteredTasks = query
    ? tasks.filter(
        (t) =>
          t.title.toLowerCase().includes(query.toLowerCase()) ||
          t.description.toLowerCase().includes(query.toLowerCase())
      )
    : []

  const filteredProjects = query
    ? projects.filter((p) =>
        p.name.toLowerCase().includes(query.toLowerCase())
      )
    : projects.filter((p) => !p.archived)

  if (!commandMenuOpen) return null

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
        onClick={() => setCommandMenuOpen(false)}
      />
      <div className="fixed left-1/2 top-[20%] z-50 w-full max-w-lg -translate-x-1/2 rounded-xl border border-border-primary bg-bg-secondary shadow-2xl">
        <div className="flex items-center gap-2 border-b border-border-primary px-4 py-3">
          <Search size={18} className="shrink-0 text-text-tertiary" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索任务、项目..."
            className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none"
          />
          <kbd className="rounded border border-border-primary bg-bg-tertiary px-1.5 py-0.5 font-mono text-[10px] text-text-tertiary">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {query ? (
            <>
              {filteredProjects.length > 0 && (
                <div className="mb-2">
                  <div className="px-2 py-1 text-xs font-medium uppercase tracking-wider text-text-tertiary">
                    项目
                  </div>
                  {filteredProjects.map((project) => (
                    <button
                      key={project.id}
                      onClick={() => {
                        navigate(`/project/${project.id}`)
                        setCommandMenuOpen(false)
                      }}
                      className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-text-primary hover:bg-bg-tertiary transition-colors cursor-pointer"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: project.color }}
                      />
                      {project.name}
                    </button>
                  ))}
                </div>
              )}

              {filteredTasks.length > 0 && (
                <div>
                  <div className="px-2 py-1 text-xs font-medium uppercase tracking-wider text-text-tertiary">
                    任务
                  </div>
                  {filteredTasks.slice(0, 10).map((task) => (
                    <button
                      key={task.id}
                      onClick={() => {
                        navigate(`/project/${task.projectId}`)
                        useAppStore.getState().setSelectedTaskId(task.id)
                        setCommandMenuOpen(false)
                      }}
                      className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-text-primary hover:bg-bg-tertiary transition-colors cursor-pointer"
                    >
                      <ArrowRight size={14} className="text-text-tertiary" />
                      <span className="flex-1 truncate text-left">{task.title}</span>
                      <span className="text-xs text-text-tertiary truncate max-w-[120px]">
                        {projects.find((p) => p.id === task.projectId)?.name}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {filteredProjects.length === 0 && filteredTasks.length === 0 && (
                <div className="px-2 py-6 text-center text-sm text-text-tertiary">
                  未找到匹配结果
                </div>
              )}
            </>
          ) : (
            <div>
              <div className="px-2 py-1 text-xs font-medium uppercase tracking-wider text-text-tertiary">
                项目
              </div>
              {filteredProjects.map((project) => (
                <button
                  key={project.id}
                  onClick={() => {
                    navigate(`/project/${project.id}`)
                    setCommandMenuOpen(false)
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-text-primary hover:bg-bg-tertiary transition-colors cursor-pointer"
                >
                  <FolderKanban size={14} className="text-text-tertiary" />
                  {project.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
