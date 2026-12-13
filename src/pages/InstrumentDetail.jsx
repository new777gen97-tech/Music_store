import { lazy, Suspense } from 'react'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useCatalog } from '../context/CatalogContext'
import { useAuth } from '../context/AuthContext'
import { som } from '../money'
import { useCart } from '../context/CartContext'

const Instrument3D = lazy(() => import('../components/Instrument3D'))

export default function InstrumentDetail() {
  const { slug } = useParams()
  const { instruments, loading, error: loadError, reload } = useCatalog()
  const { add, error, clearError } = useCart()
  const { user } = useAuth()
  const [needAuth, setNeedAuth] = useState(false)
  const [view, setView] = useState(null)
  const [added, setAdded] = useState(null)
  const timer = useRef(null)
  const item = instruments.find((i) => i.slug === slug)

  useEffect(() => {
    clearError()
    return () => clearTimeout(timer.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug])

  if (loading) return <div className="page"><p className="muted">Загрузка…</p></div>

  if (loadError) {
    return (
      <div className="page">
        <h1>Не удалось загрузить каталог</h1>
        <p className="muted">{loadError}</p>
        <button className="btn btn--white" onClick={reload}>Повторить</button>
      </div>
    )
  }

  if (!item) {
    return (
      <div className="page">
        <h1>Инструмент не найден</h1>
        <Link to="/instruments" className="btn btn--white">К каталогу</Link>
      </div>
    )
  }

  const onAdd = async (brand) => {
    if (!user) { setNeedAuth(true); return }
    const ok = await add(item.slug, brand)
    if (ok) {
      setAdded(brand)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setAdded(null), 1200)
    }
  }

  return (
    <div className="detail">
      <div className="detail__hero" style={{ backgroundImage: `url(${item.image})` }}>
        <div className="cat__shade" />
        <div className="detail__title">
          <Link to="/instruments" className="back">← Все инструменты</Link>
          <h1>{item.name}</h1>
          <p>Всего в наличии: {item.total} шт.</p>
        </div>
      </div>

      <div className="page">
        <h2>Бренды</h2>
        {needAuth && !user && <p className="error">Чтобы добавить в корзину, <Link to="/auth">авторизуйтесь</Link>.</p>}
        {error && <p className="error">{error}</p>}
        <ul className="brands">
          {item.brands.map((b) => (
            <li key={b.name}>
              <div>
                <strong>{b.name}</strong>
                <span>{b.count} шт. в наличии</span>
                <b className="price">{som(b.price)}</b>
              </div>
              <div className="actions">
              <button className="btn btn--white" onClick={() => onAdd(b.name)}>
                {added === b.name ? 'Добавлено ✓' : 'Добавить в корзину'}
              </button>
              </div>
            </li>
          ))}
        </ul>
        {view && <Suspense fallback={<p>Загрузка 3D…</p>}><Instrument3D slug={slug} brand={view} index={item.brands.findIndex((b) => b.name === view)} onClose={() => setView(null)} /></Suspense>}
      </div>
    </div>
  )
}
