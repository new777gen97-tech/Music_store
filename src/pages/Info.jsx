import { Link, useParams } from 'react-router-dom'
import { infoPages } from '../data/info'

export default function Info() {
  const { slug } = useParams()
  const page = infoPages[slug]

  if (!page) {
    return (
      <div className="page">
        <h1>Страница не найдена</h1>
        <Link to="/" className="btn btn--white">На главную</Link>
      </div>
    )
  }

  return (
    <div className="page page--info">
      <h1>{page.title}</h1>
      <p className="lead">{page.lead}</p>
      {page.sections.map(([h, t]) => (
        <section key={h}>
          <h3>{h}</h3>
          <p>{t}</p>
        </section>
      ))}
    </div>
  )
}
