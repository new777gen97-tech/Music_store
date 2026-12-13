import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../api'

const CatalogContext = createContext(null)

export function CatalogProvider({ children }) {
  const [state, setState] = useState({ instruments: [], loading: true, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    api
      .instruments()
      .then((instruments) => {
        if (!cancelled) setState({ instruments, loading: false, error: null })
      })
      .catch((e) => {
        if (!cancelled) setState({ instruments: [], loading: false, error: e.message })
      })
    return () => {
      cancelled = true
    }
  }, [attempt])

  const reload = () => {
    setState((s) => ({ ...s, loading: true, error: null }))
    setAttempt((n) => n + 1)
  }

  return <CatalogContext.Provider value={{ ...state, reload }}>{children}</CatalogContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCatalog = () => useContext(CatalogContext)
