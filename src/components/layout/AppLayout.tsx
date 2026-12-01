import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  BarChart3,
  CalendarDays,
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
} from 'lucide-react'
import { useState } from 'react'
import { logout } from '@/lib/api'

const navigation = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Inventário', to: '/inventario', icon: Package },
  { label: 'Reservas', to: '/reservas', icon: CalendarDays },
  { label: 'Clientes', to: '/clientes', icon: ContactRound },
  { label: 'Pacotes', to: '/pacotes', icon: Shapes },
  { label: 'Pagamentos', to: '/pagamentos', icon: ReceiptText },
  { label: 'Tarefas', to: '/tarefas', icon: ClipboardList },
  { label: 'Equipa', to: '/equipa', icon: Users },
  { label: 'Relatórios', to: '/relatorios', icon: BarChart3 },
]

export function AppLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const navigate = useNavigate()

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
    <div className="min-h-screen bg-[#f2f0e9] font-manrope text-[#20231f]">
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-emerald-950 px-4 py-6 text-white transition-transform duration-200 md:translate-x-0 ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-3">
          <NavLink
            to="/dashboard"
            className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[0.08em]"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <span className="grid size-9 place-items-center rounded-full border border-white/55">
              <CalendarDays size={18} strokeWidth={2.5} />
            </span>
            <span>party manager</span>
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

        <nav className="mt-12 flex-1 space-y-1" aria-label="Navegação principal">
          {navigation.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setIsMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-white/15 text-white'
                    : 'text-white/65 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 pt-4">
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
            <Settings size={18} />
            Definições
          </NavLink>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-semibold text-white/65 transition-colors hover:bg-white/10 hover:text-white"
          >
            <LogOut size={18} />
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
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-black/5 bg-[#f2f0e9]/95 px-6 backdrop-blur sm:px-10">
          <button
            type="button"
            className="rounded-lg p-2 text-[#263a32] hover:bg-black/5 md:hidden"
            aria-label="Abrir menu"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu size={22} />
          </button>

          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold">Olá, equipa</p>
              <p className="text-xs text-[#6b706b]">Gestor de eventos</p>
            </div>
            <div className="grid size-10 place-items-center rounded-full bg-[#30483e] text-sm font-bold text-white">
              GE
            </div>
          </div>
        </header>

        <main className="min-h-[calc(100vh-5rem)] px-6 py-8 sm:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
