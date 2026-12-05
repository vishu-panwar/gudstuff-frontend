import { apiFetch } from './api'
import type { User, AuthResponse } from '../types/auth.types'

export async function register(
  name: string,
  email: string,
  password: string
): Promise<{ message: string }> {
  const response = await apiFetch<AuthResponse<{ id: string; name: string; email: string; isEmailVerified: boolean }>>(
    '/auth/register',
    {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }
  )
  return { message: response.message }
}

export async function login(
  email: string,
  password: string
): Promise<User> {
  const response = await apiFetch<AuthResponse<{ user: User }>>(
    '/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }
  )
  return response.data.user
}

export async function logout(): Promise<void> {
  await apiFetch('/auth/logout', {
    method: 'POST',
  })
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    const response = await apiFetch<AuthResponse<{ user: User }>>('/users/me')
    return response.data.user
  } catch (error) {
    // 401 means not authenticated, return null
    return null
  }
}

export async function verifyEmail(token: string): Promise<{ message: string }> {
  const response = await apiFetch<AuthResponse<any>>(
    '/auth/verify-email',
    {
      method: 'POST',
      body: JSON.stringify({ token }),
    }
  )
  return { message: response.message }
}

export async function resendVerification(email: string): Promise<{ message: string }> {
  const response = await apiFetch<AuthResponse<any>>(
    '/auth/resend-verification',
    {
      method: 'POST',
      body: JSON.stringify({ email }),
    }
  )
  return { message: response.message }
}

export async function forgotPassword(email: string): Promise<{ message: string }> {
  const response = await apiFetch<AuthResponse<any>>(
    '/auth/forgot-password',
    {
      method: 'POST',
      body: JSON.stringify({ email }),
    }
  )
  return { message: response.message }
}

export async function resetPassword(
  token: string,
  password: string
): Promise<{ message: string }> {
  const response = await apiFetch<AuthResponse<any>>(
    '/auth/reset-password',
    {
      method: 'POST',
      body: JSON.stringify({ token, password }),
    }
  )
  return { message: response.message }
}


export async function verifyEmailWithOTP(email: string, otp: string): Promise<{ message: string }> {
  const response = await apiFetch<AuthResponse<any>>(
    '/auth/verify-email-otp',
    {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    }
  )
  return { message: response.message }
}

export async function resendOTP(email: string): Promise<{ message: string }> {
  const response = await apiFetch<AuthResponse<any>>(
    '/auth/resend-otp',
    {
      method: 'POST',
      body: JSON.stringify({ email }),
    }
  )
  return { message: response.message }
}
