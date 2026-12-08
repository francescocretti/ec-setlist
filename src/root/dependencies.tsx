import {
  createContext,
  type ReactElement,
  type ReactNode,
  use,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { openAppDatabase } from '../adapters/db/openDatabase'
import { createSqliteLiveSessionRepository } from '../adapters/db/sqliteLiveSessionRepository'
import { createSqliteSetlistRepository } from '../adapters/db/sqliteSetlistRepository'
import { createSqliteSongRepository } from '../adapters/db/sqliteSongRepository'
import { createNativeMetronome } from '../adapters/metronome/nativeMetronome'
import type { SongRepository } from '../features/brani/songRepository'
import type { LiveSessionRepository } from '../features/live/liveSessionRepository'
import type { MetronomePort } from '../features/metronomo/metronomePort'
import type { SetlistRepository } from '../features/scalette/setlistRepository'
import { COLORS, FONT_SIZE_BODY, SPACING_LG } from '../theme/theme.constants'

/** Composition root: the adapters the features run on. */
export type Dependencies = {
  metronome: MetronomePort
  songs: SongRepository
  setlists: SetlistRepository
  liveSessions: LiveSessionRepository
}

const DependenciesContext = createContext<Dependencies | null>(null)

type DatabaseState
  = | { status: 'opening' }
    | ({ status: 'ready' } & Omit<Dependencies, 'metronome'>)
    | { status: 'failed' }

/** Opens the database once, then renders the app with its dependencies. */
export const DependenciesProvider = ({ children }: { children: ReactNode }): ReactElement => {
  const metronome = useMemo(() => createNativeMetronome(), [])
  const [database, setDatabase] = useState<DatabaseState>({ status: 'opening' })

  useEffect(() => {
    openAppDatabase().then(
      (db) => {
        setDatabase({
          status: 'ready',
          songs: createSqliteSongRepository(db),
          setlists: createSqliteSetlistRepository(db),
          liveSessions: createSqliteLiveSessionRepository(db),
        })
      },
      () => {
        setDatabase({ status: 'failed' })
      },
    )
  }, [])

  const dependencies = useMemo(
    () => (database.status === 'ready'
      ? {
          metronome,
          songs: database.songs,
          setlists: database.setlists,
          liveSessions: database.liveSessions,
        }
      : null),
    [database, metronome],
  )

  if (dependencies === null) {
    return (
      <View style={styles.screen}>
        <Text style={styles.text}>
          {database.status === 'failed'
            ? 'Non riesco ad aprire l\'archivio sul telefono.'
            : 'Apro l\'archivio…'}
        </Text>
      </View>
    )
  }
  return <DependenciesContext value={dependencies}>{children}</DependenciesContext>
}

export const useDependencies = (): Dependencies => {
  const dependencies = use(DependenciesContext)
  if (dependencies === null) {
    throw new Error('useDependencies outside DependenciesProvider')
  }
  return dependencies
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    padding: SPACING_LG,
    backgroundColor: COLORS.background,
  },
  text: { color: COLORS.muted, fontSize: FONT_SIZE_BODY, textAlign: 'center' },
})
