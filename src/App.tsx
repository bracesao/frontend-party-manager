import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { LoginPage } from '@/pages/LoginPage'
import { PanelPage } from '@/pages/PanelPage'
import { RegistroColaboradorPage } from '@/pages/RegistroColaboradorPage'
import { RegistroEmpresaPage } from '@/pages/RegistroEmpresaPage'

function ProtectedRoutes() {
  const isAuthenticated =
    sessionStorage.getItem('party-manager-authenticated') === 'true'

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <AppLayout />
}

function App() {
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
      <Route element={<ProtectedRoutes />}>
        <Route
          path="/dashboard"
          element={
            <PanelPage
              title="Dashboard"
              description="Tenha uma visão geral da operação dos seus eventos."
            />
          }
        />
        <Route
          path="/inventario"
          element={
            <PanelPage
              title="Inventário"
              description="Consulte e organize os materiais disponíveis."
            />
          }
        />
        <Route
          path="/reservas"
          element={
            <PanelPage
              title="Reservas"
              description="Acompanhe reservas e disponibilidade de equipamentos."
            />
          }
        />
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
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App 