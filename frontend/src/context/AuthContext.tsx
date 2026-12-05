import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import * as authService from '../services/auth.service'
import type { User, AuthContextType } from '../types/auth.types'

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Restore session on mount
    authService
      .getCurrentUser()
      .then((user) => {
        setUser(user)
      })
      .catch((err) => {
        console.error('Failed to restore session:', err)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const login = async (email: string, password: string): Promise<User> => {
    try {
      setError(null)
      const user = await authService.login(email, password)
      console.log('✅ Login successful, user data:', user)
      setUser(user)
      return user
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed'
      console.error('❌ Login failed:', message)
      setError(message)
      throw err
    }
  }

  const register = async (
    name: string,
    email: string,
    password: string
  ): Promise<{ message: string }> => {
    try {
      setError(null)
      const result = await authService.register(name, email, password)
      // Do NOT auto-login after registration (email verification required)
      return result
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Registration failed'
      setError(message)
      throw err
    }
  }

  const logout = async (): Promise<void> => {
    try {
      setError(null)
      await authService.logout()
      setUser(null)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Logout failed'
      setError(message)
      throw err
    }
  }

  const clearError = () => {
    setError(null)
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, error, login, register, logout, clearError }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
