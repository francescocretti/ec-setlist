import { openDatabaseAsync } from 'expo-sqlite'

import { migrate } from './migrations'
import type { SqlDatabase } from './sqlDatabase'

const DATABASE_NAME = 'setlist.db'

/** Opens the app database on the phone and brings its schema up to date. */
export const openAppDatabase = async (): Promise<SqlDatabase> => {
  const native = await openDatabaseAsync(DATABASE_NAME)
  await native.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;')
  const db: SqlDatabase = {
    execAsync: (source) => native.execAsync(source),
    runAsync: (source, params) => native.runAsync(source, params),
    getAllAsync: (source, params) => native.getAllAsync(source, params),
    getFirstAsync: (source, params) => native.getFirstAsync(source, params),
    withTransactionAsync: (task) => native.withTransactionAsync(task),
  }
  await migrate(db)
  return db
}
