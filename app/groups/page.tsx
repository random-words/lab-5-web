import Link from 'next/link'
import MusicGroupListClient from '@/components/groups/MusicGroupListClient'

export default function GroupsPage() {
  return (
    <section className="stack-lg">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Список записів</span>
          <h1>Музичні групи</h1>
          <p>Пошук і сортування виконуються через API, дані беруться з SQLite.</p>
        </div>
        <Link className="primary-button" href="/groups/new">
          Додати групу
        </Link>
      </div>
      <MusicGroupListClient />
    </section>
  )
}
