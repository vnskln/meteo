import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useMutation } from '@tanstack/react-query'
import { ApiError, getToken, login } from '../api.ts'

export default function LoginPage() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState('')

  const mutation = useMutation({
    mutationFn: () => login(username, password),
    onSuccess: () => navigate('/admin'),
  })

  if (getToken()) {
    return <Navigate to="/admin" replace />
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!username.trim() || !password) {
      setFormError('Enter username and password.')
      return
    }
    setFormError('')
    mutation.mutate()
  }

  let error = formError
  if (!error && mutation.error) {
    error =
      mutation.error instanceof ApiError && mutation.error.status === 401
        ? 'Incorrect username or password.'
        : mutation.error.message
  }

  return (
    <>
      <h1>Log in</h1>
      <form onSubmit={handleSubmit} noValidate>
        <p>
          <label htmlFor="username">Username</label>
          <br />
          <input
            id="username"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
        </p>
        <p>
          <label htmlFor="password">Password</label>
          <br />
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </p>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </>
  )
}
