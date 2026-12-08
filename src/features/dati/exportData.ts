import type { DataTransferRepository } from './dataTransferRepository'
import type { FilePort } from './filePort'
import { archiveTransfer, setlistTransfer, transferFileName, writeTransfer } from './transferFile'

type Deps = {
  data: DataTransferRepository
  files: FilePort
  appVersion: string
  now?: () => Date
}

/** RF-40: every song and setlist, through Android's share menu. */
export const exportArchive = async ({
  data,
  files,
  appVersion,
  now = () => new Date(),
}: Deps): Promise<void> => {
  const { songs, setlists } = await data.snapshot()
  const exportedAt = now()
  await files.share(
    transferFileName(null, exportedAt),
    writeTransfer(archiveTransfer(songs, setlists), { exportedAt, appVersion }),
  )
}

/** RF-40: one setlist and its songs, to send to the band. */
export const exportSetlist = async (
  setlistId: number,
  { data, files, appVersion, now = () => new Date() }: Deps,
): Promise<void> => {
  const { songs, setlists } = await data.snapshot()
  const setlist = setlists.find(({ id }) => id === setlistId)
  if (setlist === undefined) {
    throw new Error(`Setlist ${String(setlistId)} not found`)
  }
  const exportedAt = now()
  await files.share(
    transferFileName(setlist.name, exportedAt),
    writeTransfer(setlistTransfer(setlist, songs), { exportedAt, appVersion }),
  )
}
