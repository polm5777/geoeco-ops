import { apiRequest } from '@/services/api-client'
import type { User, UserRole } from '@/shared/types/domain'

export interface AuthResponse {
  accessToken: string
  user: User
}

export interface RegisterPayload {
  username: string
  email: string
  password: string
  name: string
  role: UserRole
  title: string
  team?: string
  location?: string
}

export const authService = {
  login(username: string, password: string) {
    return apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        username,
        password,
      }),
    })
  },

  register(payload: RegisterPayload) {
    return apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  me() {
    return apiRequest<User>('/auth/me')
  },
}
