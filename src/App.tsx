import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { LoginPage } from '@/pages/LoginPage'
import { PanelPage } from '@/pages/PanelPage'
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
import { ReportsPage } from '@/pages/ReportsPage'
import { SettingsPage } from '@/pages/SettingsPage'

function ProtectedRoutes() {
  const isAuthenticated =
    sessionStorage.getItem('party-manager-authenticated') === 'true'

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <AppLayout />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/registro-empresa"
        element={<RegistroEmpresaPage />}
      />
      <Route
        path="/registro-colaborador"
        element={<RegistroColaboradorPage />}
      />
      
      {/* Rotas Protegidas pelo Layout Principal */}
      <Route element={<ProtectedRoutes />}>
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
        <Route path="/pagamentos" element={<PaymentsPage />} />
        <Route path="/tarefas" element={<TasksPage />} />
        <Route path="/equipa" element={<TeamPage />} />
        <Route path="/relatorios" element={<ReportsPage />} />
        <Route path="/definicoes" element={<SettingsPage />} />
      </Route>

      {/* Rota Fallback para URLs inválidas */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
