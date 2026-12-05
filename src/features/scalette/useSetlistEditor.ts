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
  saveItems: (change: (items: readonly SetlistItem[]) => SetlistItem[]) => void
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
      return
    }
    const before = state
    const items = change(before.setlist.items)
    setFailure(null)
    setState({ ...before, setlist: { ...before.setlist, items } })
    setlists.setItems(setlistId, items).catch(() => {
      setState(before)
      setFailure('Non riesco a salvare la scaletta. Riprova.')
    })
  }, [setlists, setlistId, state])

  return { state, failure, saveItems }
}
