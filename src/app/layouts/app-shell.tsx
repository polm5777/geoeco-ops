import { Bell, LogOut, Search } from 'lucide-react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'

import { useCurrentUser } from '@/hooks/use-current-user'
import { navigationItems } from '@/shared/config/navigation'
import { cn } from '@/shared/lib/cn'
import { roleLabels } from '@/shared/lib/format'
import { useSessionStore } from '@/shared/store/session-store'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { IconButton } from '@/shared/ui/icon-button'

export function AppShell() {
  const navigate = useNavigate()
  const { currentUser } = useCurrentUser()
  const logout = useSessionStore((state) => state.logout)

  if (!currentUser) {
    return null
  }

  const visibleNavigation = navigationItems.filter((item) => item.roles.includes(currentUser.role))

  return (
    <div className="min-h-screen pb-40 text-[color:var(--text-primary)] sm:pb-32 xl:pb-0">
      <div className="mx-auto grid min-h-screen max-w-[1680px] gap-3 px-3 py-3 sm:gap-4 sm:px-4 sm:py-4 xl:grid-cols-[268px_minmax(0,1fr)] xl:px-5">
        <aside className="hidden xl:block">
          <Card className="sticky top-4 flex min-h-[calc(100vh-2rem)] flex-col gap-6 p-5" variant="elevated">
            <Link to="/" className="flex items-center gap-3 rounded-[var(--radius-xl)] border border-[color:var(--border-soft)] bg-[color:var(--surface-muted)] px-3 py-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,var(--accent-600),var(--accent-400))] text-sm font-bold text-white shadow-sm">
                GE
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[color:var(--accent-600)]">ГеоЭко</p>
                <h2 className="text-base font-semibold text-[color:var(--text-primary)]">Внутренний контур</h2>
              </div>
            </Link>

            <nav className="space-y-1.5">
              {visibleNavigation.map((item) => (
                <NavLink
                  key={item.href}
                  end={item.href === '/'}
                  to={item.href}
                  className={({ isActive }) =>
                    cn(
                      'group flex items-center gap-3 rounded-[18px] border px-3.5 py-3 text-sm font-medium transition-all duration-150',
                      isActive
                        ? 'border-transparent bg-[linear-gradient(135deg,var(--surface-inverse),#173129)] text-white shadow-[0_10px_24px_rgba(18,40,35,0.16)]'
                        : 'border-transparent text-[color:var(--text-secondary)] hover:border-[color:var(--border-soft)] hover:bg-white hover:text-[color:var(--text-primary)]',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <item.icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-white' : 'text-inherit')} />
                      <span className={cn(isActive ? 'text-white' : 'text-inherit')}>{item.label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </nav>
          </Card>
        </aside>

        <main className="min-w-0 space-y-3 py-0.5 sm:space-y-4">
          <Card
            className="flex flex-col gap-3 px-3 py-3 sm:px-4 md:flex-row md:items-center md:justify-between"
            variant="elevated"
          >
            <Link to="/" className="flex items-center gap-3 xl:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,var(--accent-600),var(--accent-400))] text-sm font-bold text-white shadow-sm">
                GE
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[color:var(--accent-600)]">ГеоЭко</p>
                <h2 className="truncate text-base font-semibold text-[color:var(--text-primary)]">Внутренний контур</h2>
              </div>
            </Link>

            <div className="hidden flex-1 items-center gap-3 rounded-[18px] border border-[color:var(--border-soft)] bg-[color:var(--surface-muted)] px-3.5 py-2.5 sm:flex">
              <Search className="h-4 w-4 text-[color:var(--text-muted)]" />
              <span className="text-sm text-[color:var(--text-muted)]">Поиск по заявкам, объектам, пробам и отчетам</span>
            </div>

            <div className="flex min-w-0 flex-wrap items-center gap-2.5 sm:flex-nowrap">
              <IconButton className="hidden shrink-0 sm:inline-flex" aria-label="Уведомления">
                <Bell className="h-4 w-4" />
              </IconButton>

              <div className="flex min-w-0 flex-1 items-center gap-2 rounded-[18px] border border-[color:var(--border-soft)] bg-[color:var(--surface-strong)] px-2.5 py-2.5 shadow-[0_6px_18px_rgba(18,40,35,0.04)] sm:flex-none sm:gap-3 sm:px-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,var(--surface-inverse),#173129)] text-xs font-semibold text-white sm:h-10 sm:w-10 sm:text-sm">
                  {currentUser.avatar}
                </div>
                <div className="min-w-0 flex-1 sm:flex-none">
                  <p className="truncate font-semibold text-[color:var(--text-primary)]">{currentUser.name}</p>
                  <p className="truncate text-xs text-[color:var(--text-muted)]">
                    {roleLabels[currentUser.role]} · {currentUser.username}
                  </p>
                </div>
                <Button
                  className="shrink-0 px-2 sm:px-3"
                  size="sm"
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    logout()
                    navigate('/login', { replace: true })
                  }}
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Выйти</span>
                </Button>
              </div>
            </div>
          </Card>

          <Outlet />
        </main>
      </div>

      <nav className="fixed inset-x-3 bottom-3 z-40 overflow-hidden rounded-[24px] border border-[color:var(--border-soft)] bg-white/95 p-1.5 shadow-[0_18px_48px_rgba(18,40,35,0.18)] backdrop-blur xl:hidden">
        <div className="grid grid-cols-5 gap-1">
          {visibleNavigation.map((item) => (
            <NavLink
              key={item.href}
              end={item.href === '/'}
              to={item.href}
              className={({ isActive }) =>
                cn(
                  'flex min-w-0 flex-col items-center justify-center gap-1 rounded-[18px] px-1.5 py-2 text-[9px] font-semibold leading-tight transition sm:text-[10px]',
                  isActive
                    ? 'bg-[color:var(--surface-inverse)] text-white shadow-[0_10px_24px_rgba(18,40,35,0.16)]'
                    : 'text-[color:var(--text-secondary)] hover:bg-[color:var(--surface-muted)] hover:text-[color:var(--text-primary)]',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-white' : 'text-inherit')} />
                  <span className="line-clamp-2 text-center">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
