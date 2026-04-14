import { create } from 'zustand'

interface AuthState {
  isAuthenticated: boolean
  user: { name: string; email: string } | null
  login: (email: string, password: string) => boolean
  logout: () => void
  init: () => void
}

const STORAGE_KEY = 'planet_auth'

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  user: null,

  init: () => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const data = JSON.parse(stored)
        set({ isAuthenticated: true, user: data.user })
      } catch {
        localStorage.removeItem(STORAGE_KEY)
      }
    }
  },

  login: (email: string, password: string) => {
    if (email && password.length >= 4) {
      const name = email.split('@')[0]
      const user = { name, email }
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ user }))
      set({ isAuthenticated: true, user })
      return true
    }
    return false
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEY)
    set({ isAuthenticated: false, user: null })
  },
}))
