import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="panel centered-panel">
      <span className="eyebrow">404</span>
      <h1>Сторінку не знайдено</h1>
      <p>Маршрут не існує або був змінений.</p>
      <Link className="primary-button" href="/groups">
        До списку груп
      </Link>
    </section>
  )
}
