import { getDocumentAsync } from 'expo-document-picker'
import { File, Paths } from 'expo-file-system'
import { shareAsync } from 'expo-sharing'

import { FILE_MIME } from '../../features/dati/dati.constants'
import type { FilePort } from '../../features/dati/filePort'

/**
 * STRUCT-PORT-001: files through Android's own screens, so the app needs no
 * storage permission: the share menu sends a file from the app's cache, the
 * system picker hands over a copy of the file chosen.
 */
export const createExpoFiles = (): FilePort => ({
  share: async (fileName, text) => {
    const file = new File(Paths.cache, fileName)
    if (file.exists) {
      file.delete()
    }
    file.create()
    await file.write(text)
    await shareAsync(file.uri, { mimeType: FILE_MIME, dialogTitle: 'Condividi con…' })
  },
  pick: async () => {
    // Any type: chats often send JSON as a generic file. The content is checked after.
    const result = await getDocumentAsync({ type: '*/*', copyToCacheDirectory: true })
    const asset = result.canceled ? undefined : result.assets[0]
    if (asset === undefined) {
      return null
    }
    return { size: asset.size ?? null, read: () => new File(asset.uri).text() }
  },
})
