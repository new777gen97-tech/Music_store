// Все запросы к FastAPI. В режиме разработки /api проксируется на порт 8000 (см. vite.config.js)
async function request(path, options = {}) {
  let res
  try {
    res = await fetch(`/api${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    })
  } catch {
    throw new Error('Нет связи с сервером. Запущен ли бэкенд (uvicorn main:app --reload)?')
  }
  if (!res.ok) {
    let message = 'Ошибка сервера'
    try {
      const data = await res.json()
      if (typeof data.detail === 'string') message = data.detail
    } catch { /* ответ не JSON */ }
    throw new Error(message)
  }
  return res.json()
}

const body = (data) => ({ body: JSON.stringify(data) })

export const api = {
  instruments: () => request('/instruments'),
  cart: (id) => request(`/cart/${id}`),
  addToCart: (id, slug, brand) =>
    request(`/cart/${id}/items`, { method: 'POST', ...body({ slug, brand, qty: 1 }) }),
  setQty: (id, slug, brand, qty) =>
    request(`/cart/${id}/items`, { method: 'PUT', ...body({ slug, brand, qty }) }),
  clearCart: (id) => request(`/cart/${id}`, { method: 'DELETE' }),
  telegramLogin: (data) => request('/auth/telegram', { method: 'POST', ...body(data) }),
  order: (t, data) => request('/orders', { headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` }, method: 'POST', ...body(data) }),
  orders: (t) => request('/orders', { headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` } }),
  googleLogin: (credential) => request('/auth/google', { method: 'POST', ...body({ credential }) }),
}
