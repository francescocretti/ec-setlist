import { useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'

/** Ids in a path that name nothing: the screens then say "not found". */
const NO_SUCH_ID = -1

/** A positive whole id from a route parameter, or NO_SUCH_ID. */
export const idParam = (param: string | undefined): number => {
  const id = Number(param)
  return Number.isInteger(id) && id > 0 ? id : NO_SUCH_ID
}

/** A key that changes each time the screen comes back into view. */
export const useFocusReloadKey = (): number => {
  const [reloadKey, setReloadKey] = useState(0)
  useFocusEffect(useCallback(() => {
    setReloadKey((key) => key + 1)
  }, []))
  return reloadKey
}
