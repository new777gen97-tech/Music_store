import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

export default function Header() {
  const { count } = useCart()
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  // после перехода на другую вкладку цифра у корзины пропадает (товар остаётся)
  const [prev, setPrev] = useState(pathname)
  const [seen, setSeen] = useState(0)
  if (prev !== pathname) { setPrev(pathname); setSeen(count); }
  const fresh = user ? count - seen : 0
  const isHome = pathname === '/'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const solid = scrolled || !isHome || open

  return (
    <header className={`header ${solid ? 'header--solid' : ''}`}>
      <Link to="/" className="logo" aria-label="Music Instrument Store.kg">
        <span className="logo__top">MUSIC</span>
        <span className="logo__bottom">INSTRUMENT STORE.KG</span>
      </Link>

      <button className="burger" onClick={() => setOpen(!open)} aria-label="Меню">
        <span /><span /><span />
      </button>

      <nav className={`nav ${open ? 'nav--open' : ''}`} onClick={() => setOpen(false)}>
        <NavLink to="/instruments">Инструменты</NavLink>
        <NavLink to="/cart">
          Корзина{fresh > 0 && <b className="badge">{fresh}</b>}
        </NavLink>
        <NavLink to="/order">Заказать инструмент</NavLink>

        <div className="auth">
          {user ? (
            <div className="auth__user">
              {user.picture && <img src={user.picture} alt="" referrerPolicy="no-referrer" />}
              <span>{user.name?.split(' ')[0]}</span>
              <button onClick={logout}>Выйти</button>
            </div>
          ) : (
            <Link to="/auth" onClick={() => setOpen(false)} className="btn btn--ghost">Авторизация</Link>
          )}
        </div>
      </nav>
    </header>
  )
}
