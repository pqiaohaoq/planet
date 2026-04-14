import { clsx } from 'clsx'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  Globe,
  FolderKanban,
  Archive,
  Settings,
  PanelLeftClose,
  PanelLeft,
  Plus,
  LogOut,
} from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import { useAuthStore } from '@/stores/authStore'
import { useState } from 'react'
import { Button, Input, Dialog } from '@/components/ui'
import { PROJECT_COLORS } from '@/utils/helpers'

export function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const {
    projects,
    sidebarCollapsed,
    toggleSidebar,
    addProject,
    selectedProjectId,
    selectedLabelIds,
    toggleLabelFilter,
    getAllLabels,
  } = useAppStore()
  const logout = useAuthStore((s) => s.logout)

  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')
  const [newColor, setNewColor] = useState(PROJECT_COLORS[0])

  const activeProjects = projects.filter((p) => !p.archived)
  const allLabels = getAllLabels()

  const handleCreate = () => {
    if (!newName.trim()) return
    const project = addProject(newName.trim(), newColor)
    setShowCreate(false)
    setNewName('')
    navigate(`/project/${project.id}`)
  }

  return (
    <>
      <aside
        className={clsx(
          'flex h-screen flex-col border-r border-border-primary bg-bg-secondary transition-all duration-200',
          sidebarCollapsed ? 'w-14' : 'w-60'
        )}
      >
        <div className="flex h-12 items-center justify-between border-b border-border-primary px-3">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2">
              <Globe size={20} className="text-accent" />
              <span className="text-sm font-semibold text-text-primary">Planet</span>
            </div>
          )}
          <button
            onClick={toggleSidebar}
            className="rounded-md p-1 text-text-tertiary hover:bg-bg-tertiary hover:text-text-primary transition-colors cursor-pointer"
          >
            {sidebarCollapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-2">
          <div className="px-2">
            <button
              onClick={() => navigate('/')}
              className={clsx(
                'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors cursor-pointer',
                location.pathname === '/'
                  ? 'bg-bg-tertiary text-text-primary'
                  : 'text-text-secondary hover:bg-bg-tertiary hover:text-text-primary'
              )}
            >
              <FolderKanban size={16} />
              {!sidebarCollapsed && <span>所有项目</span>}
            </button>
          </div>

          {!sidebarCollapsed && (
            <div className="mt-4 px-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-text-tertiary">
                  我的项目
                </span>
                <button
                  onClick={() => setShowCreate(true)}
                  className="rounded p-0.5 text-text-tertiary hover:bg-bg-tertiary hover:text-text-primary transition-colors cursor-pointer"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          )}

          {sidebarCollapsed && (
            <div className="mt-2 px-2">
              <button
                onClick={() => setShowCreate(true)}
                className="flex w-full items-center justify-center rounded-md px-2 py-1.5 text-text-tertiary hover:bg-bg-tertiary hover:text-text-primary transition-colors cursor-pointer"
              >
                <Plus size={16} />
              </button>
            </div>
          )}

          <div className="mt-1 space-y-0.5 px-2">
            {activeProjects.map((project) => (
              <button
                key={project.id}
                onClick={() => navigate(`/project/${project.id}`)}
                className={clsx(
                  'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors cursor-pointer',
                  selectedProjectId === project.id || location.pathname === `/project/${project.id}`
                    ? 'bg-bg-tertiary text-text-primary'
                    : 'text-text-secondary hover:bg-bg-tertiary hover:text-text-primary'
                )}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: project.color }}
                />
                {!sidebarCollapsed && (
                  <span className="truncate">{project.name}</span>
                )}
              </button>
            ))}
          </div>

          {!sidebarCollapsed && allLabels.length > 0 && (
            <>
              <div className="mt-4 px-4">
                <span className="text-xs font-medium uppercase tracking-wider text-text-tertiary">
                  标签
                </span>
              </div>
              <div className="mt-1 space-y-0.5 px-2">
                {allLabels.map((label) => (
                  <button
                    key={label.id}
                    onClick={() => {
                      toggleLabelFilter(label.id)
                      if (!selectedLabelIds.includes(label.id)) {
                        const projectWithLabel = activeProjects.find((p) =>
                          useAppStore.getState().tasks.some(
                            (t) => t.projectId === p.id && t.labels.some((l) => l.id === label.id)
                          )
                        )
                        if (projectWithLabel && !location.pathname.startsWith('/project/')) {
                          navigate(`/project/${projectWithLabel.id}`)
                        }
                      }
                    }}
                    className={clsx(
                      'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors cursor-pointer',
                      selectedLabelIds.includes(label.id)
                        ? 'bg-bg-tertiary text-text-primary'
                        : 'text-text-secondary hover:bg-bg-tertiary hover:text-text-primary'
                    )}
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: label.color }}
                    />
                    <span className="truncate">{label.name}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </nav>

        <div className="border-t border-border-primary p-2">
          <button
            onClick={() => navigate('/archived')}
            className={clsx(
              'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors cursor-pointer',
              location.pathname === '/archived'
                ? 'bg-bg-tertiary text-text-primary'
                : 'text-text-tertiary hover:bg-bg-tertiary hover:text-text-secondary'
            )}
          >
            <Archive size={16} />
            {!sidebarCollapsed && <span>已归档</span>}
          </button>
          <button
            className={clsx(
              'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-text-tertiary hover:bg-bg-tertiary hover:text-text-secondary transition-colors cursor-pointer'
            )}
          >
            <Settings size={16} />
            {!sidebarCollapsed && <span>设置</span>}
          </button>
          <button
            onClick={() => {
              logout()
              navigate('/login', { replace: true })
            }}
            className={clsx(
              'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-text-tertiary hover:bg-bg-tertiary hover:text-text-secondary transition-colors cursor-pointer'
            )}
          >
            <LogOut size={16} />
            {!sidebarCollapsed && <span>退出登录</span>}
          </button>
        </div>
      </aside>

      <Dialog open={showCreate} onClose={() => setShowCreate(false)} title="新建项目">
        <div className="space-y-4">
          <Input
            label="项目名称"
            placeholder="输入项目名称..."
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            autoFocus
          />
          <div>
            <label className="mb-1.5 block text-sm text-text-secondary">颜色</label>
            <div className="flex gap-2">
              {PROJECT_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => setNewColor(color)}
                  className={clsx(
                    'h-7 w-7 rounded-full border-2 transition-all cursor-pointer',
                    newColor === color
                      ? 'border-white scale-110'
                      : 'border-transparent hover:scale-105'
                  )}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setShowCreate(false)}>
              取消
            </Button>
            <Button variant="primary" onClick={handleCreate} disabled={!newName.trim()}>
              创建
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  )
}
