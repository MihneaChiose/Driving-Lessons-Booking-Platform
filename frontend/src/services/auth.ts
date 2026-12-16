// src/services/auth.ts
import { apiFetch } from './api'

export type UserRole = 'student' | 'instructor' | 'school_admin'
export type AccountType = 'user' | 'school'

export type AuthUser =
  | { accountType: 'user'; id: number; email: string; role: Exclude<UserRole, 'school_admin'> }
  | { accountType: 'school'; schoolId: number; email: string; role: 'school_admin' }

export type AuthResponse = {
  message: string
  token: string
  user: AuthUser
}

export async function login(email: string, password: string) {
  return apiFetch<AuthResponse>(
    '/api/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ email, password })
    },
    { auth: false } // la login nu ai token
  )
}

export function persistAuth(data: AuthResponse) {
  localStorage.setItem('token', data.token)
  localStorage.setItem('userRole', data.user.role)

  // Pentru router guards
  localStorage.setItem('accountType', data.user.accountType)

  // Optional: tot user-ul
  localStorage.setItem('user', JSON.stringify(data.user))
}
