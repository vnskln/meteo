import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createSensor,
  deleteSensor,
  getSensors,
  getSeries,
  type Sensor,
  type SensorCreated,
} from '../api.ts'
import { timeFormat } from '../format.ts'

export default function SensorsAdmin() {
  const queryClient = useQueryClient()
  const sensors = useQuery({ queryKey: ['sensors'], queryFn: getSensors })
  const series = useQuery({ queryKey: ['series'], queryFn: getSeries })
  const [name, setName] = useState('')
  const [seriesId, setSeriesId] = useState('')
  const [formError, setFormError] = useState('')
  const [created, setCreated] = useState<SensorCreated | null>(null)
  const [copied, setCopied] = useState(false)

  const registration = useMutation({
    mutationFn: createSensor,
    onSuccess: (sensor) => {
      setCreated(sensor)
      setCopied(false)
      setName('')
      setSeriesId('')
      queryClient.invalidateQueries({ queryKey: ['sensors'] })
    },
  })

  const deregistration = useMutation({
    mutationFn: deleteSensor,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sensors'] }),
  })

  const seriesNames = new Map(series.data?.map((s) => [s.id, s.name]))

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim() || seriesId === '') {
      setFormError('Enter name and choose a series.')
      return
    }
    setFormError('')
    registration.mutate({ name: name.trim(), seriesId: Number(seriesId) })
  }

  async function copyKey() {
    if (created) {
      await navigator.clipboard.writeText(created.apiKey)
      setCopied(true)
    }
  }

  function handleDeregister(sensor: Sensor) {
    if (window.confirm(`Deregister ${sensor.name}? Its key will stop working.`)) {
      deregistration.mutate(sensor.id)
    }
  }

  const error = formError || registration.error?.message

  return (
    <>
      {sensors.isPending && <p role="status">Loading…</p>}
      {sensors.isError && (
        <p role="alert" className="error">
          Could not load sensors: {sensors.error.message}
        </p>
      )}
      {deregistration.isError && (
        <p role="alert" className="error">
          Could not deregister sensor: {deregistration.error.message}
        </p>
      )}
      {sensors.data?.length === 0 && <p>No sensors registered.</p>}

      {sensors.data && sensors.data.length > 0 && (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Series</th>
                <th scope="col">Registered</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sensors.data.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{seriesNames.get(s.seriesId) ?? s.seriesId}</td>
                  <td>{timeFormat.format(new Date(s.createdAt))}</td>
                  <td>
                    <button
                      type="button"
                      disabled={deregistration.isPending}
                      onClick={() => handleDeregister(s)}
                    >
                      Deregister {s.name}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <fieldset>
          <legend>Add sensor</legend>
          <label>
            Name{' '}
            <input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            Series{' '}
            <select value={seriesId} onChange={(e) => setSeriesId(e.target.value)}>
              <option value="">Choose series</option>
              {series.data?.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" disabled={registration.isPending}>
            Register
          </button>
          {error && <p role="alert">{error}</p>}
        </fieldset>
      </form>

      {created && (
        <div className="key-box" role="status">
          <p>API key of {created.name}. It is shown only once, copy it now:</p>
          <code>{created.apiKey}</code>
          <p>
            <button type="button" onClick={copyKey}>
              {copied ? 'Copied' : 'Copy key'}
            </button>{' '}
            <button type="button" onClick={() => setCreated(null)}>
              Hide
            </button>
          </p>
        </div>
      )}
    </>
  )
}
