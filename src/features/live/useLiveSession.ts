import { useCallback, useEffect, useState } from 'react'

import type { SongRepository } from '../brani/songRepository'
import type { SetlistRepository } from '../scalette/setlistRepository'
import { clampPosition, toLiveSetlist } from './live'
import type { LiveSetlist } from './live.types'
import type { LiveSessionRepository } from './liveSessionRepository'

export type LiveState
  = | { status: 'loading' }
    | { status: 'missing' }
    | { status: 'ready', setlist: LiveSetlist, position: number }

export type LiveControls = {
  state: LiveState
  /** Makes an item the current one and saves it (RF-23, RF-2A). */
  goTo: (position: number) => void
  /** Leaves the Live: nothing to resume any more. */
  end: () => Promise<void>
}

type Sources = {
  setlists: SetlistRepository
  songs: SongRepository
  sessions: LiveSessionRepository
}

// On stage, a resume point that failed to save must not stop the show: the
// next change saves it again.
const ignore = (): void => undefined

/**
 * The Live of one setlist, read once on the way in (RF-00). It resumes from
 * the saved item when the saved Live is this one, otherwise from the first.
 */
export const useLiveSession = (
  { setlists, songs, sessions }: Sources,
  setlistId: number,
): LiveControls => {
  const [state, setState] = useState<LiveState>({ status: 'loading' })

  useEffect(() => {
    let current = true
    const load = async (): Promise<LiveState> => {
      const [setlist, archive, saved] = await Promise.all([
        setlists.get(setlistId),
        songs.list(),
        sessions.get().catch(() => null),
      ])
      if (setlist === null) {
        return { status: 'missing' }
      }
      const live = toLiveSetlist(setlist, new Map(archive.map((song) => [song.id, song])))
      if (live.songCount === 0) {
        return { status: 'missing' }
      }
      const position = saved?.setlistId === setlistId ? clampPosition(saved.position, live) : 0
      return { status: 'ready', setlist: live, position }
    }
    load().then(
      (loaded) => {
        if (current) {
          setState(loaded)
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
  }, [setlists, songs, sessions, setlistId])

  // Every current item is saved, the first one included (RF-2A).
  const position = state.status === 'ready' ? state.position : null
  useEffect(() => {
    if (position !== null) {
      sessions.save({ setlistId, position }).catch(ignore)
    }
  }, [sessions, setlistId, position])

  const goTo = useCallback((next: number) => {
    setState((previous) => (previous.status === 'ready'
      ? { ...previous, position: clampPosition(next, previous.setlist) }
      : previous))
  }, [])

  const end = useCallback(() => sessions.clear().catch(ignore), [sessions])

  return { state, goTo, end }
}
