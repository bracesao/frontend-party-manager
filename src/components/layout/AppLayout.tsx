import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  CalendarDays,
  BarChart3,
  ClipboardList,
  ContactRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ReceiptText,
  Shapes,
  Settings,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { logout, type UserRole } from '@/lib/api'

type NavigationLink = {
  label: string
  to: string
  icon: LucideIcon
  ownerOnly?: boolean
}

type NavigationGroup = {
  label: string
  links: NavigationLink[]
}

const navigationGroups: NavigationGroup[] = [
  {
    label: 'Visão geral',
    links: [{ label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Operação',
    links: [
      { label: 'Reservas', to: '/reservas', icon: CalendarDays },
      { label: 'Inventário', to: '/inventario', icon: Package },
      { label: 'Tarefas', to: '/tarefas', icon: ClipboardList },
    ],
  },
  {
    label: 'Negócio',
    links: [
      { label: 'Clientes', to: '/clientes', icon: ContactRound },
      { label: 'Pacotes', to: '/pacotes', icon: Shapes },
    ],
  },
  {
    label: 'Financeiro',
    links: [
      { label: 'Caixa e despesas', to: '/financeiro', icon: BarChart3, ownerOnly: true },
      { label: 'Pagamentos', to: '/pagamentos', icon: ReceiptText, ownerOnly: true },
    ],
  },
  {
    label: 'Equipa',
    links: [{ label: 'Colaboradores', to: '/equipa', icon: Users, ownerOnly: true }],
  },
]

export function AppLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const sessionUser = JSON.parse(sessionStorage.getItem('party-manager-user') || '{}') as {
    name?: string
    role?: UserRole
  }
  const isCompanyOwner = sessionUser.role === 'COMPANY_OWNER'
  const userInitials = sessionUser.name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase() || 'PM'
  const visibleNavigationGroups = navigationGroups
    .map((group) => ({
      ...group,
      links: group.links.filter((link) => !link.ownerOnly || isCompanyOwner),
    }))
    .filter((group) => group.links.length > 0)
  const currentPage = navigationGroups
    .flatMap((group) => group.links)
    .find((link) => link.to === pathname)?.label ?? 'Party Manager'

  async function handleLogout() {
    try {
      await logout()
    } catch {
      // Local navigation still clears the UI if the API session has expired.
    } finally {
      sessionStorage.removeItem('party-manager-user')
      navigate('/login', { replace: true })
    }
  }

  return (
    <div className="min-h-dvh bg-[#f2f0e9] font-manrope text-[#20231f]">
      <a href="#main-content" className="skip-link">Saltar para o conteúdo</a>
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[min(18rem,88vw)] flex-col border-r border-white/10 bg-[#263a32] px-4 py-5 text-white shadow-2xl transition-transform duration-200 md:translate-x-0 md:shadow-none ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-3 pb-5">
          <NavLink
            to="/dashboard"
            className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[0.08em]"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <span className="grid size-9 place-items-center rounded-xl bg-[#b8d7bf] text-[#263a32]">
              <CalendarDays size={18} strokeWidth={2.5} />
            </span>
            <span className="leading-tight">party<br /><span className="text-[#b8d7bf]">manager</span></span>
          </NavLink>

          <button
            type="button"
            className="rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white md:hidden"
            aria-label="Fechar menu"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="mt-7 flex-1 space-y-6 overflow-y-auto" aria-label="Navegação principal">
          {visibleNavigationGroups.map((group) => (
            <div key={group.label}>
              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-white/35">
                {group.label}
              </p>
              <div className="space-y-1">
                {group.links.map(({ label, to, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
                        isActive
                          ? 'bg-[#b8d7bf] text-[#263a32] shadow-lg shadow-black/10'
                          : 'text-white/60 hover:bg-white/10 hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon size={17} strokeWidth={isActive ? 2.5 : 2} />
                        {label}
                        {isActive && <span className="ml-auto size-1.5 rounded-full bg-[#263a32]" />}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 pt-4">
          {isCompanyOwner && (
            <NavLink
              to="/definicoes"
              onClick={() => setIsMobileMenuOpen(false)}
              className={({ isActive }) =>
                `mb-1 flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-white/15 text-white'
                    : 'text-white/65 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Settings size={17} />
              Definições
            </NavLink>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-semibold text-white/65 transition-colors hover:bg-white/10 hover:text-white"
          >
            <LogOut size={17} />
            Terminar sessão
          </button>
        </div>
      </aside>

      {isMobileMenuOpen && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-black/30 md:hidden"
          aria-label="Fechar menu"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <div className="md:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-black/5 bg-[#f2f0e9]/90 px-4 backdrop-blur-xl sm:h-20 sm:px-10">
          <button
            type="button"
            className="rounded-lg p-2 text-[#263a32] hover:bg-black/5 md:hidden"
            aria-label="Abrir menu"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu size={22} />
          </button>

          <div className="hidden items-center gap-2 text-sm text-[#6b706b] md:flex">
            <span className="font-medium">Workspace</span>
            <span className="text-black/20">/</span>
            <span className="font-bold text-[#30483e]">{currentPage}</span>
          </div>

          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold">Olá, {sessionUser.name || 'equipa'}</p>
              <p className="text-xs text-[#6b706b]">{isCompanyOwner ? 'Dono da empresa' : 'Colaborador'}</p>
            </div>
            <button type="button" className="grid size-10 place-items-center rounded-full bg-[#30483e] text-sm font-bold text-white ring-4 ring-[#30483e]/10 transition hover:ring-[#30483e]/20" aria-label="Abrir perfil">
              {userInitials}
            </button>
          </div>
        </header>

        <main id="main-content" className="min-h-[calc(100dvh-4rem)] px-4 py-6 sm:min-h-[calc(100dvh-5rem)] sm:px-10 sm:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
