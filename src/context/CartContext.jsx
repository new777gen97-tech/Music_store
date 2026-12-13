import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../api'

const CartContext = createContext(null)
const KEY = 'mis_cart_id'

function getCartId() {
  try {
    let id = localStorage.getItem(KEY)
    if (!id) {
      id = crypto.randomUUID()
      localStorage.setItem(KEY, id)
    }
    return id
  } catch {
    return 'session-' + Math.random().toString(36).slice(2, 14)
  }
}

const EMPTY = { items: [], count: 0 }

export function CartProvider({ children }) {
  const [cartId] = useState(getCartId)
  const [cart, setCart] = useState(EMPTY)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    api
      .cart(cartId)
      .then((c) => {
        if (!cancelled) setCart(c)
      })
      .catch(() => {
        /* корзина останется пустой, пока нет связи с сервером */
      })
    return () => {
      cancelled = true
    }
  }, [cartId])

  // Выполняет запрос к API и сохраняет актуальную корзину с сервера
  const run = async (request) => {
    try {
      setCart(await request())
      setError(null)
      return true
    } catch (e) {
      setError(e.message)
      return false
    }
  }

  const value = {
    items: cart.items,
    count: cart.count,
    total: cart.total,
    error,
    clearError: () => setError(null),
    add: (slug, brand) => run(() => api.addToCart(cartId, slug, brand)),
    setQty: (slug, brand, qty) => run(() => api.setQty(cartId, slug, brand, qty)),
    remove: (slug, brand) => run(() => api.setQty(cartId, slug, brand, 0)),
    clear: () => run(() => api.clearCart(cartId)),
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext)
