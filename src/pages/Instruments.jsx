import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import MyOrders from '../components/MyOrders'
import { som } from '../money'
import { useCatalog } from '../context/CatalogContext'

export default function Instruments() {
  const { instruments, loading, error, reload } = useCatalog()
  const [q, setQ] = useState('')

  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return instruments
    return instruments.filter(
      (i) =>
        i.name.toLowerCase().includes(s) ||
        i.brands.some((b) => b.name.toLowerCase().includes(s)),
    )
  }, [q, instruments])

  return (
    <div className="catalog">
      <div className="searchbar">
        <form onSubmit={(e) => e.preventDefault()}>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Поиск инструмента или бренда"
            aria-label="Поиск"
          />
          <button type="submit" className="btn btn--white">Найти</button>
        </form>
      </div>

      {loading && <p className="empty">Загрузка каталога…</p>}
      {error && (
        <div className="empty">
          <p>{error}</p>
          <button className="btn btn--white" onClick={reload}>Повторить</button>
        </div>
      )}
      {!loading && !error && list.length === 0 && (
        <p className="empty">Ничего не найдено. Попробуйте другое слово.</p>
      )}

      <MyOrders />
      <div className="cards">
      {list.map((i) => (
        <section key={i.slug} className="cat" style={{ backgroundImage: `url(${i.image})` }}>
          <div className="cat__shade" />
          <div className="cat__content">
            <h2>{i.name}</h2>
            <p className="cat__count">В наличии: {i.total} шт.</p>
            <p className="price">от {som(Math.min(...i.brands.map((b) => b.price)))}</p>
            <p className="cat__brands">Бренды: {i.brands.map((b) => b.name).join(', ')}</p>
            <p className="cat__text">{i.text}</p>
            <Link to={`/instruments/${i.slug}`} className="btn btn--white">Купить</Link>
          </div>
        </section>
      ))}
      </div>
    </div>
  )
}
