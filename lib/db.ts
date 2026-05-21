import fs from 'node:fs'
import path from 'node:path'
import initSqlJs, { type Database } from 'sql.js'

const databaseFile = process.env.DATABASE_FILE ?? './data/music-groups.sqlite'
const databasePath = path.resolve(process.cwd(), databaseFile)
const wasmDirectory = path.resolve(process.cwd(), 'node_modules/sql.js/dist')

fs.mkdirSync(path.dirname(databasePath), { recursive: true })

const initializeSql = initSqlJs({
  locateFile: (file) => path.join(wasmDirectory, file)
})

const createSchema = (database: Database): void => {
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
}

const persistDatabase = (database: Database): void => {
  const exportedDatabase = database.export()
  fs.writeFileSync(databasePath, Buffer.from(exportedDatabase))
}

const loadDatabase = async (): Promise<Database> => {
  const SQL = await initializeSql
  const database = fs.existsSync(databasePath)
    ? new SQL.Database(fs.readFileSync(databasePath))
    : new SQL.Database()

  createSchema(database)

  if (!fs.existsSync(databasePath)) {
    persistDatabase(database)
  }

  return database
}

const globalForDatabase = globalThis as unknown as {
  musicGroupDatabasePromise?: Promise<Database>
}

export const getDatabase = (): Promise<Database> => {
  if (!globalForDatabase.musicGroupDatabasePromise) {
    globalForDatabase.musicGroupDatabasePromise = loadDatabase()
  }

  return globalForDatabase.musicGroupDatabasePromise
}

export const saveDatabase = async (): Promise<void> => {
  const database = await getDatabase()
  persistDatabase(database)
}
