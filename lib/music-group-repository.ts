import { randomUUID } from 'node:crypto'
import { getDatabase, saveDatabase } from '@/lib/db'
import type { MusicGroup, MusicGroupInput } from '@/types/music-group'

type RawMusicGroupRow = Record<string, unknown>

type MusicGroupRow = {
  id: string
  name: string
  members: string
  founded_year: number
  created_at: string
  updated_at: string
}

const stringValue = (value: unknown): string => (value === null || value === undefined ? '' : String(value))
const numberValue = (value: unknown): number => Number(value)

const toMusicGroupRow = (row: RawMusicGroupRow): MusicGroupRow => ({
  id: stringValue(row.id),
  name: stringValue(row.name),
  members: stringValue(row.members),
  founded_year: numberValue(row.founded_year),
  created_at: stringValue(row.created_at),
  updated_at: stringValue(row.updated_at)
})

const parseStoredMembers = (value: string): string[] => {
  try {
    const parsed: unknown = JSON.parse(value)

    if (Array.isArray(parsed)) {
      return parsed
        .filter((member): member is string => typeof member === 'string')
        .map((member) => member.trim())
        .filter(Boolean)
    }
  } catch {
    return value
      .split(',')
      .map((member) => member.trim())
      .filter(Boolean)
  }

  return []
}

const mapMusicGroupRow = (row: MusicGroupRow): MusicGroup => ({
  id: row.id,
  name: row.name,
  members: parseStoredMembers(row.members),
  foundedYear: row.founded_year,
  createdAt: row.created_at,
  updatedAt: row.updated_at
})

const readRows = async (query: string, params: Array<string | number> = []): Promise<MusicGroupRow[]> => {
  const database = await getDatabase()
  const statement = database.prepare(query)
  statement.bind(params)

  const rows: MusicGroupRow[] = []

  while (statement.step()) {
    rows.push(toMusicGroupRow(statement.getAsObject() as RawMusicGroupRow))
  }

  statement.free()

  return rows
}

export const listMusicGroupsFromDatabase = async (): Promise<MusicGroup[]> => {
  const rows = await readRows(
    `SELECT id, name, members, founded_year, created_at, updated_at
     FROM music_groups`
  )

  return rows.map(mapMusicGroupRow)
}

export const findMusicGroupById = async (id: string): Promise<MusicGroup | null> => {
  const rows = await readRows(
    `SELECT id, name, members, founded_year, created_at, updated_at
     FROM music_groups
     WHERE id = ?
     LIMIT 1`,
    [id]
  )

  return rows.length > 0 ? mapMusicGroupRow(rows[0]) : null
}

export const insertMusicGroup = async (input: MusicGroupInput): Promise<MusicGroup> => {
  const database = await getDatabase()
  const timestamp = new Date().toISOString()
  const id = randomUUID()

  database.run(
    `INSERT INTO music_groups (
      id,
      name,
      members,
      founded_year,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?)`,
    [id, input.name, JSON.stringify(input.members), input.foundedYear, timestamp, timestamp]
  )

  await saveDatabase()

  const createdGroup = await findMusicGroupById(id)

  if (!createdGroup) {
    throw new Error('Створений запис не вдалося прочитати з бази.')
  }

  return createdGroup
}

export const updateMusicGroupById = async (
  id: string,
  input: MusicGroupInput
): Promise<MusicGroup | null> => {
  const database = await getDatabase()
  const timestamp = new Date().toISOString()

  database.run(
    `UPDATE music_groups
     SET name = ?, members = ?, founded_year = ?, updated_at = ?
     WHERE id = ?`,
    [input.name, JSON.stringify(input.members), input.foundedYear, timestamp, id]
  )

  if (database.getRowsModified() === 0) {
    return null
  }

  await saveDatabase()

  return findMusicGroupById(id)
}

export const deleteMusicGroupById = async (id: string): Promise<boolean> => {
  const database = await getDatabase()

  database.run('DELETE FROM music_groups WHERE id = ?', [id])

  if (database.getRowsModified() === 0) {
    return false
  }

  await saveDatabase()

  return true
}
