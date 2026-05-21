'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { emptyMusicGroupFormState, formStateToMusicGroupInput } from '@/lib/music-group-form'
import { validateMusicGroupPayload, type MusicGroupValidationErrors } from '@/lib/validation'
import type { MusicGroupFormState } from '@/types/music-group'

type MusicGroupFormProps = {
  mode: 'create' | 'edit'
  groupId?: string
  initialValues?: MusicGroupFormState
}

type ErrorResponse = {
  errors?: MusicGroupValidationErrors
}

export default function MusicGroupForm({ groupId, initialValues, mode }: MusicGroupFormProps) {
  const router = useRouter()
  const [form, setForm] = useState<MusicGroupFormState>(initialValues ?? emptyMusicGroupFormState)
  const [errors, setErrors] = useState<MusicGroupValidationErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (initialValues) {
      setForm(initialValues)
    }
  }, [initialValues])

  const updateField = (field: keyof MusicGroupFormState, value: string): void => {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value
    }))

    setErrors((currentErrors) => ({
      ...currentErrors,
      [field]: undefined,
      general: undefined
    }))
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()

    const payload = formStateToMusicGroupInput(form)
    const validation = validateMusicGroupPayload(payload)

    if (!validation.valid) {
      setErrors(validation.errors)
      return
    }

    setIsSubmitting(true)
    setErrors({})

    try {
      const response = await fetch(mode === 'create' ? '/api/groups' : `/api/groups/${groupId}`, {
        method: mode === 'create' ? 'POST' : 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(validation.data)
      })

      if (!response.ok) {
        const errorPayload = (await response.json()) as ErrorResponse
        setErrors(errorPayload.errors ?? { general: 'Не вдалося зберегти запис.' })
        return
      }

      router.push(mode === 'create' ? '/groups' : `/groups/${groupId}`)
      router.refresh()
    } catch {
      setErrors({ general: 'Сталася помилка під час збереження.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="panel group-form" onSubmit={(event) => void handleSubmit(event)}>
      {errors.general ? <div className="form-error-banner">{errors.general}</div> : null}
      <div className="form-grid">
        <label className="field-group full-width">
          <span>Назва групи</span>
          <input
            maxLength={160}
            onChange={(event) => updateField('name', event.target.value)}
            placeholder="Наприклад, Океан Ельзи"
            required
            type="text"
            value={form.name}
          />
          {errors.name ? <small className="field-error">{errors.name}</small> : null}
        </label>
        <label className="field-group full-width">
          <span>Склад</span>
          <input
            onChange={(event) => updateField('members', event.target.value)}
            placeholder="Учасники через кому"
            required
            type="text"
            value={form.members}
          />
          {errors.members ? <small className="field-error">{errors.members}</small> : null}
        </label>
        <label className="field-group">
          <span>Рік заснування</span>
          <input
            min={1800}
            max={new Date().getFullYear()}
            onChange={(event) => updateField('foundedYear', event.target.value)}
            placeholder="Наприклад, 1994"
            required
            type="number"
            value={form.foundedYear}
          />
          {errors.foundedYear ? <small className="field-error">{errors.foundedYear}</small> : null}
        </label>
      </div>
      <div className="button-row">
        <button className="primary-button" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Збереження...' : mode === 'create' ? 'Створити групу' : 'Оновити групу'}
        </button>
        <button className="secondary-button" onClick={() => router.back()} type="button">
          Скасувати
        </button>
      </div>
    </form>
  )
}
