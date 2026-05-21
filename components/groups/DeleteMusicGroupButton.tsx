'use client'

import { useState } from 'react'

type DeleteMusicGroupButtonProps = {
  groupId: string
  onDeleted: () => void
}

export default function DeleteMusicGroupButton({ groupId, onDeleted }: DeleteMusicGroupButtonProps) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState('')

  const handleDelete = async (): Promise<void> => {
    const confirmed = window.confirm('Видалити цей запис? Дію не можна скасувати.')

    if (!confirmed) {
      return
    }

    setIsDeleting(true)
    setError('')

    try {
      const response = await fetch(`/api/groups/${groupId}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Не вдалося видалити запис.')
      }

      onDeleted()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Сталася помилка.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="delete-control">
      <button className="danger-button" disabled={isDeleting} onClick={() => void handleDelete()} type="button">
        {isDeleting ? 'Видалення...' : 'Видалити'}
      </button>
      {error ? <span className="inline-error">{error}</span> : null}
    </div>
  )
}
