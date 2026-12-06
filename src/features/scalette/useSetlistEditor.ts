import { useCallback, useEffect, useState } from 'react'

import type { Song } from '../brani/brani.types'
import type { SongRepository } from '../brani/songRepository'
import type { Setlist, SetlistItem } from './scalette.types'
import type { SetlistRepository } from './setlistRepository'

type EditorState
  = | { status: 'loading' }
    | { status: 'missing' }
    | { status: 'ready', setlist: Setlist, songs: ReadonlyMap<number, Song> }

type SetlistEditor = {
  state: EditorState
  failure: string | null
  /** Resolves true once saved, false when the old items came back. */
  saveItems: (change: (items: readonly SetlistItem[]) => SetlistItem[]) => Promise<boolean>
}

/**
 * The setlist with the songs it shows. Items are saved at every change
 * (docs/features/scalette/plan.md); a failed save puts the old items back.
 */
export const useSetlistEditor = (
  setlists: SetlistRepository,
  songs: SongRepository,
  setlistId: number,
  reloadKey: number,
): SetlistEditor => {
  const [state, setState] = useState<EditorState>({ status: 'loading' })
  const [failure, setFailure] = useState<string | null>(null)

  useEffect(() => {
    let current = true
    Promise.all([setlists.get(setlistId), songs.list()]).then(
      ([setlist, archive]) => {
        if (current) {
          setState(setlist === null
            ? { status: 'missing' }
            : { status: 'ready', setlist, songs: new Map(archive.map((song) => [song.id, song])) })
        }
      },
      () => {
        if (current) {
          setState({ status: 'missing' })
        }
      },
    )
    return () => {
      current = false
    }
  }, [setlists, songs, setlistId, reloadKey])

  const saveItems = useCallback((change: (items: readonly SetlistItem[]) => SetlistItem[]) => {
    if (state.status !== 'ready') {
      return Promise.resolve(false)
    }
    const before = state
    const items = change(before.setlist.items)
    setFailure(null)
    setState({ ...before, setlist: { ...before.setlist, items } })
    return setlists.setItems(setlistId, items).then(() => true, () => {
      setState(before)
      setFailure('Non riesco a salvare la scaletta. Riprova.')
      return false
    })
  }, [setlists, setlistId, state])

  return { state, failure, saveItems }
}
