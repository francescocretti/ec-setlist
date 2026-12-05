import { router, useLocalSearchParams } from 'expo-router'
import type { ReactElement } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'

import { SongFormScreen } from '../../features/brani/SongFormScreen'
import { useDependencies } from '../../root/dependencies'
import { COLORS } from '../../theme/theme.constants'

const NEW_SONG_PARAM = 'nuovo'
const NO_SUCH_SONG = -1

/** "nuovo" is a new song; anything that is not a song id finds no song. */
const songIdOf = (param: string | undefined): number | null => {
  if (param === NEW_SONG_PARAM) {
    return null
  }
  const id = Number(param)
  return Number.isInteger(id) && id > 0 ? id : NO_SUCH_SONG
}

/** Route "/brano/[id]": the song form. */
const BranoRoute = (): ReactElement => {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { songs, setlists, metronome } = useDependencies()
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <SongFormScreen
        key={id}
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
