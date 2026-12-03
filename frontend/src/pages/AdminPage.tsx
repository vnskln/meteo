import { Navigate } from 'react-router'
import { getToken } from '../api.ts'

export default function AdminPage() {
  if (!getToken()) {
    return <Navigate to="/login" replace />
  }

  return <h1>Administration</h1>
}
