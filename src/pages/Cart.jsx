import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { som } from '../money'
import { useCart } from '../context/CartContext'

export default function Cart() {
  const { items, setQty, remove, clear, count, total, error } = useCart()
  const { user } = useAuth()
  if (!user) return <div className="page"><h1>Корзина</h1><p className="muted">Сначала авторизуйтесь.</p></div>

  return (
    <div className="page">
      <h1>Корзина</h1>
      {error && <p className="error">{error}</p>}
      {items.length === 0 ? (
        <>
          <p className="muted">В корзине пока пусто.</p>
          <Link to="/instruments" className="btn btn--white">Перейти к инструментам</Link>
        </>
      ) : (
        <>
          <ul className="cart">
            {items.map((i) => (
              <li key={i.slug + i.brand}>
                <div className="cart__name">
                  <strong>{i.instrument}</strong>
                  <span>{i.brand} · {som(i.price)}</span>
                </div>
                <div className="qty">
                  <button onClick={() => setQty(i.slug, i.brand, i.qty - 1)} aria-label="Меньше">−</button>
                  <b>{i.qty}</b>
                  <button onClick={() => setQty(i.slug, i.brand, i.qty + 1)} aria-label="Больше">+</button>
                </div>
                <button className="link" onClick={() => remove(i.slug, i.brand)}>Удалить</button>
              </li>
            ))}
          </ul>
          <p className="cart__total">Всего товаров: <b>{count}</b> · Сумма: <b>{som(total)}</b></p>
          <div className="row-btns">
            <button className="btn btn--ghost" onClick={clear}>Очистить</button>
          </div>
        </>
      )}
    </div>
  )
}
