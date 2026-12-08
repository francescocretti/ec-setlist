import type { FilePort, PickedFile } from '../filePort'

type FakeFiles = {
  files: FilePort
  shared: { fileName: string, text: string }[]
  /** What the next pick returns: a text, null (cancelled) or a file. */
  willPick: (picked: string | PickedFile | null) => void
  /** What another app shared, as for willPick. */
  willReceive: (received: string | PickedFile | null) => void
  /** How many times the shared file was forgotten. */
  cleared: () => number
}

/** Tests only: files that never touch the disk. */
export const createFakeFiles = (): FakeFiles => {
  const shared: { fileName: string, text: string }[] = []
  let next: PickedFile | null = null
  let sharedFile: PickedFile | null = null
  let clearings = 0
  const asFile = (picked: string | PickedFile | null): PickedFile | null =>
    typeof picked === 'string'
      ? { size: picked.length, read: () => Promise.resolve(picked) }
      : picked
  const files: FilePort = {
    share: (fileName, text) => {
      shared.push({ fileName, text })
      return Promise.resolve()
    },
    pick: () => Promise.resolve(next),
    received: () => Promise.resolve(sharedFile),
    clearReceived: () => {
      sharedFile = null
      clearings += 1
    },
  }
  return {
    files,
    shared,
    willPick: (picked) => {
      next = asFile(picked)
    },
    willReceive: (received) => {
      sharedFile = asFile(received)
    },
    cleared: () => clearings,
  }
}
