export type Series = {
  id: number
  name: string
  minValue: number
  maxValue: number
  color: string
  icon?: string | null
  unit?: string | null
}

export type SeriesInput = Omit<Series, 'id'>

export type Measurement = {
  id: number
  seriesId: number
  sensorId?: number
  value: number
  timestamp: string
}

export type TimeRange = {
  from: string
  to?: string
}

export type Sensor = {
  id: number
  name: string
  seriesId: number
  createdAt: string
}

export type SensorInput = {
  name: string
  seriesId: number
}

export type SensorCreated = Sensor & { apiKey: string }

const TOKEN_KEY = 'token'

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY)
}

function saveToken(token: string) {
  sessionStorage.setItem(TOKEN_KEY, token)
}

function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY)
}

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function problemMessage(response: Response) {
  try {
    const problem = await response.json()
    if (problem.errors?.length) {
      return problem.errors
        .map((e: { field: string; message: string }) => `${e.field}: ${e.message}`)
        .join(', ')
    }
    return problem.detail ?? problem.title ?? `Error ${response.status}`
  } catch {
    return `Error ${response.status}`
  }
}

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  const response = await fetch(path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (response.status === 401 && token) {
    clearToken()
    window.location.assign('/login')
  }
  if (!response.ok) {
    throw new ApiError(response.status, await problemMessage(response))
  }
  if (response.status === 204) {
    return undefined as T
  }
  return response.json()
}

export function getSeries() {
  return request<Series[]>('/api/series')
}

export function getMeasurements(range: TimeRange) {
  const params = new URLSearchParams({ from: range.from, sort: '-timestamp', limit: '10000' })
  if (range.to) {
    params.set('to', range.to)
  }
  return request<Measurement[]>(`/api/measurements?${params}`)
}

export async function login(username: string, password: string) {
  const response = await request<{ accessToken: string }>('/api/auth/login', 'POST', {
    username,
    password,
  })
  saveToken(response.accessToken)
}

export async function logout() {
  try {
    await request<void>('/api/auth/logout', 'POST')
  } finally {
    clearToken()
  }
}

export function changePassword(currentPassword: string, newPassword: string) {
  return request<void>('/api/auth/password', 'PUT', { currentPassword, newPassword })
}

export function createSeries(input: SeriesInput) {
  return request<Series>('/api/series', 'POST', input)
}

export function updateSeries(id: number, input: SeriesInput) {
  return request<Series>(`/api/series/${id}`, 'PUT', input)
}

export function deleteSeries(id: number) {
  return request<void>(`/api/series/${id}`, 'DELETE')
}

export function getSensors() {
  return request<Sensor[]>('/api/sensors')
}

export function createSensor(input: SensorInput) {
  return request<SensorCreated>('/api/sensors', 'POST', input)
}

export function deleteSensor(id: number) {
  return request<void>(`/api/sensors/${id}`, 'DELETE')
}
