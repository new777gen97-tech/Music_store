import { Link } from 'react-router-dom'
import { infoPages } from '../data/info'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__grid">
        <div>
          <div className="logo logo--footer">
            <span className="logo__top">MUSIC</span>
            <span className="logo__bottom">INSTRUMENT STORE.KG</span>
          </div>
          <p className="footer__muted">
            Музыкальные инструменты ведущих мировых брендов в Бишкеке.
          </p>
        </div>

        <div>
          <h4>Информация</h4>
          <ul>
            {Object.entries(infoPages).map(([slug, p]) => (
              <li key={slug}><Link to={`/info/${slug}`}>{p.title}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h4>Магазин</h4>
          <ul>
            <li><Link to="/instruments">Все инструменты</Link></li>
            <li><Link to="/cart">Корзина</Link></li>
            <li><Link to="/order">Заказать инструмент</Link></li>
          </ul>
        </div>

        <div>
          <h4>Консультант и поддержка</h4>
          <p><a href="https://t.me/vcdyu67t3" target="_blank" rel="noreferrer">Telegram: @vcdyu67t3</a></p>
          <p className="footer__muted">
            Наш адрес: г. Бишкек, улица Тыналиева 144,<br />блок 2, ТРЦ Джалл
          </p>
        </div>
      </div>
      <div className="footer__bottom">© 2026 Music Instrument Store.kg. Все права защищены.</div>
    </footer>
  )
}
