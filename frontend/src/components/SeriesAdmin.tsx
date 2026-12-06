import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { deleteSeries, getSeries, type Series } from '../api.ts'
import SeriesForm from './SeriesForm.tsx'

export default function SeriesAdmin() {
  const queryClient = useQueryClient()
  const series = useQuery({ queryKey: ['series'], queryFn: getSeries })
  const [editing, setEditing] = useState<Series | null>(null)
  const [formVersion, setFormVersion] = useState(0)

  const deletion = useMutation({
    mutationFn: deleteSeries,
    onSuccess: () => queryClient.invalidateQueries(),
  })

  function closeForm() {
    setEditing(null)
    setFormVersion(formVersion + 1)
  }

  function handleDelete(s: Series) {
    if (window.confirm(`Delete ${s.name} with all its measurements and sensors?`)) {
      if (editing?.id === s.id) {
        closeForm()
      }
      deletion.mutate(s.id)
    }
  }

  return (
    <>
      {series.isPending && <p role="status">Loading…</p>}
      {series.isError && (
        <p role="alert" className="error">
          Could not load series: {series.error.message}
        </p>
      )}
      {deletion.isError && (
        <p role="alert" className="error">
          Could not delete series: {deletion.error.message}
        </p>
      )}

      {series.data && (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Range</th>
                <th scope="col">Color</th>
                <th scope="col">Point</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {series.data.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>
                    {s.minValue} to {s.maxValue} {s.unit}
                  </td>
                  <td>{s.color}</td>
                  <td>{s.icon ?? 'automatic'}</td>
                  <td>
                    <button type="button" onClick={() => setEditing(s)}>
                      Edit {s.name}
                    </button>{' '}
                    <button
                      type="button"
                      disabled={deletion.isPending}
                      onClick={() => handleDelete(s)}
                    >
                      Delete {s.name}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <SeriesForm
        key={`${editing?.id ?? 'new'}-${formVersion}`}
        series={editing}
        onDone={closeForm}
      />
    </>
  )
}
