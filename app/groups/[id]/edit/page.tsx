'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import MusicGroupForm from '@/components/groups/MusicGroupForm'
import { musicGroupToFormState } from '@/lib/music-group-form'
import type { MusicGroup, MusicGroupFormState } from '@/types/music-group'

type MusicGroupResponse = {
  data: MusicGroup
}

export default function EditMusicGroupPage() {
  const params = useParams<{ id: string }>()
  const [initialValues, setInitialValues] = useState<MusicGroupFormState | null>(null)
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
          setError('Запис не знайдено.')
          return
        }

        if (!response.ok) {
          throw new Error('Не вдалося завантажити запис.')
        }

        const payload = (await response.json()) as MusicGroupResponse
        setInitialValues(musicGroupToFormState(payload.data))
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
    return <section className="panel status-panel">Завантаження форми...</section>
  }

  if (!initialValues) {
    return (
      <section className="panel centered-panel">
        <span className="eyebrow">Редагування</span>
        <h1>Неможливо відкрити запис</h1>
        <p>{error || 'Запис відсутній у базі даних.'}</p>
        <Link className="primary-button" href="/groups">
          До списку
        </Link>
      </section>
    )
  }

  return (
    <section className="stack-lg form-page">
      <div>
        <span className="eyebrow">Редагування</span>
        <h1>Оновити музичну групу</h1>
        <p>Змініть дані та збережіть запис.</p>
      </div>
      <MusicGroupForm groupId={params.id} initialValues={initialValues} mode="edit" />
    </section>
  )
}
