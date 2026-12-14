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
  // 2: setlists and their items (docs/features/scalette/plan.md).
  `CREATE TABLE setlists (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL CHECK (length(trim(name)) > 0),
    date TEXT CHECK (date IS NULL OR date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
    venue TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
  CREATE TABLE setlist_items (
    setlist_id INTEGER NOT NULL REFERENCES setlists (id) ON DELETE CASCADE,
    position INTEGER NOT NULL CHECK (position >= 0),
    kind TEXT NOT NULL CHECK (kind IN ('song', 'separator')),
    song_id INTEGER REFERENCES songs (id) ON DELETE CASCADE,
    label TEXT,
    PRIMARY KEY (setlist_id, position),
    UNIQUE (setlist_id, song_id),
    CHECK ((kind = 'song' AND song_id IS NOT NULL AND label IS NULL)
      OR (kind = 'separator' AND song_id IS NULL AND length(trim(label)) > 0))
  );
  CREATE INDEX setlist_items_song ON setlist_items (song_id)`,
  // 3: the Live in progress, one row at most (docs/features/live/plan.md).
  `CREATE TABLE live_session (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    setlist_id INTEGER NOT NULL REFERENCES setlists (id) ON DELETE CASCADE,
    position INTEGER NOT NULL CHECK (position >= 0),
    updated_at INTEGER NOT NULL
  )`,
  // 4: the preferences of this phone (docs/features/click-subito/plan.md).
  `CREATE TABLE settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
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
