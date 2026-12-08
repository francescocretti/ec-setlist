/** A file the musician picked; its text is read only when asked. */
export type PickedFile = { size: number | null, read: () => Promise<string> }

/** STRUCT-PORT-001: files in and out of the phone, through Android's own screens. */
export type FilePort = {
  /** Opens Android's share menu with a text file. */
  share: (fileName: string, text: string) => Promise<void>
  /** Android's file picker; null when the musician cancels. */
  pick: () => Promise<PickedFile | null>
  /** The file another app shared with EC Setlist ("Condividi con"), or null. */
  received: () => Promise<PickedFile | null>
  /** Forgets the shared file, once imported or refused. */
  clearReceived: () => void
}
