import { Navigate } from 'react-router'
import { getToken } from '../api.ts'
import PasswordForm from '../components/PasswordForm.tsx'
import SensorsAdmin from '../components/SensorsAdmin.tsx'
import SeriesAdmin from '../components/SeriesAdmin.tsx'

export default function AdminPage() {
  if (!getToken()) {
    return <Navigate to="/login" replace />
  }

  return (
    <>
      <h1>Administration</h1>
      <section>
        <h2>Series</h2>
        <SeriesAdmin />
      </section>
      <section>
        <h2>Sensors</h2>
        <SensorsAdmin />
      </section>
      <section>
        <h2>Password</h2>
        <PasswordForm />
      </section>
    </>
  )
}
