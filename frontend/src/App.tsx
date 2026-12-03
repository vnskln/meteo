import { NavLink, Outlet, Route, Routes, useNavigate } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { getToken, logout } from './api.ts'
import AdminPage from './pages/AdminPage.tsx'
import LoginPage from './pages/LoginPage.tsx'
import ReaderPage from './pages/ReaderPage.tsx'

function Layout() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  async function handleLogout() {
    try {
      await logout()
    } finally {
      queryClient.removeQueries({ queryKey: ['sensors'] })
      navigate('/')
    }
  }

  return (
    <>
      <header>
        <strong>Meteo</strong>
        <nav aria-label="Main">
          <NavLink to="/">Measurements</NavLink>
          <NavLink to="/admin">Admin</NavLink>
        </nav>
        {getToken() && (
          <button type="button" onClick={handleLogout}>
            Log out
          </button>
        )}
      </header>
      <main>
        <Outlet />
      </main>
      <footer>
        Data: <a href="https://open-meteo.com/">Open-Meteo</a>, CC BY 4.0
      </footer>
    </>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<ReaderPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="admin" element={<AdminPage />} />
      </Route>
    </Routes>
  )
}
