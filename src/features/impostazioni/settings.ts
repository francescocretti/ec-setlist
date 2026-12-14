import type { ClickStart, Settings } from './impostazioni.types'

const CLICK_STARTS: readonly ClickStart[] = ['subito', 'pulsante']

/** Decision 2026-12-14: the click starts as soon as a song opens. */
export const DEFAULT_SETTINGS: Settings = { clickStart: 'subito' }

export const isClickStart = (value: unknown): value is ClickStart =>
  CLICK_STARTS.some((start) => start === value)

/** CORE-CONTRACT-001: a stored value this app does not know is the default. */
export const parseClickStart = (value: unknown): ClickStart =>
  isClickStart(value) ? value : DEFAULT_SETTINGS.clickStart
