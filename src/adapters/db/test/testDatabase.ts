/// <reference types="node" />
// Tests only: Node's SQLite, so the adapter runs the phone's SQL in Jest.
import { DatabaseSync, type SQLInputValue } from 'node:sqlite'

import type { SqlDatabase, SqlValue } from '../sqlDatabase'

const bind = (params: SqlValue[]): SQLInputValue[] => params

/** The SqlDatabase contract on an in-memory node:sqlite database. */
export const createTestDatabase = (): SqlDatabase => {
  const db = new DatabaseSync(':memory:')
  // As on the phone (openDatabase.ts).
  db.exec('PRAGMA foreign_keys = ON')
  return {
    execAsync: (source) => {
      db.exec(source)
      return Promise.resolve()
    },
    runAsync: (source, params) => {
      const result = db.prepare(source).run(...bind(params))
      return Promise.resolve({
        lastInsertRowId: Number(result.lastInsertRowid),
        changes: Number(result.changes),
      })
    },
    getAllAsync: <T>(source: string, params: SqlValue[]) =>
      Promise.resolve(db.prepare(source).all(...bind(params)) as T[]),
    getFirstAsync: <T>(source: string, params: SqlValue[]) =>
      Promise.resolve((db.prepare(source).get(...bind(params)) ?? null) as T | null),
    withTransactionAsync: async (task) => {
      db.exec('BEGIN')
      try {
        await task()
        db.exec('COMMIT')
      } catch (error) {
        db.exec('ROLLBACK')
        throw error
      }
    },
  }
}
