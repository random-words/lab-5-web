'use client'

import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import DeleteMusicGroupButton from '@/components/groups/DeleteMusicGroupButton'
import type { MusicGroup } from '@/types/music-group'

type MusicGroupResponse = {
  data: MusicGroup
}

export default function MusicGroupDetailsPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const [group, setGroup] = useState<MusicGroup | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    const loadGroup = async (): Promise<void> => {
      setIsLoading(true)
      setError('')

      try {
        const response = await fetch(`/api/groups/${params.id}`, {
          signal: controller.signal,
          cache: 'no-store'
        })

        if (response.status === 404) {
          setGroup(null)
          setError('Запис не знайдено.')
          return
        }

        if (!response.ok) {
          throw new Error('Не вдалося завантажити запис.')
        }

        const payload = (await response.json()) as MusicGroupResponse
        setGroup(payload.data)
      } catch (requestError) {
        if (requestError instanceof DOMException && requestError.name === 'AbortError') {
          return
        }

        setError(requestError instanceof Error ? requestError.message : 'Сталася помилка.')
      } finally {
        setIsLoading(false)
      }
    }

    void loadGroup()

    return () => {
      controller.abort()
    }
  }, [params.id])

  if (isLoading) {
    return <section className="panel status-panel">Завантаження запису...</section>
  }

  if (!group) {
    return (
      <section className="panel centered-panel">
        <span className="eyebrow">Деталі</span>
        <h1>Музичну групу не знайдено</h1>
        <p>{error || 'Запис відсутній у базі даних.'}</p>
        <Link className="primary-button" href="/groups">
          До списку
        </Link>
      </section>
    )
  }

  return (
    <section className="stack-lg details-page">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Один запис</span>
          <h1>{group.name}</h1>
          <p>Повні дані вибраної музичної групи.</p>
        </div>
        <div className="button-row compact-buttons">
          <Link className="secondary-button" href={`/groups/${group.id}/edit`}>
            Редагувати
          </Link>
          <DeleteMusicGroupButton
            groupId={group.id}
            onDeleted={() => {
              router.push('/groups')
              router.refresh()
            }}
          />
        </div>
      </div>
      <article className="panel details-card">
        <dl className="details-grid">
          <div>
            <dt>Назва</dt>
            <dd>{group.name}</dd>
          </div>
          <div>
            <dt>Рік заснування</dt>
            <dd>{group.foundedYear}</dd>
          </div>
          <div className="full-details-row">
            <dt>Склад</dt>
            <dd>{group.members.join(', ')}</dd>
          </div>
        </dl>
      </article>
      <Link className="inline-link" href="/groups">
        ← Повернутися до списку
      </Link>
    </section>
  )
}
