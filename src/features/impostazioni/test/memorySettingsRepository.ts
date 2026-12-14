import type { Settings } from '../impostazioni.types'
import { DEFAULT_SETTINGS } from '../settings'
import type { SettingsRepository } from '../settingsRepository'

/** Tests only: the preferences, in memory. */
export const createMemorySettingsRepository = (
  initial: Settings = DEFAULT_SETTINGS,
): SettingsRepository & { current: () => Settings } => {
  let settings = initial
  return {
    current: () => settings,
    get: () => Promise.resolve(settings),
    save: (next) => {
      settings = next
      return Promise.resolve()
    },
  }
}
