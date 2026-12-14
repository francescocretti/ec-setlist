import type { Settings } from './impostazioni.types'

/** STRUCT-PORT-001: where the preferences of this phone are kept (RF-38). */
export type SettingsRepository = {
  /** The saved preferences, the defaults for anything never saved. */
  get: () => Promise<Settings>
  save: (settings: Settings) => Promise<void>
}
