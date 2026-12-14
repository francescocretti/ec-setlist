import { useCallback, useEffect, useState } from 'react'

import type { SongRepository } from '../brani/songRepository'
import type { ClickStart } from '../impostazioni/impostazioni.types'
import { DEFAULT_SETTINGS } from '../impostazioni/settings'
import type { SettingsRepository } from '../impostazioni/settingsRepository'
import type { SetlistRepository } from '../scalette/setlistRepository'
import { clampPosition, toLiveSetlist } from './live'
import type { LiveSetlist } from './live.types'
import type { LiveSessionRepository } from './liveSessionRepository'

type LiveState
  = | { status: 'loading' }
    | { status: 'missing' }
    | { status: 'ready', setlist: LiveSetlist, position: number, clickStart: ClickStart }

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
  settings: SettingsRepository
}

// On stage, a resume point that failed to save must not stop the show: the
// next change saves it again.
const ignore = (): void => undefined

/**
 * The Live of one setlist, read once on the way in (RF-00). It resumes from
 * the saved item when the saved Live is this one, otherwise from the first.
 * The preferences cannot change during the Live, so they are read here too.
 */
export const useLiveSession = (
  { setlists, songs, sessions, settings }: Sources,
  setlistId: number,
): LiveControls => {
  const [state, setState] = useState<LiveState>({ status: 'loading' })

  useEffect(() => {
    let current = true
    const load = async (): Promise<LiveState> => {
      const [setlist, archive, saved, preferences] = await Promise.all([
        setlists.get(setlistId),
        songs.list(),
        sessions.get().catch(() => null),
        // Unreadable preferences must not stop the show: the defaults apply.
        settings.get().catch(() => DEFAULT_SETTINGS),
      ])
      if (setlist === null) {
        return { status: 'missing' }
      }
      const live = toLiveSetlist(setlist, new Map(archive.map((song) => [song.id, song])))
      if (live.songCount === 0) {
        return { status: 'missing' }
      }
      const position = saved?.setlistId === setlistId ? clampPosition(saved.position, live) : 0
      return { status: 'ready', setlist: live, position, clickStart: preferences.clickStart }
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
  }, [setlists, songs, sessions, settings, setlistId])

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
