import { useEffect, useState } from 'react'

export type Loaded<T>
  = | { status: 'loading' }
    | { status: 'ready', value: T }
    | { status: 'failed' }

/** Runs `load` and again whenever `reloadKey` changes (back on a list). */
export const useLoaded = <T>(load: () => Promise<T>, reloadKey: number): Loaded<T> => {
  const [state, setState] = useState<Loaded<T>>({ status: 'loading' })

  useEffect(() => {
    let current = true
    load().then(
      (value) => {
        if (current) {
          setState({ status: 'ready', value })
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
  }, [load, reloadKey])

  return state
}
