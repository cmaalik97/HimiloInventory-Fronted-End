import { createContext, useContext, useEffect, useState } from 'react'
import * as authApi from '../api/authApi'

const AuthContext = createContext(null)

function loadStoredUser() {
  try {
    const raw = localStorage.getItem('himilo-user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadStoredUser)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) {
      localStorage.setItem('himilo-user', JSON.stringify(user))
    } else {
      localStorage.removeItem('himilo-user')
    }
  }, [user])

  async function login(email, password) {
    setLoading(true)
    try {
      const response = await authApi.login(email, password)
      localStorage.setItem('himilo-token', response.token)
      const loggedInUser = {
        id: response.userId,
        name: response.name,
        email: response.email,
        role: response.role, // e.g. "ADMIN", "STOCKER", "BRANCH_MANAGER", "MANAGER", "RECEIVER_MANAGER"
        branchId: response.branchId,
        branchName: response.branchName,
      }
      setUser(loggedInUser)
      return loggedInUser
    } finally {
      setLoading(false)
    }
  }

  function logout() {
    localStorage.removeItem('himilo-token')
    localStorage.removeItem('himilo-user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}

// Maps the backend's SCREAMING_SNAKE_CASE role to the frontend route segment.
export const roleToRoute = {
  ADMIN: 'admin',
  STOCKER: 'stocker',
  BRANCH_MANAGER: 'branch-manager',
  MANAGER: 'manager',
  RECEIVER_MANAGER: 'receiver-manager',
}
