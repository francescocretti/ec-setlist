import { router } from 'expo-router'
import { useEffect, useRef } from 'react'
import { Alert } from 'react-native'

import { clampPosition, resumePoint, toLiveSetlist } from '../features/live/live'
import { useDependencies } from './dependencies'

const ignore = (): void => undefined

/**
 * RF-2A: when the app opens on a Live left open, ask first whether to go
 * back to it. Once per launch; "No" forgets it.
 */
export const useResumeLive = (): void => {
  const { liveSessions, setlists, songs } = useDependencies()
  const asked = useRef(false)

  useEffect(() => {
    if (asked.current) {
      return
    }
    asked.current = true
    const ask = async () => {
      const saved = await liveSessions.get()
      if (saved === null) {
        return
      }
      const [setlist, archive] = await Promise.all([setlists.get(saved.setlistId), songs.list()])
      const live = setlist === null
        ? null
        : toLiveSetlist(setlist, new Map(archive.map((song) => [song.id, song])))
      if (live === null || live.songCount === 0) {
        await liveSessions.clear()
        return
      }
      const point = resumePoint(live, clampPosition(saved.position, live))
      Alert.alert(`Riprendere il live di ${live.name}?`, `Si riparte ${point}.`, [
        {
          text: 'No',
          style: 'cancel',
          onPress: () => {
            liveSessions.clear().catch(ignore)
          },
        },
        {
          text: 'Riprendi',
          onPress: () => {
            router.push({ pathname: '/live/[id]', params: { id: String(live.id) } })
          },
        },
      ], { cancelable: false })
    }
    // Not being asked is better than a failure at start-up.
    ask().catch(ignore)
  }, [liveSessions, setlists, songs])
}
