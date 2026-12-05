import type { SqlDatabase } from './sqlDatabase'

/**
 * RNF-07: the schema, one migration per version. Never edit a migration
 * that has shipped: add a new one. The schema version is PRAGMA user_version.
 */
export const MIGRATIONS: readonly string[] = [
  // 1: the song archive (docs/features/archivio-brani/plan.md).
  `CREATE TABLE songs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL CHECK (length(trim(title)) > 0),
    bpm INTEGER CHECK (bpm IS NULL OR bpm BETWEEN 30 AND 300),
    metre TEXT NOT NULL,
    click_mode TEXT NOT NULL CHECK (click_mode IN ('attacco', 'continuo', 'nessuno')),
    notes TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
]

type VersionRow = { user_version: number }

export const schemaVersion = async (db: SqlDatabase): Promise<number> =>
  (await db.getFirstAsync<VersionRow>('PRAGMA user_version', []))?.user_version ?? 0

/** Brings the database to the latest schema, each step in a transaction. */
export const migrate = async (db: SqlDatabase): Promise<void> => {
  const current = await schemaVersion(db)
  if (current > MIGRATIONS.length) {
    throw new Error(`Database schema ${String(current)} is newer than this app`)
  }
  for (const [index, migration] of MIGRATIONS.entries()) {
    const version = index + 1
    if (version <= current) {
      continue
    }
    await db.withTransactionAsync(async () => {
      await db.execAsync(migration)
      // PRAGMA takes no bound parameters; version is a number we computed.
      await db.execAsync(`PRAGMA user_version = ${String(version)}`)
    })
  }
}
