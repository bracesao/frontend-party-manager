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
        <Route
          path="/tarefas"
          element={
            <PanelPage
              title="Tarefas"
              description="Organize o trabalho da equipa para cada evento."
            />
          }
        />
        <Route
          path="/equipa"
          element={
            <PanelPage
              title="Equipa"
              description="Gira os colaboradores e as suas responsabilidades."
            />
          }
        />
        <Route
          path="/relatorios"
          element={
            <PanelPage
              title="Relatórios"
              description="Analise o desempenho e os resultados dos seus eventos."
            />
          }
        />
        <Route
          path="/definicoes"
          element={
            <PanelPage
              title="Definições"
              description="Configure as preferências da sua conta."
            />
          }
        />
      </Route>

      {/* Rota Fallback para URLs inválidas */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
} 