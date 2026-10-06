import { Navigate, Route, Routes } from 'react-router-dom'
import { LoginPage } from '@/pages/LoginPage'
import { RegistroColaboradorPage } from '@/pages/RegistroColaboradorPage'
import { RegistroEmpresaPage } from '@/pages/RegistroEmpresaPage'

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
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App 