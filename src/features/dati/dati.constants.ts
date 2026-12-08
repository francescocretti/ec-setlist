/** The file of RF-40 (docs/features/esporta-importa/plan.md). */
export const FILE_FORMAT = 'ec-setlist'
/** Raise it when the file changes; older apps then refuse newer files. */
export const FILE_VERSION = 1
export const FILE_MIME = 'application/json'

/** Limits on a file that comes from outside. */
export const MAX_FILE_BYTES = 2_000_000
export const MAX_FILE_SONGS = 5000
export const MAX_FILE_SETLISTS = 1000
export const MAX_FILE_ITEMS = 500

/** File name: <what>-<YYYY-MM-DD>.ecset; the extension says it is ours, the content is JSON. */
export const FILE_EXTENSION = 'ecset'
export const ARCHIVE_FILE_LABEL = 'archivio'
export const MAX_FILE_LABEL_LENGTH = 40
export const JSON_INDENT = 2
