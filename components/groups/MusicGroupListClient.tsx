'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import DeleteMusicGroupButton from '@/components/groups/DeleteMusicGroupButton'
import type { MusicGroup, MusicGroupSort } from '@/types/music-group'

type MusicGroupsResponse = {
  data: MusicGroup[]
}

const sortOptions: Array<{ value: MusicGroupSort; label: string }> = [
  { value: 'createdDesc', label: 'Спочатку нові' },
  { value: 'createdAsc', label: 'Спочатку старі' },
  { value: 'nameAsc', label: 'Назва: А–Я' },
  { value: 'nameDesc', label: 'Назва: Я–А' },
  { value: 'yearAsc', label: 'Рік: від давніших' },
  { value: 'yearDesc', label: 'Рік: від новіших' }
]

export default function MusicGroupListClient() {
  const [groups, setGroups] = useState<MusicGroup[]>([])
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<MusicGroupSort>('createdDesc')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    const searchParams = new URLSearchParams({ q: query, sort })

    const loadGroups = async (): Promise<void> => {
      setIsLoading(true)
      setError('')

      try {
        const response = await fetch(`/api/groups?${searchParams.toString()}`, {
          signal: controller.signal,
          cache: 'no-store'
        })

        if (!response.ok) {
          throw new Error('Не вдалося завантажити список.')
        }

        const payload = (await response.json()) as MusicGroupsResponse
        setGroups(payload.data)
      } catch (requestError) {
        if (requestError instanceof DOMException && requestError.name === 'AbortError') {
          return
        }

        setError(requestError instanceof Error ? requestError.message : 'Сталася помилка.')
      } finally {
        setIsLoading(false)
      }
    }

    void loadGroups()

    return () => {
      controller.abort()
    }
  }, [query, sort])

  return (
    <div className="stack-md">
      <section className="panel filters-panel">
        <label className="field-group">
          <span>Пошук</span>
          <input
            aria-label="Пошук музичних груп"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Назва, учасник або рік"
            type="search"
            value={query}
          />
        </label>
        <label className="field-group">
          <span>Сортування</span>
          <select
            aria-label="Сортування музичних груп"
            onChange={(event) => setSort(event.target.value as MusicGroupSort)}
            value={sort}
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </section>

      {isLoading ? <section className="panel status-panel">Завантаження списку...</section> : null}
      {error ? <section className="panel error-panel">{error}</section> : null}

      {!isLoading && !error && groups.length === 0 ? (
        <section className="panel centered-panel">
          <h2>Записів не знайдено</h2>
          <p>Змініть запит або додайте нову музичну групу.</p>
          <Link className="primary-button" href="/groups/new">
            Додати запис
          </Link>
        </section>
      ) : null}

      {!isLoading && !error && groups.length > 0 ? (
        <div className="group-grid">
          {groups.map((group) => (
            <article className="panel group-card" key={group.id}>
              <div className="group-card-header">
                <div>
                  <h2>{group.name}</h2>
                  <p>Рік заснування: {group.foundedYear}</p>
                </div>
                <span className="badge">{group.members.length} учасн.</span>
              </div>
              <p className="muted-text">Склад: {group.members.join(', ')}</p>
              <div className="button-row compact-buttons">
                <Link className="secondary-button" href={`/groups/${group.id}`}>
                  Переглянути
                </Link>
                <Link className="secondary-button" href={`/groups/${group.id}/edit`}>
                  Редагувати
                </Link>
                <DeleteMusicGroupButton
                  groupId={group.id}
                  onDeleted={() => {
                    setGroups((currentGroups) =>
                      currentGroups.filter((currentGroup) => currentGroup.id !== group.id)
                    )
                  }}
                />
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </div>
  )
}
