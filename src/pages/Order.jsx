import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../api'
import MyOrders from '../components/MyOrders'
import { useAuth } from '../context/AuthContext'
import { useCatalog } from '../context/CatalogContext'
import { som } from '../money'

function OrderForm() {
  const { user } = useAuth()
  const { instruments } = useCatalog()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [f, setF] = useState({ slug: params.get('slug') || '', brand: params.get('brand') || '', qty: 1, payment: 'mbank', city: 'Бишкек', address: '' })
  const [quote, setQuote] = useState(null)
  const [error, setError] = useState('')
  const item = instruments.find((i) => i.slug === f.slug)
  const set = (patch) => { setF({ ...f, ...patch }); setQuote(null) }

  if (!user?.token) return <div className="page"><h1>Заказ</h1><p>Чтобы заказать, <Link to="/auth">авторизуйтесь</Link>. Если вы уже вошли, нажмите «Выйти» и войдите снова.</p></div>

  const send = async (e, confirm) => {
    e.preventDefault()
    setError('')
    try {
      setQuote(await api.order(user.token, { ...f, qty: Number(f.qty), confirm }))
      if (confirm) navigate('/order?tab=saved')
    } catch (err) { setError(err.message) }
  }

  return (
    <form className="page order" onSubmit={(e) => send(e, false)}>
      <h1>Бланк заказа</h1>
      <label>Инструмент
        <select required value={f.slug} onChange={(e) => set({ slug: e.target.value, brand: '' })}>
          <option value="">Выберите</option>
          {instruments.map((i) => <option key={i.slug} value={i.slug}>{i.name}</option>)}
        </select>
      </label>
      <label>Бренд
        <select required value={f.brand} onChange={(e) => set({ brand: e.target.value })}>
          <option value="">Выберите</option>
          {item?.brands.map((b) => <option key={b.name} value={b.name}>{b.name}, {som(b.price)}</option>)}
        </select>
      </label>
      <label>Сколько штук<input type="number" min="1" max="99" required value={f.qty} onChange={(e) => set({ qty: e.target.value })} /></label>
      <div className="pay">
        {[['mbank', 'MBANK'], ['obank', 'О!Банк']].map(([id, name]) => (
          <button type="button" key={id} className={f.payment === id ? 'on' : ''} onClick={() => set({ payment: id })}>
            <img src={`/img/${id}.png`} alt="" onError={(e) => { e.currentTarget.hidden = true }} />{name}
          </button>
        ))}
      </div>
      <label>Город<input required minLength="2" value={f.city} onChange={(e) => set({ city: e.target.value })} /></label>
      <label>Адрес<input required minLength="5" value={f.address} onChange={(e) => set({ address: e.target.value })} /></label>
      {error && <p className="error">{error}</p>}
      {quote ? (
        <>
          <p>Доставка примерно: <b>{quote.days}</b> ({som(quote.delivery)})<br />Итого: <b className="price">{som(quote.total)}</b></p>
          <button type="button" className="btn btn--white" onClick={(e) => send(e, true)}>Подтвердить заказ</button>
        </>
      ) : <button className="btn btn--white">Рассчитать</button>}
    </form>
  )
}

export default function Order() {
  const [params, setParams] = useSearchParams()
  const { user } = useAuth()
  const tab = params.get('tab') || (params.get('slug') ? 'new' : '')
  const button = (id, text) => (
    <button type="button" className={`btn ${tab === id ? 'btn--white' : 'btn--ghost'}`} onClick={() => setParams({ tab: id })}>{text}</button>
  )

  return (
    <div className="order-page">
      <div className="order-tabs">
        {button('new', 'Создать заявку')}
        {button('saved', 'Сохранённые заявки')}
      </div>
      {tab === 'new' && <OrderForm />}
      {tab === 'saved' && (user?.token
        ? <MyOrders empty="Заявок пока нет." />
        : <p className="order-note">Чтобы увидеть заявки, <Link to="/auth">авторизуйтесь</Link>.</p>)}
    </div>
  )
}
