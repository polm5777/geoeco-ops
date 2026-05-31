import { useSessionStore } from '@/shared/store/session-store'

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:4000/api'

export class ApiError extends Error {
  readonly status: number

  constructor(
    message: string,
    status: number,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function buildHeaders(body: BodyInit | undefined) {
  const token = useSessionStore.getState().accessToken
  const headers = new Headers()

  if (!(body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  return headers
}

function extractErrorMessage(payload: unknown, fallback: string) {
  if (payload && typeof payload === 'object' && 'message' in payload) {
    const message = (payload as { message: unknown }).message
    if (typeof message === 'string') {
      return message
    }

    if (Array.isArray(message)) {
      return message.filter((item): item is string => typeof item === 'string').join('. ')
    }
  }

  return fallback
}

export async function apiRequest<T>(path: string, init: RequestInit = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: buildHeaders(init.body ?? undefined),
  })

  const rawText = await response.text()
  const payload = rawText ? (JSON.parse(rawText) as unknown) : null

  if (!response.ok) {
    throw new ApiError(extractErrorMessage(payload, 'Ошибка запроса к серверу'), response.status)
  }

  return payload as T
}

export function buildAssetUrl(path: string) {
  if (/^https?:\/\//i.test(path)) {
    return path
  }

  const backendOrigin = API_BASE_URL.replace(/\/api\/?$/, '')
  return `${backendOrigin}${path.startsWith('/') ? path : `/${path}`}`
}
