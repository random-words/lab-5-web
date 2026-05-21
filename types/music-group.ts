export type MusicGroup = {
  id: string
  name: string
  members: string[]
  foundedYear: number
  createdAt: string
  updatedAt: string
}

export type MusicGroupInput = {
  name: string
  members: string[]
  foundedYear: number
}

export type MusicGroupFormState = {
  name: string
  members: string
  foundedYear: string
}

export type MusicGroupSort =
  | 'createdDesc'
  | 'createdAsc'
  | 'nameAsc'
  | 'nameDesc'
  | 'yearAsc'
  | 'yearDesc'
