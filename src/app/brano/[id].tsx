import { router, useLocalSearchParams } from 'expo-router'
import type { ReactElement } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'

import { SongFormScreen } from '../../features/brani/SongFormScreen'
import { useDependencies } from '../../root/dependencies'
import { idParam } from '../../root/routing'
import { COLORS } from '../../theme/theme.constants'

const NEW_SONG_PARAM = 'nuovo'

/** "nuovo" is a new song; anything that is not a song id finds no song. */
const songIdOf = (param: string | undefined): number | null =>
  param === NEW_SONG_PARAM ? null : idParam(param)

/** Route "/brano/[id]": the song form. */
const BranoRoute = (): ReactElement => {
  // "da=scaletta": opened from the song picker, which the link goes back to.
  const { id, da } = useLocalSearchParams<{ id: string, da?: string }>()
  const { songs, setlists, metronome } = useDependencies()
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <SongFormScreen
        key={id}
        backTo={da === 'scaletta' ? 'scaletta' : 'brani'}
        countSetlists={setlists.countContaining}
        metronome={metronome}
        onDone={() => {
          router.back()
        }}
        repository={songs}
        songId={songIdOf(id)}
      />
    </SafeAreaView>
  )
}

export default BranoRoute
