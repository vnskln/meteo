import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ApiError, createSeries, updateSeries, type Series, type SeriesInput } from '../api.ts'
import { POINT_STYLES } from '../format.ts'

type Props = {
  series: Series | null
  onDone: () => void
}

export default function SeriesForm({ series, onDone }: Props) {
  const queryClient = useQueryClient()
  const [name, setName] = useState(series ? series.name : '')
  const [minValue, setMinValue] = useState(series ? String(series.minValue) : '')
  const [maxValue, setMaxValue] = useState(series ? String(series.maxValue) : '')
  const [unit, setUnit] = useState(series?.unit ?? '')
  const [color, setColor] = useState(series ? series.color : '#1a56db')
  const [icon, setIcon] = useState(series?.icon ?? '')
  const [formError, setFormError] = useState('')

  const mutation = useMutation({
    mutationFn: (input: SeriesInput) =>
      series ? updateSeries(series.id, input) : createSeries(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['series'] })
      onDone()
    },
  })

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim() || minValue === '' || maxValue === '') {
      setFormError('Enter name, min and max.')
      return
    }
    if (Number(minValue) >= Number(maxValue)) {
      setFormError('Min must be lower than max.')
      return
    }
    setFormError('')
    mutation.mutate({
      name: name.trim(),
      minValue: Number(minValue),
      maxValue: Number(maxValue),
      color,
      icon: icon || null,
      unit: unit.trim() || null,
    })
  }

  let error = formError
  if (!error && mutation.error) {
    error =
      mutation.error instanceof ApiError && mutation.error.status === 409
        ? 'This range would exclude measurements already saved in the series.'
        : mutation.error.message
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <fieldset>
        <legend>{series ? `Edit ${series.name}` : 'Add series'}</legend>
        <label>
          Name{' '}
          <input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>
          Min{' '}
          <input
            type="number"
            step="any"
            value={minValue}
            onChange={(e) => setMinValue(e.target.value)}
          />
        </label>
        <label>
          Max{' '}
          <input
            type="number"
            step="any"
            value={maxValue}
            onChange={(e) => setMaxValue(e.target.value)}
          />
        </label>
        <label>
          Unit <input value={unit} maxLength={20} onChange={(e) => setUnit(e.target.value)} />
        </label>
        <label>
          Color <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
        </label>
        <label>
          Point{' '}
          <select value={icon} onChange={(e) => setIcon(e.target.value)}>
            <option value="">Automatic</option>
            {POINT_STYLES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" disabled={mutation.isPending}>
          {series ? 'Save' : 'Add'}
        </button>
        {series && (
          <button type="button" onClick={onDone}>
            Cancel
          </button>
        )}
        {error && <p role="alert">{error}</p>}
      </fieldset>
    </form>
  )
}
