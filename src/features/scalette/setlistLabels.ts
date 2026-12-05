import type { SetlistDetails } from './scalette.types'
import { formatDate } from './setlist'

/** "12 dicembre 2026 · Covo Club", or only one of them, or ''. */
export const whenAndWhere = (details: SetlistDetails): string =>
  [details.date === null ? '' : formatDate(details.date), details.venue]
    .filter((part) => part !== '')
    .join(' · ')

/** "1 brano", "14 brani". */
export const songCountLabel = (count: number): string =>
  count === 1 ? '1 brano' : `${String(count)} brani`
