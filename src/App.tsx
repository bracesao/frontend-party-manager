import { useEffect, useState } from 'react'
import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { LoadingState } from '@/components/ui/LoadingState'
import { LoginPage } from '@/pages/LoginPage'
import { RegistroColaboradorPage } from '@/pages/RegistroColaboradorPage'
import { RegistroEmpresaPage } from '@/pages/RegistroEmpresaPage'
import { InventoryPage } from '@/pages/InventoryPage'
import { ReservationsPage } from '@/pages/ReservationsPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { CustomersPage } from '@/pages/CustomersPage'
import { PackagesPage } from '@/pages/PackagesPage'
import { PaymentsPage } from '@/pages/PaymentsPage'
import { TasksPage } from '@/pages/TasksPage'
import { TeamPage } from '@/pages/TeamPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { ReportsPage } from '@/pages/ReportsPage'
import { AccessDeniedPage } from '@/pages/AccessDeniedPage'
import { resumeSession, type UserRole } from '@/lib/api'

function ProtectedRoutes() {
  const [status, setStatus] = useState<'checking' | 'authenticated' | 'guest'>('checking')

  useEffect(() => {
    resumeSession()
      .then((user) => {
        sessionStorage.setItem('party-manager-user', JSON.stringify(user))
        setStatus('authenticated')
      })
      .catch(() => {
        sessionStorage.removeItem('party-manager-user')
        setStatus('guest')
      })
  }, [])

  if (status === 'checking') return <main className="mx-auto max-w-7xl p-6"><LoadingState label="A verificar sessão..." /></main>
  if (status === 'guest') return <Navigate to="/login" replace />

  return <Outlet />
}

function CompanyOwnerRoutes() {
  const user = JSON.parse(sessionStorage.getItem('party-manager-user') || '{}') as {
    role?: UserRole
  }

  if (user.role !== 'COMPANY_OWNER') return <AccessDeniedPage />
  return <Outlet />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/registro-empresa"
        element={<RegistroEmpresaPage />}
      />
      {/* Rotas Protegidas pelo Layout Principal */}
      <Route element={<ProtectedRoutes />}>
        <Route path="/registro-colaborador" element={<RegistroColaboradorPage />} />
        <Route element={<AppLayout />}>
        <Route
          path="/dashboard"
          element={<DashboardPage />}
        />
        <Route 
          path="/inventario" 
          element={<InventoryPage />} 
        />
        <Route
          path="/reservas"
          element={<ReservationsPage />}
        />
        <Route path="/clientes" element={<CustomersPage />} />
        <Route path="/pacotes" element={<PackagesPage />} />
        <Route path="/tarefas" element={<TasksPage />} />
        <Route element={<CompanyOwnerRoutes />}>
          <Route path="/pagamentos" element={<PaymentsPage />} />
          <Route path="/financeiro" element={<ReportsPage />} />
          <Route path="/equipa" element={<TeamPage />} />
          <Route path="/definicoes" element={<SettingsPage />} />
        </Route>
        </Route>
      </Route>

      {/* Rota Fallback para URLs inválidas */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
