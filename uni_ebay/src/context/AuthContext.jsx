import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem('user')) || null
  )

  const [token, setToken] = useState(
    localStorage.getItem('token') || null
  )
const updateUser = (updatedUser) => {
  setUser(updatedUser)
  localStorage.setItem('user', JSON.stringify(updatedUser))
}
  // FIXED: token comes first, user second
  const login = (tokenData, userData) => {
    setUser(userData)
    setToken(tokenData)

    localStorage.setItem('user', JSON.stringify(userData))
    localStorage.setItem('token', tokenData)
  }

  const logout = useCallback(() => {
    setUser(null)
    setToken(null)

    localStorage.removeItem('user')
    localStorage.removeItem('token')
  }, [])

  // A login is valid for 7 days. Ask the API whether the saved one still works. Without
  // this, the dashboard would just look empty after 7 days instead of asking for a login.
  useEffect(() => {
    if (!token) return
    let stillWanted = true // false as soon as there is a newer login

    api.get('/users/profile', { headers: { Authorization: `Bearer ${token}` } })
      .catch((err) => {
        if (stillWanted && err.response?.status === 401) logout()
      })

    return () => { stillWanted = false }
  }, [token, logout])

  return (
    <AuthContext.Provider value={{ user, token, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)