import { useEffect, useMemo, useState } from 'react'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { getMeasurements, getSeries, type TimeRange } from '../api.ts'
import Filters from '../components/Filters.tsx'
import MeasurementsChart from '../components/MeasurementsChart.tsx'
import MeasurementsTable from '../components/MeasurementsTable.tsx'
import { lastHours, timeFormat } from '../format.ts'
import { toRows } from '../rows.ts'

export default function ReaderPage() {
  const [range, setRange] = useState<TimeRange>(() => lastHours(24))
  const [hiddenIds, setHiddenIds] = useState<number[]>([])
  const [selectedTime, setSelectedTime] = useState<number | null>(null)

  const series = useQuery({ queryKey: ['series'], queryFn: getSeries })
  const measurements = useQuery({
    queryKey: ['measurements', range],
    queryFn: () => getMeasurements(range),
    placeholderData: keepPreviousData,
  })

  const queryClient = useQueryClient()
  useEffect(() => {
    const source = new EventSource('/api/measurements/stream')
    const refresh = () => queryClient.invalidateQueries({ queryKey: ['measurements'] })
    source.onopen = refresh
    source.onmessage = refresh
    return () => source.close()
  }, [queryClient])

  const allSeries = useMemo(() => series.data ?? [], [series.data])
  const visible = useMemo(
    () => allSeries.filter((s) => !hiddenIds.includes(s.id)),
    [allSeries, hiddenIds],
  )
  const shown = useMemo(
    () => (measurements.data ?? []).filter((m) => !hiddenIds.includes(m.seriesId)),
    [measurements.data, hiddenIds],
  )
  const rows = useMemo(() => toRows(shown), [shown])
  const selected = rows.find((row) => row.time === selectedTime) ?? null

  function toggleRow(time: number) {
    setSelectedTime(time === selectedTime ? null : time)
  }

  function toggleSeries(id: number) {
    setHiddenIds(hiddenIds.includes(id) ? hiddenIds.filter((h) => h !== id) : [...hiddenIds, id])
  }

  return (
    <>
      <h1>Measurements</h1>

      <h2>Series</h2>
      <ul>
        {allSeries.map((s) => (
          <li key={s.id}>
            {s.name}: {s.minValue} to {s.maxValue} {s.unit}
          </li>
        ))}
      </ul>

      <Filters
        series={allSeries}
        hiddenIds={hiddenIds}
        range={range}
        onApply={setRange}
        onToggle={toggleSeries}
      />

      <h2>
        {timeFormat.format(new Date(range.from))} –{' '}
        {range.to ? timeFormat.format(new Date(range.to)) : 'now'}
      </h2>
      <button type="button" onClick={() => window.print()}>
        Print
      </button>

      {(series.isPending || measurements.isPending || measurements.isPlaceholderData) && (
        <p role="status">Loading…</p>
      )}
      {series.isError && (
        <p role="alert" className="error">
          Could not load series: {series.error.message}
        </p>
      )}
      {measurements.isError && (
        <p role="alert" className="error">
          Could not load measurements: {measurements.error.message}
        </p>
      )}
      {measurements.data?.length === 10000 && (
        <p role="alert" className="error">
          Too many results, only the newest 10000 are shown. Choose a shorter range.
        </p>
      )}
      {measurements.data && rows.length === 0 && <p>No measurements in this range.</p>}

      {rows.length > 0 && (
        <>
          <MeasurementsChart
            series={allSeries}
            visible={visible}
            measurements={shown}
            selected={selected}
          />

          <MeasurementsTable
            visible={visible}
            rows={rows}
            selectedTime={selectedTime}
            onSelect={toggleRow}
          />
        </>
      )}
    </>
  )
}
