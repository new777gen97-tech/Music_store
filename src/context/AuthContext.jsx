import { createContext, useContext, useState } from 'react'
import { api } from '../api'

const AuthContext = createContext(null)
const KEY = 'mis_user_v1'

function decodeJwt(token) {
  const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
  return JSON.parse(decodeURIComponent(escape(atob(payload))))
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null }
  })

  const save = (u) => {
    setUser(u)
    if (u) localStorage.setItem(KEY, JSON.stringify(u))
    else localStorage.removeItem(KEY)
  }

  // credential — это ID-токен, который вернул Google
  const loginWithGoogle = async (credential) => {
    try {
      const data = await api.googleLogin(credential)
      save(data.user)
    } catch {
      // Если бэкенд ещё не запущен, берём данные профиля из токена
      const p = decodeJwt(credential)
      save({ email: p.email, name: p.name, picture: p.picture })
    }
  }

  const loginWithTelegram = async (data) => save((await api.telegramLogin(data)).user)

  const logout = () => save(null)

  return (
    <AuthContext.Provider value={{ user, loginWithGoogle, loginWithTelegram, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
