import { useEffect, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import { som } from '../money'

export default function MyOrders({ empty }) {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  useEffect(() => {
    if (user?.token) api.orders(user.token).then(setOrders).catch(() => setOrders([]))
  }, [user])
  if (!user?.token) return null
  if (!orders.length) return empty ? <p className="order-note">{empty}</p> : null
  return (
    <section className="orders" id="orders">
      <h2>Мои заказы</h2>
      {orders.map((o) => (
        <article key={o.id}>
          <p><b>Заказ №{o.id}</b>: {o.slug}, {o.brand}, {o.qty} шт.<br />
            {o.payment === 'mbank' ? 'MBANK' : 'О!Банк'} · {o.city}, {o.address}<br />
            Доставка {o.days} · <b>{som(o.total)}</b></p>
          <a className="btn btn--white" href="https://t.me/vcdyu67t3" target="_blank" rel="noreferrer">Чат с продавцом</a>
        </article>
      ))}
    </section>
  )
}
