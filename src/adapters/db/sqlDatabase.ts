/** A bound SQL value: what the songs table stores. */
export type SqlValue = string | number | null

/**
 * The part of expo-sqlite's SQLiteDatabase that the adapters use. Tests
 * implement it on node:sqlite, so the same SQL runs on a real SQLite.
 */
export type SqlDatabase = {
  execAsync: (source: string) => Promise<void>
  runAsync: (
    source: string,
    params: SqlValue[],
  ) => Promise<{ lastInsertRowId: number, changes: number }>
  getAllAsync: <T>(source: string, params: SqlValue[]) => Promise<T[]>
  getFirstAsync: <T>(source: string, params: SqlValue[]) => Promise<T | null>
  withTransactionAsync: (task: () => Promise<void>) => Promise<void>
}
