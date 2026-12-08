import type { FilePort, PickedFile } from '../filePort'

type FakeFiles = {
  files: FilePort
  shared: { fileName: string, text: string }[]
  /** What the next pick returns: a text, null (cancelled) or a file. */
  willPick: (picked: string | PickedFile | null) => void
}

/** Tests only: files that never touch the disk. */
export const createFakeFiles = (): FakeFiles => {
  const shared: { fileName: string, text: string }[] = []
  let next: PickedFile | null = null
  const files: FilePort = {
    share: (fileName, text) => {
      shared.push({ fileName, text })
      return Promise.resolve()
    },
    pick: () => Promise.resolve(next),
  }
  return {
    files,
    shared,
    willPick: (picked: string | PickedFile | null) => {
      next = typeof picked === 'string'
        ? { size: picked.length, read: () => Promise.resolve(picked) }
        : picked
    },
  }
}
