import type { MusicGroupInput } from '@/types/music-group'

type MusicGroupField = keyof MusicGroupInput | 'general'

export type MusicGroupValidationErrors = Partial<Record<MusicGroupField, string>>

export type MusicGroupValidationResult =
  | {
      valid: true
      data: MusicGroupInput
    }
  | {
      valid: false
      errors: MusicGroupValidationErrors
    }

const stringValue = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')

const arrayValue = (value: unknown): string[] => {
  if (!Array.isArray(value)) {
    return []
  }

  return value
    .filter((member): member is string => typeof member === 'string')
    .map((member) => member.trim())
    .filter(Boolean)
}

const integerValue = (value: unknown): number => {
  if (typeof value === 'number' && Number.isInteger(value)) {
    return value
  }

  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    return Number.parseInt(value.trim(), 10)
  }

  return Number.NaN
}

export const validateMusicGroupPayload = (payload: unknown): MusicGroupValidationResult => {
  if (!payload || typeof payload !== 'object') {
    return {
      valid: false,
      errors: {
        general: 'Некоректне тіло запиту.'
      }
    }
  }

  const record = payload as Record<string, unknown>
  const data: MusicGroupInput = {
    name: stringValue(record.name),
    members: arrayValue(record.members),
    foundedYear: integerValue(record.foundedYear)
  }

  const errors: MusicGroupValidationErrors = {}
  const currentYear = new Date().getFullYear()

  if (data.name.length < 2) {
    errors.name = 'Вкажіть назву групи щонайменше з 2 символів.'
  }

  if (data.name.length > 160) {
    errors.name = 'Назва групи не може перевищувати 160 символів.'
  }

  if (data.members.length === 0) {
    errors.members = 'Вкажіть щонайменше одного учасника.'
  }

  if (data.members.some((member) => member.length > 120)) {
    errors.members = 'Ім’я або назва учасника не може перевищувати 120 символів.'
  }

  if (!Number.isInteger(data.foundedYear)) {
    errors.foundedYear = 'Вкажіть коректний рік заснування.'
  } else if (data.foundedYear < 1800 || data.foundedYear > currentYear) {
    errors.foundedYear = `Рік заснування має бути в межах 1800–${currentYear}.`
  }

  if (Object.keys(errors).length > 0) {
    return {
      valid: false,
      errors
    }
  }

  return {
    valid: true,
    data
  }
}
