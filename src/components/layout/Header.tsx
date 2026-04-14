import { Search, Command, LayoutGrid, List, X } from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import { useLocation, useParams } from 'react-router-dom'
import { clsx } from 'clsx'

export function Header() {
  const { projects, setCommandMenuOpen, viewMode, setViewMode, selectedLabelIds, clearLabelFilter, getAllLabels } = useAppStore()
  const location = useLocation()
  const params = useParams()
  const projectId = params.projectId

  const currentProject = projectId
    ? projects.find((p) => p.id === projectId)
    : null

  const isProjectPage = !!projectId

  const getTitle = () => {
    if (location.pathname === '/') return '所有项目'
    if (location.pathname === '/archived') return '已归档项目'
    if (currentProject) return currentProject.name
    return 'Planet'
  }

  return (
    <header className="flex h-12 items-center justify-between border-b border-border-primary bg-bg-secondary/50 px-4 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        {currentProject && (
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: currentProject.color }}
          />
        )}
        <h1 className="text-sm font-semibold text-text-primary">{getTitle()}</h1>
        {selectedLabelIds.length > 0 && isProjectPage && (
          <div className="flex items-center gap-1">
            {selectedLabelIds.map((id) => {
              const label = getAllLabels().find((l) => l.id === id)
              if (!label) return null
              return (
                <span
                  key={id}
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs"
                  style={{ backgroundColor: `${label.color}20`, color: label.color }}
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: label.color }} />
                  {label.name}
                </span>
              )
            })}
            <button
              onClick={clearLabelFilter}
              className="rounded p-0.5 text-text-tertiary hover:text-text-secondary transition-colors cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        {isProjectPage && (
          <div className="flex rounded-md border border-border-primary p-0.5">
            <button
              onClick={() => setViewMode('board')}
              className={clsx(
                'flex items-center gap-1 rounded px-2 py-1 text-xs transition-colors cursor-pointer',
                viewMode === 'board'
                  ? 'bg-bg-tertiary text-text-primary shadow-sm'
                  : 'text-text-tertiary hover:text-text-secondary'
              )}
            >
              <LayoutGrid size={13} />
              看板
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={clsx(
                'flex items-center gap-1 rounded px-2 py-1 text-xs transition-colors cursor-pointer',
                viewMode === 'list'
                  ? 'bg-bg-tertiary text-text-primary shadow-sm'
                  : 'text-text-tertiary hover:text-text-secondary'
              )}
            >
              <List size={13} />
              列表
            </button>
          </div>
        )}

        <button
          onClick={() => setCommandMenuOpen(true)}
          className="flex h-8 items-center gap-2 rounded-md border border-border-primary bg-bg-tertiary px-3 text-xs text-text-tertiary transition-colors hover:bg-bg-hover hover:text-text-secondary cursor-pointer"
        >
          <Search size={14} />
          <span>搜索</span>
          <kbd className="ml-2 flex items-center gap-0.5 rounded border border-border-primary bg-bg-secondary px-1 py-0.5 font-mono text-[10px]">
            <Command size={10} />K
          </kbd>
        </button>
      </div>
    </header>
  )
}
