import type { ClickStart } from '../../features/impostazioni/impostazioni.types'
import { migrate, MIGRATIONS, schemaVersion } from './migrations'
import { createSqliteSettingsRepository } from './sqliteSettingsRepository'
import { createTestDatabase } from './test/testDatabase'

const setUp = async () => {
  const db = createTestDatabase()
  await migrate(db)
  return { db, settings: createSqliteSettingsRepository(db) }
}

describe('migration 4', () => {
  it('adds the preferences to a database with a Live session', async () => {
    const db = createTestDatabase()
    for (const migration of MIGRATIONS.slice(0, 3)) {
      await db.execAsync(migration)
    }
    await db.execAsync('PRAGMA user_version = 3')

    await migrate(db)

    expect(await schemaVersion(db)).toBe(MIGRATIONS.length)
    expect(await createSqliteSettingsRepository(db).get()).toEqual({ clickStart: 'subito' })
  })
})

describe('createSqliteSettingsRepository', () => {
  it('starts the click as soon as a song opens, until told otherwise', async () => {
    const { settings } = await setUp()

    expect(await settings.get()).toEqual({ clickStart: 'subito' })
  })

  it('keeps the last choice', async () => {
    const { settings } = await setUp()

    await settings.save({ clickStart: 'pulsante' })
    expect(await settings.get()).toEqual({ clickStart: 'pulsante' })

    await settings.save({ clickStart: 'subito' })
    expect(await settings.get()).toEqual({ clickStart: 'subito' })
  })

  it('reads a value it does not know as the default', async () => {
    const { db, settings } = await setUp()
    await db.runAsync('INSERT INTO settings (key, value) VALUES (?, ?)', ['click_start', 'mai'])

    expect(await settings.get()).toEqual({ clickStart: 'subito' })
  })

  it('refuses a value it does not know', async () => {
    const { settings } = await setUp()

    await expect(settings.save({ clickStart: 'mai' as ClickStart })).rejects.toThrow(RangeError)
  })
})
