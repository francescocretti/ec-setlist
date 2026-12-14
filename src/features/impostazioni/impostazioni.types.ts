/** RF-38: whether the Live click starts with the song or with its button. */
export type ClickStart = 'subito' | 'pulsante'

/** The preferences of this phone: they never travel in an exported file. */
export type Settings = {
  clickStart: ClickStart
}
