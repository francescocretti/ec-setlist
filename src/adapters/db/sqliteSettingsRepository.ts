import { isClickStart, parseClickStart } from '../../features/impostazioni/settings'
import type { SettingsRepository } from '../../features/impostazioni/settingsRepository'
import type { SqlDatabase } from './sqlDatabase'

type SettingRow = { value: string }

const CLICK_START_KEY = 'click_start'

/** RF-38: the preferences of this phone, one row per key. */
export const createSqliteSettingsRepository = (db: SqlDatabase): SettingsRepository => ({
  get: async () => {
    const row = await db.getFirstAsync<SettingRow>(
      'SELECT value FROM settings WHERE key = ?',
      [CLICK_START_KEY],
    )
    return { clickStart: parseClickStart(row?.value) }
  },
  save: async ({ clickStart }) => {
    // CORE-CONTRACT-001: only a value the app knows reaches the database.
    if (!isClickStart(clickStart)) {
      throw new RangeError('Invalid click start')
    }
    await db.runAsync(
      `INSERT INTO settings (key, value) VALUES (?, ?)
       ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
      [CLICK_START_KEY, clickStart],
    )
  },
})
