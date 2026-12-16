export class ApiError extends Error {
  status: number
  data: unknown

  constructor(message: string, status: number, data: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

export function getErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message
  }

  return fallback
}

function getResponseErrorMessage(
  data: unknown,
  fallback: string
): string {
  if (typeof data !== 'object' || data === null) {
    return fallback
  }

  if ('error' in data && typeof data.error === 'string') {
    return data.error
  }

  if ('message' in data && typeof data.message === 'string') {
    return data.message
  }

  return fallback
}

function joinUrl(base: string, path: string): string {
  const b = base.replace(/\/+$/, '')
  const p = path.startsWith('/') ? path : `/${path}`

  return `${b}${p}`
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  config?: { auth?: boolean }
): Promise<T> {
  const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
  const url = joinUrl(base, path)

  const headers = new Headers(options.headers || {})
  const wantsAuth = config?.auth !== false

  const hasBody = Boolean(options.body)
  const isFormData =
    typeof FormData !== 'undefined' && options.body instanceof FormData

  if (hasBody && !isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (wantsAuth && !headers.has('Authorization')) {
    const token = localStorage.getItem('token')

    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }
  }

  const res = await fetch(url, {
    ...options,
    headers
  })

  let data: unknown = null

  const contentType = res.headers.get('content-type') || ''

  try {
    if (contentType.includes('application/json')) {
      data = await res.json()
    } else {
      data = await res.text()
    }
  } catch {
    data = null
  }

  if (!res.ok) {
    const message = getResponseErrorMessage(
      data,
      `Request failed (${res.status})`
    )

    throw new ApiError(message, res.status, data)
  }

  return data as T
}
