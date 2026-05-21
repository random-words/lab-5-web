import { randomUUID } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import initSqlJs from 'sql.js'

const resetRequested = process.argv.includes('--reset')
const databaseFile = process.env.DATABASE_FILE ?? './data/music-groups.sqlite'
const databasePath = path.resolve(process.cwd(), databaseFile)
const wasmDirectory = path.resolve(process.cwd(), 'node_modules/sql.js/dist')

const seedGroups = [
  {
    name: 'Океан Ельзи',
    members: ['Святослав Вакарчук', 'Денис Глінін', 'Мілош Єліч', 'Володимир Опсеніца'],
    foundedYear: 1994
  },
  {
    name: 'The Beatles',
    members: ['John Lennon', 'Paul McCartney', 'George Harrison', 'Ringo Starr'],
    foundedYear: 1960
  },
  {
    name: 'Queen',
    members: ['Freddie Mercury', 'Brian May', 'Roger Taylor', 'John Deacon'],
    foundedYear: 1970
  }
]

async function main(): Promise<void> {
  fs.mkdirSync(path.dirname(databasePath), { recursive: true })

  const SQL = await initSqlJs({
    locateFile: (file) => path.join(wasmDirectory, file)
  })
  const database = !resetRequested && fs.existsSync(databasePath)
    ? new SQL.Database(fs.readFileSync(databasePath))
    : new SQL.Database()

  database.run(`
    CREATE TABLE IF NOT EXISTS music_groups (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      members TEXT NOT NULL,
      founded_year INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `)

  if (resetRequested) {
    database.run('DELETE FROM music_groups')
  }

  const countResult = database.exec('SELECT COUNT(*) AS total FROM music_groups')
  const total = Number(countResult[0]?.values[0]?.[0] ?? 0)

  if (total === 0) {
    const timestamp = new Date().toISOString()
    const statement = database.prepare(
      `INSERT INTO music_groups (
        id,
        name,
        members,
        founded_year,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?)`
    )

    for (const group of seedGroups) {
      statement.run([
        randomUUID(),
        group.name,
        JSON.stringify(group.members),
        group.foundedYear,
        timestamp,
        timestamp
      ])
    }

    statement.free()
  }

  const exportedDatabase = database.export()
  fs.writeFileSync(databasePath, Buffer.from(exportedDatabase))
  database.close()
}

void main()
