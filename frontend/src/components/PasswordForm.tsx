import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { ApiError, changePassword } from '../api.ts'

export default function PasswordForm() {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [repeatPassword, setRepeatPassword] = useState('')
  const [formError, setFormError] = useState('')

  const mutation = useMutation({
    mutationFn: () => changePassword(currentPassword, newPassword),
    onSuccess: () => {
      setCurrentPassword('')
      setNewPassword('')
      setRepeatPassword('')
    },
  })

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!currentPassword) {
      setFormError('Enter the current password.')
      return
    }
    if (newPassword.length < 8) {
      setFormError('The new password must have at least 8 characters.')
      return
    }
    if (newPassword !== repeatPassword) {
      setFormError('The new passwords do not match.')
      return
    }
    setFormError('')
    mutation.mutate()
  }

  let error = formError
  if (!error && mutation.error) {
    error =
      mutation.error instanceof ApiError && mutation.error.status === 403
        ? 'The current password is incorrect.'
        : mutation.error.message
  }

  return (
    <form className="stack" onSubmit={handleSubmit} noValidate>
      <label>
        Current password
        <input
          type="password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
        />
      </label>
      <label>
        New password
        <input
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
      </label>
      <label>
        Repeat new password
        <input
          type="password"
          autoComplete="new-password"
          value={repeatPassword}
          onChange={(e) => setRepeatPassword(e.target.value)}
        />
      </label>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {mutation.isSuccess && !error && <p role="status">Password changed.</p>}
      <button type="submit" disabled={mutation.isPending}>
        Change password
      </button>
    </form>
  )
}
