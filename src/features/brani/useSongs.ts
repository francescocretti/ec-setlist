import { useEffect, useState } from 'react'

import type { Song } from './brani.types'
import type { SongRepository } from './songRepository'

export type SongsState
  = | { status: 'loading' }
    | { status: 'ready', songs: Song[] }
    | { status: 'failed' }

/** Loads the archive; a new `reloadKey` loads it again (back on the list). */
export const useSongs = (repository: SongRepository, reloadKey: number): SongsState => {
  const [state, setState] = useState<SongsState>({ status: 'loading' })

  useEffect(() => {
    let current = true
    repository.list().then(
      (songs) => {
        if (current) {
          setState({ status: 'ready', songs })
        }
      },
      () => {
        if (current) {
          setState({ status: 'failed' })
        }
      },
    )
    return () => {
      current = false
    }
  }, [repository, reloadKey])

  return state
}
