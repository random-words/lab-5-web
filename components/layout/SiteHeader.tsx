import Link from 'next/link'

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" href="/">
          Music Groups CRUD
        </Link>
        <nav className="navigation" aria-label="Основна навігація">
          <Link href="/">Головна</Link>
          <Link href="/groups">Групи</Link>
          <Link href="/groups/new">Додати</Link>
        </nav>
      </div>
    </header>
  )
}
