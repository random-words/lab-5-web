import Link from 'next/link'

export default function HomePage() {
  return (
    <section className="hero-card">
      <span className="eyebrow">Next.js · Варіант 7</span>
      <h1>CRUD-додаток для музичних груп</h1>
      <p>
        Застосунок працює зі списком музичних груп: дозволяє додавати записи, переглядати список,
        відкривати деталі, редагувати, видаляти, шукати та сортувати дані через API й SQLite-базу.
      </p>
      <div className="button-row">
        <Link className="primary-button" href="/groups">
          Відкрити список
        </Link>
        <Link className="secondary-button" href="/groups/new">
          Додати групу
        </Link>
      </div>
    </section>
  )
}
