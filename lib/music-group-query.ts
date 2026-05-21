import type { MusicGroup, MusicGroupSort } from '@/types/music-group'

const allowedSorts: MusicGroupSort[] = [
  'createdDesc',
  'createdAsc',
  'nameAsc',
  'nameDesc',
  'yearAsc',
  'yearDesc'
]

export const normalizeMusicGroupSort = (value: string | null): MusicGroupSort => {
  if (value && allowedSorts.includes(value as MusicGroupSort)) {
    return value as MusicGroupSort
  }

  return 'createdDesc'
}

export const matchesMusicGroupSearch = (group: MusicGroup, query: string): boolean => {
  const normalizedQuery = query.trim().toLocaleLowerCase('uk-UA')

  if (!normalizedQuery) {
    return true
  }

  const searchableText = [group.name, group.members.join(' '), String(group.foundedYear)]
    .join(' ')
    .toLocaleLowerCase('uk-UA')

  return searchableText.includes(normalizedQuery)
}

export const sortMusicGroups = (groups: MusicGroup[], sort: MusicGroupSort): MusicGroup[] => {
  const copiedGroups = [...groups]

  switch (sort) {
    case 'createdAsc':
      return copiedGroups.sort((left, right) => left.createdAt.localeCompare(right.createdAt))
    case 'nameAsc':
      return copiedGroups.sort((left, right) => left.name.localeCompare(right.name, 'uk'))
    case 'nameDesc':
      return copiedGroups.sort((left, right) => right.name.localeCompare(left.name, 'uk'))
    case 'yearAsc':
      return copiedGroups.sort((left, right) => left.foundedYear - right.foundedYear)
    case 'yearDesc':
      return copiedGroups.sort((left, right) => right.foundedYear - left.foundedYear)
    case 'createdDesc':
    default:
      return copiedGroups.sort((left, right) => right.createdAt.localeCompare(left.createdAt))
  }
}
